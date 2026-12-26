//! Abuse reports: `POST /api/abuse-reports` receives the form of /abuse
//! (web/src/components/abuse-report-form.tsx) and hands it to the site-clicks-ingest function with
//! the shared secret and the visitor's address. Nothing is kept or logged on this server.

use std::net::IpAddr;
use std::time::Duration;

use axum::http::{HeaderMap, StatusCode};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

const TIMEOUT: Duration = Duration::from_secs(15);
/// Largest report accepted from a page.
pub const MAX_BODY: usize = 32 * 1024;

/// What the page sends. Only these fields are handed on; the function checks their content.
#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Report {
    category: String,
    targets: Vec<String>,
    #[serde(default)]
    description: String,
    #[serde(default)]
    reporter_name: String,
    reporter_email: String,
    accurate: bool,
    #[serde(default)]
    locale: String,
    /// Hidden from people: filled by robots only.
    #[serde(default)]
    website: String,
}

/// Cheap to clone. Without a secret every report is answered as a failure, so that the page shows
/// the support address instead of a false confirmation.
#[derive(Clone)]
pub struct AbuseReports {
    target: Option<(reqwest::Client, String, String)>,
}

impl AbuseReports {
    /// `ingest_url` is the address of the site-clicks-ingest function.
    pub fn remote(client: reqwest::Client, ingest_url: &str, secret: String) -> Self {
        let url = format!("{}/abuse-report", ingest_url.trim_end_matches('/'));
        Self {
            target: Some((client, url, secret)),
        }
    }

    pub fn off() -> Self {
        Self { target: None }
    }

    /// The status and JSON body for the page.
    pub async fn submit(&self, report: &Report, ip: Option<IpAddr>) -> (StatusCode, Value) {
        let Some((client, url, secret)) = &self.target else {
            tracing::warn!("abuse report refused: CLICKS_INGEST_SECRET is not set");
            return unavailable();
        };
        let mut request = client
            .post(url)
            .bearer_auth(secret)
            .timeout(TIMEOUT)
            .json(report);
        if let Some(ip) = ip {
            request = request.header("x-kh-client-ip", ip.to_string());
        }
        let response = match request.send().await {
            Ok(response) => response,
            Err(error) => {
                tracing::warn!(%error, "abuse report not sent");
                return unavailable();
            }
        };
        let status = response.status().as_u16();
        let body = response.json::<Value>().await.unwrap_or_default();
        match status {
            201 if body["reference"].is_string() => (
                StatusCode::CREATED,
                json!({ "reference": body["reference"] }),
            ),
            422 => (
                StatusCode::UNPROCESSABLE_ENTITY,
                json!({ "error": {
                    "code": body["error"]["code"],
                    "field": body["error"]["field"],
                    "message": body["error"]["message"],
                } }),
            ),
            429 => (
                StatusCode::TOO_MANY_REQUESTS,
                json!({ "error": { "code": "rate_limited" } }),
            ),
            _ => {
                tracing::warn!(status, "abuse report not accepted by the function");
                unavailable()
            }
        }
    }
}

fn unavailable() -> (StatusCode, Value) {
    (
        StatusCode::BAD_GATEWAY,
        json!({ "error": { "code": "unavailable" } }),
    )
}

/// The visitor's address. nginx appends the address it was called from to X-Forwarded-For, so only
/// the last entry is certain; `CF-Connecting-IP` counts only when that caller is Cloudflare,
/// because a browser that calls the server directly can write anything in it.
pub fn client_ip(headers: &HeaderMap) -> Option<IpAddr> {
    let caller = headers
        .get_all("x-forwarded-for")
        .iter()
        .next_back()?
        .to_str()
        .ok()?
        .rsplit(',')
        .next()?
        .trim()
        .parse::<IpAddr>()
        .ok()?
        .to_canonical();
    if !is_cloudflare(caller) {
        return Some(caller);
    }
    let visitor = headers.get("cf-connecting-ip")?.to_str().ok()?;
    visitor.trim().parse().ok()
}

/// <https://www.cloudflare.com/ips/>
const CLOUDFLARE_V4: [([u8; 4], u32); 15] = [
    ([173, 245, 48, 0], 20),
    ([103, 21, 244, 0], 22),
    ([103, 22, 200, 0], 22),
    ([103, 31, 4, 0], 22),
    ([141, 101, 64, 0], 18),
    ([108, 162, 192, 0], 18),
    ([190, 93, 240, 0], 20),
    ([188, 114, 96, 0], 20),
    ([197, 234, 240, 0], 22),
    ([198, 41, 128, 0], 17),
    ([162, 158, 0, 0], 15),
    ([104, 16, 0, 0], 13),
    ([104, 24, 0, 0], 14),
    ([172, 64, 0, 0], 13),
    ([131, 0, 72, 0], 22),
];
/// First two groups of each range, and its length (never over 32).
const CLOUDFLARE_V6: [(u32, u32); 7] = [
    (0x2400_cb00, 32),
    (0x2606_4700, 32),
    (0x2803_f800, 32),
    (0x2405_b500, 32),
    (0x2405_8100, 32),
    (0x2a06_98c0, 29),
    (0x2c0f_f248, 32),
];

fn is_cloudflare(ip: IpAddr) -> bool {
    let same = |a: u32, b: u32, length: u32| (a ^ b) >> (32 - length) == 0;
    match ip {
        IpAddr::V4(ip) => CLOUDFLARE_V4
            .iter()
            .any(|(range, length)| same(u32::from(ip), u32::from_be_bytes(*range), *length)),
        IpAddr::V6(ip) => {
            let first = (u128::from(ip) >> 96) as u32;
            CLOUDFLARE_V6
                .iter()
                .any(|(range, length)| same(first, *range, *length))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn trusts_the_visitor_address_only_from_cloudflare() {
        for (forwarded, visitor, expected) in [
            // Through Cloudflare, with an entry invented by the browser.
            (
                Some("192.0.2.1, 172.70.1.2"),
                Some("198.51.100.7"),
                Some("198.51.100.7"),
            ),
            (
                Some("2a06:98c7::1"),
                Some("2001:db8::7"),
                Some("2001:db8::7"),
            ),
            (
                Some("::ffff:104.16.0.1"),
                Some("198.51.100.7"),
                Some("198.51.100.7"),
            ),
            // Straight to the server: the header is the browser's own.
            (
                Some("192.0.2.1, 203.0.113.9"),
                Some("198.51.100.7"),
                Some("203.0.113.9"),
            ),
            (Some("104.32.0.1"), Some("198.51.100.7"), Some("104.32.0.1")),
            (Some("172.70.1.2"), None, None),
            (None, Some("198.51.100.7"), None),
            (Some("nonsense"), Some("198.51.100.7"), None),
        ] {
            let mut headers = HeaderMap::new();
            if let Some(value) = forwarded {
                headers.insert("x-forwarded-for", value.parse().unwrap());
            }
            if let Some(value) = visitor {
                headers.insert("cf-connecting-ip", value.parse().unwrap());
            }
            assert_eq!(
                client_ip(&headers),
                expected.map(|ip| ip.parse().unwrap()),
                "{forwarded:?} {visitor:?}"
            );
        }
    }
}

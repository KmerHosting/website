//! Migration requests: `POST /api/migration-requests` receives the form of /migrate
//! (web/src/components/migration-request-form.tsx) and hands it to the site-clicks-ingest function,
//! and `GET /api/migration-requests/<reference>?key=` tells the visitor where it stands. Nothing
//! is kept or logged on this server.

use std::net::IpAddr;
use std::time::Duration;

use axum::http::StatusCode;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use uuid::Uuid;

const TIMEOUT: Duration = Duration::from_secs(15);
/// Largest request accepted from a page.
pub const MAX_BODY: usize = 16 * 1024;

/// What the page sends. Only these fields are handed on; the function checks their content.
#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Request {
    /// Made by the page: the same request sent twice gives one file and one reference.
    idempotency_key: Uuid,
    #[serde(default)]
    panel: String,
    #[serde(default)]
    site_type: String,
    #[serde(default)]
    site_count: String,
    #[serde(default)]
    size: String,
    #[serde(default)]
    has_databases: bool,
    #[serde(default)]
    has_mailboxes: bool,
    #[serde(default)]
    name: String,
    #[serde(default)]
    email: String,
    #[serde(default)]
    message: String,
    #[serde(default)]
    locale: String,
    /// Hidden from people: filled by robots only.
    #[serde(default)]
    website: String,
}

/// Cheap to clone. Without a secret every request is answered as a failure, so that the page shows
/// another way to write instead of a false confirmation.
#[derive(Clone)]
pub struct MigrationRequests {
    target: Option<(reqwest::Client, String, String)>,
}

impl MigrationRequests {
    /// `ingest_url` is the address of the site-clicks-ingest function.
    pub fn remote(client: reqwest::Client, ingest_url: &str, secret: String) -> Self {
        let url = format!("{}/migration-request", ingest_url.trim_end_matches('/'));
        Self {
            target: Some((client, url, secret)),
        }
    }

    pub fn off() -> Self {
        Self { target: None }
    }

    /// The status and JSON body for the page.
    pub async fn submit(&self, request: &Request, ip: Option<IpAddr>) -> (StatusCode, Value) {
        match self.call("", request, ip).await {
            Some((200 | 201, body)) if body["reference"].as_str().is_some_and(is_reference) => (
                StatusCode::CREATED,
                json!({ "reference": body["reference"] }),
            ),
            Some((422, body)) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                json!({ "error": { "code": body["error"]["code"], "field": body["error"]["field"] } }),
            ),
            Some((429, _)) => error(StatusCode::TOO_MANY_REQUESTS, "rate_limited"),
            Some((status, _)) => {
                tracing::warn!(status, "migration request not accepted by the function");
                error(StatusCode::BAD_GATEWAY, "unavailable")
            }
            None => error(StatusCode::BAD_GATEWAY, "unavailable"),
        }
    }

    /// Where a request stands, for the browser that sent it: it knows the key it made. A wrong
    /// reference and a wrong key give the same answer.
    pub async fn follow(&self, reference: &str, key: &str) -> (StatusCode, Value) {
        let missing = error(StatusCode::NOT_FOUND, "not_found");
        let Ok(key) = Uuid::parse_str(key) else {
            return missing;
        };
        if !is_reference(reference) {
            return missing;
        }
        let question = json!({ "reference": reference, "key": key });
        match self.call("/status", &question, None).await {
            Some((200, body)) => (
                StatusCode::OK,
                json!({
                    "reference": body["reference"],
                    "state": body["state"],
                    "updated": body["updated"],
                }),
            ),
            Some((404, _)) => missing,
            Some((429, _)) => error(StatusCode::TOO_MANY_REQUESTS, "rate_limited"),
            _ => error(StatusCode::BAD_GATEWAY, "unavailable"),
        }
    }

    async fn call(
        &self,
        path: &str,
        body: &impl Serialize,
        ip: Option<IpAddr>,
    ) -> Option<(u16, Value)> {
        let Some((client, url, secret)) = &self.target else {
            tracing::warn!("migration request refused: CLICKS_INGEST_SECRET is not set");
            return None;
        };
        let mut request = client
            .post(format!("{url}{path}"))
            .bearer_auth(secret)
            .timeout(TIMEOUT)
            .json(body);
        if let Some(ip) = ip {
            request = request.header("x-kh-client-ip", ip.to_string());
        }
        match request.send().await {
            Ok(response) => Some((
                response.status().as_u16(),
                response.json::<Value>().await.unwrap_or_default(),
            )),
            Err(error) => {
                tracing::warn!(%error, "migration request not sent");
                None
            }
        }
    }
}

/// `MIG-` and six capital letters or digits.
fn is_reference(text: &str) -> bool {
    text.strip_prefix("MIG-").is_some_and(|code| {
        code.len() == 6
            && code
                .bytes()
                .all(|b| b.is_ascii_uppercase() || b.is_ascii_digit())
    })
}

fn error(status: StatusCode, code: &str) -> (StatusCode, Value) {
    (status, json!({ "error": { "code": code } }))
}

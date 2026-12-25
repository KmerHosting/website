//! The live catalog (lib/live-catalog.ts): prices and the availability of Free Hosting and Free
//! VPS, read from the public dashboard catalog every 10 minutes, as the Next.js site revalidated
//! it. The last good answer is kept when a read fails; before the first one the site shows what
//! the build rendered.
//!
//! It decides two things:
//! - which set of pages is served: the build renders the pages for each availability
//!   combination (web/scripts/prerender.ts), and [`Availability::key`] names the set;
//! - the price list of `GET /api/live-catalog`, which the pricing islands and the compare page
//!   read in the browser (web/src/lib/live-prices.ts) to show a price changed since the build.

use std::collections::BTreeMap;
use std::sync::{Arc, RwLock};
use std::time::Duration;

use serde_json::Value;
use time::OffsetDateTime;

/// lib/live-catalog-url.ts
pub const DEFAULT_LIVE_CATALOG_URL: &str = "https://igihzeyfgwhnuiflamvn.supabase.co/functions/v1/dashboard-public-catalog?tlds=.com,.net,.org,.io,.co,.dev";

/// The set of pages with Free Hosting and Free VPS both open: the base set of the build.
pub const BASE_SET: &str = "hosting-open-vps-open";

/// The extensions with a price card (`domainTlds` in lib/live-catalog.ts).
const DOMAIN_TLDS: [&str; 6] = [".com", ".net", ".org", ".io", ".co", ".dev"];

/// How often the catalog is read again (the `revalidate: 600` of the Next.js site).
pub const REFRESH: Duration = Duration::from_secs(600);
const TIMEOUT: Duration = Duration::from_secs(5);

/// Whether Free Hosting and Free VPS take new orders. `None`: the catalog does not say, and the
/// static catalog (open) applies.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Availability {
    pub hosting_open: Option<bool>,
    pub vps_open: Option<bool>,
}

impl Availability {
    /// Directory of the matching set of pages, as `variantKey` of web/scripts/prerender.ts names
    /// it. Both open is the base set.
    pub fn key(self) -> String {
        let word = |open: Option<bool>| {
            if open.unwrap_or(true) {
                "open"
            } else {
                "closed"
            }
        };
        format!(
            "hosting-{}-vps-{}",
            word(self.hosting_open),
            word(self.vps_open)
        )
    }
}

/// One usable answer of the catalog.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct LiveData {
    pub availability: Availability,
    /// Every valid price by key: `shared:<code>`, `shared-name:<name>`, `email:<id>`,
    /// `lxc:<code>`, `domain:<tld>`, `domain-renewal:<tld>`, `domain-transfer:<tld>` (the keys of
    /// `livePriceMap` in lib/live-catalog.ts).
    pub prices: BTreeMap<String, f64>,
    pub fetched_at: Option<OffsetDateTime>,
}

#[derive(Clone)]
pub struct LiveCatalog {
    inner: Arc<Inner>,
}

struct Inner {
    source: Option<(reqwest::Client, String)>,
    current: RwLock<Option<LiveData>>,
}

impl LiveCatalog {
    pub fn remote(client: reqwest::Client, url: String) -> Self {
        Self::new(Some((client, url)), None)
    }

    /// A catalog that never asks the network (tests, or `LIVE_CATALOG_URL=off`).
    pub fn fixed(data: Option<LiveData>) -> Self {
        Self::new(None, data)
    }

    fn new(source: Option<(reqwest::Client, String)>, data: Option<LiveData>) -> Self {
        Self {
            inner: Arc::new(Inner {
                source,
                current: RwLock::new(data),
            }),
        }
    }

    /// The last good answer, if any.
    pub fn current(&self) -> Option<LiveData> {
        self.inner
            .current
            .read()
            .unwrap_or_else(|e| e.into_inner())
            .clone()
    }

    /// Changes a fixed catalog (tests).
    pub fn set(&self, data: Option<LiveData>) {
        *self
            .inner
            .current
            .write()
            .unwrap_or_else(|e| e.into_inner()) = data;
    }

    pub fn availability(&self) -> Availability {
        self.current()
            .map(|data| data.availability)
            .unwrap_or_default()
    }

    /// Reads the catalog once; keeps the previous answer when this one is not usable.
    pub async fn refresh(&self) {
        let Some((client, url)) = &self.inner.source else {
            return;
        };
        match fetch(client, url).await {
            Some(mut data) => {
                data.fetched_at = Some(OffsetDateTime::now_utc());
                let previous = self.current();
                if previous.as_ref().map(|p| p.availability) != Some(data.availability) {
                    tracing::info!(key = %data.availability.key(), "live catalog: availability");
                }
                if previous.as_ref().map(|p| &p.prices) != Some(&data.prices) {
                    tracing::info!(prices = data.prices.len(), "live catalog: prices");
                }
                self.set(Some(data));
            }
            None => tracing::warn!("live catalog not readable, keeping the last answer"),
        }
    }

    /// Reads the catalog now, then every [`REFRESH`], for as long as the server runs.
    pub fn spawn_refresh(&self) {
        if self.inner.source.is_none() {
            return;
        }
        let catalog = self.clone();
        tokio::spawn(async move {
            let mut ticks = tokio::time::interval(REFRESH);
            ticks.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                ticks.tick().await;
                catalog.refresh().await;
            }
        });
    }
}

async fn fetch(client: &reqwest::Client, url: &str) -> Option<LiveData> {
    let response = client
        .get(url)
        .header(reqwest::header::ACCEPT, "application/json")
        .timeout(TIMEOUT)
        .send()
        .await
        .ok()?;
    if !response.status().is_success() {
        tracing::warn!(status = %response.status(), "live catalog answered with an error");
        return None;
    }
    let payload = response.json::<Value>().await.ok()?;
    parse(&payload)
}

fn positive(value: Option<&Value>) -> Option<f64> {
    value
        .and_then(Value::as_f64)
        .filter(|v| v.is_finite() && *v > 0.0)
}

fn items(value: Option<&Value>) -> impl Iterator<Item = &serde_json::Map<String, Value>> {
    value
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .filter_map(Value::as_object)
}

/// `parseLiveCatalog` and `livePriceMap` of lib/live-catalog.ts: `None` when the payload is not
/// usable at all (not an object, or not in USD).
pub fn parse(payload: &Value) -> Option<LiveData> {
    let object = payload.as_object()?;
    if object.get("currency").and_then(Value::as_str) != Some("USD") {
        return None;
    }
    let mut data = LiveData::default();
    let mut shared_names = Vec::new();
    for plan in items(object.get("sharedHosting")) {
        let Some(code) = plan.get("code").and_then(Value::as_str) else {
            continue;
        };
        if let Some(name) = plan.get("name").and_then(Value::as_str) {
            shared_names.push((name.to_string(), code.to_string()));
        }
        if code == "free-da" {
            if let Some(open) = plan.get("open").and_then(Value::as_bool) {
                data.availability.hosting_open = Some(open);
            }
            continue;
        }
        if let Some(price) = positive(plan.get("monthly_price_micros")) {
            data.prices
                .insert(format!("shared:{code}"), price / 1_000_000.0);
        }
    }
    for (name, code) in shared_names {
        if let Some(price) = data.prices.get(&format!("shared:{code}")).copied() {
            data.prices.insert(format!("shared-name:{name}"), price);
        }
    }
    let email_plans = object
        .get("emailHosting")
        .and_then(Value::as_object)
        .and_then(|email| email.get("plans"));
    for plan in items(email_plans) {
        let (Some(id), Some(price)) = (
            plan.get("id").and_then(Value::as_str),
            positive(plan.get("monthly_price")),
        ) else {
            continue;
        };
        data.prices.insert(format!("email:{id}"), price);
    }
    for plan in items(object.get("lxc")) {
        let Some(code) = plan.get("code").and_then(Value::as_str) else {
            continue;
        };
        if code == "free" {
            if let Some(open) = plan.get("open").and_then(Value::as_bool) {
                data.availability.vps_open = Some(open);
            }
            continue;
        }
        if let Some(price) = positive(plan.get("price")) {
            data.prices.insert(format!("lxc:{code}"), price);
        }
    }
    for domain in items(object.get("domains")) {
        let Some(tld) = domain.get("tld").and_then(Value::as_str) else {
            continue;
        };
        if !DOMAIN_TLDS.contains(&tld) {
            continue;
        }
        for (prefix, field) in [
            ("domain", "registration"),
            ("domain-renewal", "renewal"),
            ("domain-transfer", "transfer"),
        ] {
            if let Some(price) = positive(domain.get(field)) {
                data.prices.insert(format!("{prefix}:{tld}"), price);
            }
        }
    }
    Some(data)
}

/// Whether the prices the pages were rendered with (`_data/live-prices.json`) are the live ones.
/// `None` when either side is unknown.
pub fn pages_current(rendered: &Value, live: &LiveData) -> Option<bool> {
    let rendered = rendered.get("prices")?.as_object()?;
    let rendered: BTreeMap<&str, f64> = rendered
        .iter()
        .filter_map(|(key, value)| Some((key.as_str(), value.as_f64()?)))
        .collect();
    Some(
        rendered.len() == live.prices.len()
            && live
                .prices
                .iter()
                .all(|(key, price)| rendered.get(key.as_str()) == Some(price)),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// The payload of scripts/test-live-catalog.ts.
    fn payload() -> Value {
        json!({
            "currency": "USD",
            "sharedHosting": [
                {"code": "free-da", "name": "Free Hosting DirectAdmin", "monthly_price_micros": 0, "open": false},
                {"code": "da-starter", "name": "DA Starter", "monthly_price_micros": 3_490_000, "open": true},
                {"code": "da-growth", "name": "DA Growth", "monthly_price_micros": 0},
                {"code": "da-pro", "name": "DA Pro", "monthly_price_micros": "x"},
                {"code": "da-reseller-launch", "name": "DAResellerLaunch", "monthly_price_micros": 5_500_000}
            ],
            "emailHosting": {"plans": [{"id": "starter", "monthly_price": 2.5}, {"id": "plus", "monthly_price": null}]},
            "lxc": [{"code": "free", "price": 0, "open": false}, {"code": "t512", "price": 1.99, "open": true}, {"code": "t1g", "price": -1}],
            "domains": [
                {"tld": ".net", "registration": 19, "renewal": 25.5, "transfer": 0},
                {"tld": ".abc", "registration": 5, "renewal": 5, "transfer": 5}
            ]
        })
    }

    #[test]
    fn parses_prices_and_availability_as_the_web_build_does() {
        let data = parse(&payload()).unwrap();
        assert_eq!(
            data.availability,
            Availability {
                hosting_open: Some(false),
                vps_open: Some(false)
            }
        );
        // Same map as livePriceMap() in scripts/test-live-catalog.ts.
        let expected: BTreeMap<String, f64> = [
            ("domain-renewal:.net", 25.5),
            ("domain:.net", 19.0),
            ("email:starter", 2.5),
            ("lxc:t512", 1.99),
            ("shared-name:DA Starter", 3.49),
            ("shared-name:DAResellerLaunch", 5.5),
            ("shared:da-reseller-launch", 5.5),
            ("shared:da-starter", 3.49),
        ]
        .into_iter()
        .map(|(k, v)| (k.to_string(), v))
        .collect();
        assert_eq!(data.prices, expected);
    }

    #[test]
    fn unusable_payloads() {
        for bad in [
            json!(null),
            json!([]),
            json!("x"),
            json!({}),
            json!({"currency": "EUR"}),
        ] {
            assert_eq!(parse(&bad), None, "{bad}");
        }
        let empty =
            parse(&json!({"currency": "USD", "sharedHosting": "x", "emailHosting": 5, "lxc": {}}))
                .unwrap();
        assert_eq!(empty, LiveData::default());
    }

    #[test]
    fn set_keys() {
        assert_eq!(Availability::default().key(), "hosting-open-vps-open");
        let key = |h, v| {
            Availability {
                hosting_open: h,
                vps_open: v,
            }
            .key()
        };
        assert_eq!(key(Some(false), None), "hosting-closed-vps-open");
        assert_eq!(key(Some(true), Some(false)), "hosting-open-vps-closed");
        assert_eq!(key(Some(false), Some(false)), "hosting-closed-vps-closed");
    }

    #[test]
    fn compares_with_the_rendered_prices() {
        let live = parse(&payload()).unwrap();
        let rendered = json!({"prices": {
            "domain-renewal:.net": 25.5, "domain:.net": 19,
            "email:starter": 2.5, "lxc:t512": 1.99, "shared-name:DA Starter": 3.49,
            "shared-name:DAResellerLaunch": 5.5, "shared:da-reseller-launch": 5.5, "shared:da-starter": 3.49
        }});
        assert_eq!(pages_current(&rendered, &live), Some(true));
        let moved = json!({"prices": {"lxc:t512": 1.0}});
        assert_eq!(pages_current(&moved, &live), Some(false));
        assert_eq!(pages_current(&json!({"prices": null}), &live), None);
    }

    #[test]
    fn a_fixed_catalog_keeps_its_answer() {
        let catalog = LiveCatalog::fixed(None);
        assert_eq!(catalog.availability(), Availability::default());
        catalog.set(parse(&payload()));
        assert_eq!(catalog.availability().key(), "hosting-closed-vps-closed");
    }
}

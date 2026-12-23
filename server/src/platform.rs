//! Maintenance switch set from the administrator console (lib/platform-status.ts and the status
//! cache of proxy.ts). The answer is kept for 90 seconds so a page view never waits on it more than
//! once in that window; a stale answer is served at once and refreshed in the background. If the
//! status cannot be read the website stays open and asks again after 20 seconds.
//!
//! The dashboard and the VPS portal read the same copy at `/api/platform-status`, so the Edge
//! Function answers this server only, not every open tab (its calls filled the log quota).

use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use serde_json::{Value, json};
use tokio::sync::Mutex;

const TTL: Duration = Duration::from_secs(90);
const RETRY: Duration = Duration::from_secs(20);
const TIMEOUT: Duration = Duration::from_millis(1500);

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct PlatformState {
    pub maintenance: bool,
    pub reason: Option<String>,
    pub expected_end: Option<String>,
}

#[derive(Clone)]
pub struct PlatformStatus {
    inner: Arc<Inner>,
}

struct Inner {
    source: Source,
    cache: std::sync::Mutex<Option<Cached>>,
    first_read: Mutex<()>,
    refreshing: AtomicBool,
}

#[derive(Clone)]
struct Cached {
    /// What the status function answered; `None` when it could not be read.
    payload: Option<Value>,
    at: Instant,
}

impl Cached {
    fn stale(&self) -> bool {
        let ttl = if self.payload.is_some() { TTL } else { RETRY };
        self.at.elapsed() > ttl
    }
}

enum Source {
    Remote {
        client: reqwest::Client,
        url: String,
    },
    Fixed(std::sync::Mutex<PlatformState>),
}

impl PlatformStatus {
    pub fn remote(client: reqwest::Client, url: String) -> Self {
        Self::new(Source::Remote { client, url })
    }

    /// A status that never asks the network (tests, or `PLATFORM_STATUS_URL=off`).
    pub fn fixed(state: PlatformState) -> Self {
        Self::new(Source::Fixed(std::sync::Mutex::new(state)))
    }

    fn new(source: Source) -> Self {
        Self {
            inner: Arc::new(Inner {
                source,
                cache: std::sync::Mutex::new(None),
                first_read: Mutex::new(()),
                refreshing: AtomicBool::new(false),
            }),
        }
    }

    /// Changes a fixed status (tests).
    pub fn set(&self, state: PlatformState) {
        if let Source::Fixed(current) = &self.inner.source {
            *current.lock().unwrap_or_else(|e| e.into_inner()) = state;
        }
    }

    pub async fn website(&self) -> PlatformState {
        if let Source::Fixed(state) = &self.inner.source {
            return state.lock().unwrap_or_else(|e| e.into_inner()).clone();
        }
        self.payload().await.as_ref().map(parse).unwrap_or_default()
    }

    /// The whole public answer (every platform and the catalog labels), or `None` when it cannot
    /// be read.
    pub async fn payload(&self) -> Option<Value> {
        if let Source::Fixed(state) = &self.inner.source {
            let state = state.lock().unwrap_or_else(|e| e.into_inner()).clone();
            return Some(json!({"targets": {"website": {
                "maintenance": state.maintenance,
                "reason": state.reason,
                "expectedEnd": state.expected_end,
            }}}));
        }
        if let Some(cached) = self.cached() {
            if cached.stale() && !self.inner.refreshing.swap(true, Ordering::AcqRel) {
                let status = self.clone();
                tokio::spawn(async move {
                    status.refresh().await;
                    status.inner.refreshing.store(false, Ordering::Release);
                });
            }
            return cached.payload;
        }
        // First read: concurrent requests wait on the same fetch.
        let _guard = self.inner.first_read.lock().await;
        if let Some(cached) = self.cached() {
            return cached.payload;
        }
        self.refresh().await
    }

    fn cached(&self) -> Option<Cached> {
        self.inner
            .cache
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .clone()
    }

    async fn refresh(&self) -> Option<Value> {
        let payload = match &self.inner.source {
            Source::Remote { client, url } => fetch(client, url).await,
            Source::Fixed(_) => None,
        };
        *self.inner.cache.lock().unwrap_or_else(|e| e.into_inner()) = Some(Cached {
            payload: payload.clone(),
            at: Instant::now(),
        });
        payload
    }
}

async fn fetch(client: &reqwest::Client, url: &str) -> Option<Value> {
    let response = match client.get(url).timeout(TIMEOUT).send().await {
        Ok(response) if response.status().is_success() => response,
        Ok(response) => {
            tracing::warn!(status = %response.status(), "platform status not readable, site stays open");
            return None;
        }
        Err(error) => {
            tracing::warn!(%error, "platform status not readable, site stays open");
            return None;
        }
    };
    response.json::<Value>().await.ok()
}

/// `fetchPlatformState('website')`: only `targets.website` counts, and only when its
/// `maintenance` is truthy.
pub fn parse(payload: &Value) -> PlatformState {
    let Some(state) = payload.pointer("/targets/website") else {
        return PlatformState::default();
    };
    if !truthy(state.get("maintenance")) {
        return PlatformState::default();
    }
    PlatformState {
        maintenance: true,
        reason: state
            .get("reason")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|reason| !reason.is_empty())
            .map(str::to_string),
        expected_end: state
            .get("expectedEnd")
            .and_then(Value::as_str)
            .map(str::to_string),
    }
}

fn truthy(value: Option<&Value>) -> bool {
    match value {
        None | Some(Value::Null) => false,
        Some(Value::Bool(value)) => *value,
        Some(Value::Number(number)) => number.as_f64().is_some_and(|n| n != 0.0 && !n.is_nan()),
        Some(Value::String(text)) => !text.is_empty(),
        Some(Value::Array(_) | Value::Object(_)) => true,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_the_website_target() {
        let payload = json!({"targets": {"website": {"maintenance": true, "reason": "  Upgrade  ", "expectedEnd": "2030-01-01T10:00:00Z"}, "dash": {"maintenance": false}}});
        assert_eq!(
            parse(&payload),
            PlatformState {
                maintenance: true,
                reason: Some("Upgrade".into()),
                expected_end: Some("2030-01-01T10:00:00Z".into())
            }
        );
        let blank =
            json!({"targets": {"website": {"maintenance": 1, "reason": "   ", "expectedEnd": 5}}});
        assert_eq!(
            parse(&blank),
            PlatformState {
                maintenance: true,
                reason: None,
                expected_end: None
            }
        );
        assert_eq!(
            parse(&json!({"targets": {"dash": {"maintenance": true}}})),
            PlatformState::default()
        );
        assert_eq!(
            parse(&json!({"targets": {"website": {"maintenance": false, "reason": "x"}}})),
            PlatformState::default()
        );
        assert_eq!(parse(&json!([])), PlatformState::default());
    }
}

//! Names of the published articles of the blog in the usage statistics: `a-` and the first 8
//! hexadecimal characters of SHA-256 of the document number, the same in every language. The public
//! index of the blog is read on the same host every few minutes; an article that is not in it, or an
//! index that was never read, is `other`. The guides with a key of their own are in events.rs.

use std::collections::HashSet;
use std::sync::{Arc, RwLock};
use std::time::Duration;

use serde_json::Value;
use sha2::{Digest, Sha256};

pub const DEFAULT_INDEX_URL: &str = "http://127.0.0.1:1337/api/public-article-index";
const REFRESH: Duration = Duration::from_secs(300);
const TIMEOUT: Duration = Duration::from_secs(5);

/// Cheap to clone. Empty until the first good answer; the last good answer is kept.
#[derive(Clone, Default)]
pub struct Articles {
    source: Option<(reqwest::Client, String)>,
    keys: Arc<RwLock<HashSet<String>>>,
}

impl Articles {
    pub fn remote(client: reqwest::Client, url: String) -> Self {
        Self {
            source: Some((client, url)),
            keys: Arc::default(),
        }
    }

    /// The key itself when it belongs to a published article, `other` when it only looks like one,
    /// nothing for any other text.
    pub fn check(&self, value: String) -> String {
        let shaped = value.strip_prefix("a-").is_some_and(|hash| {
            hash.len() == 8
                && hash
                    .bytes()
                    .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
        });
        if !shaped {
            return String::new();
        }
        let keys = self.keys.read().unwrap_or_else(|e| e.into_inner());
        if keys.contains(&value) {
            value
        } else {
            "other".into()
        }
    }

    /// Reads the index once; an unusable answer changes nothing.
    pub async fn refresh(&self) {
        let Some((client, url)) = &self.source else {
            return;
        };
        let answer = client.get(url).timeout(TIMEOUT).send().await;
        let index = match answer.and_then(|answer| answer.error_for_status()) {
            Ok(answer) => answer.json::<Value>().await.ok(),
            Err(_) => None,
        };
        match index.as_ref().and_then(keys) {
            Some(found) => *self.keys.write().unwrap_or_else(|e| e.into_inner()) = found,
            None => tracing::warn!("blog index not readable, keeping the last answer"),
        }
    }

    /// Reads the index now, then every [`REFRESH`], for as long as the server runs.
    pub fn spawn_refresh(&self) {
        if self.source.is_none() {
            return;
        }
        let articles = self.clone();
        tokio::spawn(async move {
            let mut ticks = tokio::time::interval(REFRESH);
            ticks.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                ticks.tick().await;
                articles.refresh().await;
            }
        });
    }
}

fn keys(index: &Value) -> Option<HashSet<String>> {
    let entries = index.get("data")?.as_array()?;
    Some(
        entries
            .iter()
            .filter_map(|entry| entry.get("documentId")?.as_str())
            .map(key)
            .collect(),
    )
}

/// Key of an article, from its document number.
pub fn key(document: &str) -> String {
    let hash = Sha256::digest(document.as_bytes());
    let start: String = hash[..4].iter().map(|b| format!("{b:02x}")).collect();
    format!("a-{start}")
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{Json, Router, http::StatusCode, routing::get};
    use serde_json::json;
    use std::sync::atomic::{AtomicBool, Ordering};

    #[tokio::test]
    async fn only_published_articles_have_a_key() {
        // printf abc | sha256sum
        assert_eq!(key("abc"), "a-ba7816bf");
        let down = Arc::new(AtomicBool::new(false));
        let state = down.clone();
        let blog = Router::new().route(
            "/index",
            get(move || {
                let down = state.load(Ordering::Relaxed);
                async move {
                    if down {
                        return Err(StatusCode::BAD_GATEWAY);
                    }
                    Ok(Json(json!({"data": [
                        {"documentId": "abc", "locale": "en"}, {"documentId": "abc", "locale": "fr"}, {"slug": "x"}
                    ]})))
                }
            }),
        );
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let url = format!("http://{}/index", listener.local_addr().unwrap());
        tokio::spawn(async move { axum::serve(listener, blog).await.unwrap() });
        let articles = Articles::remote(reqwest::Client::new(), url);
        let check = |value: &str| articles.check(value.into());
        assert_eq!(check("a-ba7816bf"), "other", "never read");
        articles.refresh().await;
        assert_eq!(check("a-ba7816bf"), "a-ba7816bf");
        assert_eq!(check("a-00000000"), "other");
        for bad in [
            "",
            "abc",
            "a-BA7816BF",
            "a-ba7816b",
            "a-ba7816bff",
            "a-jean-doe",
            "da-z99",
        ] {
            assert_eq!(check(bad), "", "{bad}");
        }
        down.store(true, Ordering::Relaxed);
        articles.refresh().await;
        assert_eq!(check("a-ba7816bf"), "a-ba7816bf", "the last answer is kept");
    }
}

//! Settings, all from the environment (same names as the Next.js site where it had them).

use std::net::{IpAddr, SocketAddr};
use std::path::PathBuf;

use crate::error::Error;

/// lib/platform-status.ts: the public status endpoint of the administrator console.
pub const DEFAULT_PLATFORM_STATUS_URL: &str =
    "https://igihzeyfgwhnuiflamvn.supabase.co/functions/v1/dashboard-platform-status";

#[derive(Clone, Debug)]
pub struct Config {
    /// `HOST` (default `0.0.0.0`, as `next start`) and `PORT` (default 5555).
    pub addr: SocketAddr,
    /// `WEB_DIST`: the build of web/ (default `web/dist`, from the repository root).
    pub web_dist: PathBuf,
    /// `PLATFORM_STATUS_URL`; `off` never asks (the site is then always open).
    pub platform_status_url: Option<String>,
    /// `LIVE_CATALOG_URL`, read every 10 minutes; `off` never asks (the pages then keep the
    /// prices and availability of the build).
    pub live_catalog_url: Option<String>,
    /// `CLICKS_INGEST_URL` and `CLICKS_INGEST_SECRET`: the function that receives the usage
    /// statistics, the abuse reports and the migration requests. The key of the consent cookie is
    /// derived from the secret: without it no choice is saved and everything optional stays off.
    pub clicks_ingest_url: String,
    pub clicks_ingest_secret: Option<String>,
    /// `BLOG_INDEX_URL`: the public list of the articles of the blog, whose keys are accepted in the
    /// statistics; `off` never asks (an article without a key of its own is then `other`).
    pub blog_index_url: Option<String>,
}

impl Config {
    pub fn from_env() -> Result<Self, Error> {
        Self::from_lookup(|name| std::env::var(name).ok())
    }

    pub fn from_lookup(lookup: impl Fn(&str) -> Option<String>) -> Result<Self, Error> {
        let value = |name: &str| {
            lookup(name)
                .map(|v| v.trim().to_string())
                .filter(|v| !v.is_empty())
        };
        let host: IpAddr = value("HOST")
            .unwrap_or_else(|| "0.0.0.0".into())
            .parse()
            .map_err(|_| Error::Config("HOST must be an IP address".into()))?;
        let port: u16 = value("PORT")
            .unwrap_or_else(|| "5555".into())
            .parse()
            .map_err(|_| Error::Config("PORT must be a port number".into()))?;
        let web_dist = PathBuf::from(value("WEB_DIST").unwrap_or_else(|| "web/dist".into()));
        let platform_status_url = match value("PLATFORM_STATUS_URL") {
            Some(url) if url.eq_ignore_ascii_case("off") => None,
            Some(url) => Some(url),
            None => Some(DEFAULT_PLATFORM_STATUS_URL.into()),
        };
        let live_catalog_url = match value("LIVE_CATALOG_URL") {
            Some(url) if url.eq_ignore_ascii_case("off") => None,
            Some(url) => Some(url),
            None => Some(crate::live::DEFAULT_LIVE_CATALOG_URL.into()),
        };
        Ok(Self {
            addr: SocketAddr::new(host, port),
            web_dist,
            platform_status_url,
            live_catalog_url,
            clicks_ingest_url: value("CLICKS_INGEST_URL")
                .unwrap_or_else(|| crate::events::DEFAULT_INGEST_URL.into()),
            clicks_ingest_secret: value("CLICKS_INGEST_SECRET"),
            blog_index_url: match value("BLOG_INDEX_URL") {
                Some(url) if url.eq_ignore_ascii_case("off") => None,
                Some(url) => Some(url),
                None => Some(crate::articles::DEFAULT_INDEX_URL.into()),
            },
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_and_overrides() {
        let config = Config::from_lookup(|_| None).unwrap();
        assert_eq!(config.addr.to_string(), "0.0.0.0:5555");
        assert_eq!(config.web_dist, PathBuf::from("web/dist"));
        assert_eq!(
            config.platform_status_url.as_deref(),
            Some(DEFAULT_PLATFORM_STATUS_URL)
        );
        assert_eq!(
            config.live_catalog_url.as_deref(),
            Some(crate::live::DEFAULT_LIVE_CATALOG_URL)
        );

        assert_eq!(
            config.blog_index_url.as_deref(),
            Some(crate::articles::DEFAULT_INDEX_URL)
        );

        let config = Config::from_lookup(|name| match name {
            "HOST" => Some("127.0.0.1".into()),
            "PORT" => Some("3000".into()),
            "WEB_DIST" => Some("/opt/site/web/dist".into()),
            "PLATFORM_STATUS_URL" => Some("off".into()),
            "LIVE_CATALOG_URL" => Some("OFF".into()),
            "BLOG_INDEX_URL" => Some("off".into()),
            _ => None,
        })
        .unwrap();
        assert_eq!(config.addr.to_string(), "127.0.0.1:3000");
        assert_eq!(config.platform_status_url, None);
        assert_eq!(config.live_catalog_url, None);
        assert_eq!(config.blog_index_url, None);

        assert!(Config::from_lookup(|name| (name == "PORT").then(|| "x".into())).is_err());
    }
}

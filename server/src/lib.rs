//! kmerhosting.com, served by Rust: the pages prerendered by the Solid build in web/, with the
//! behaviour of the Next.js site (proxy.ts, next.config.mjs, app/api) in front of them.

pub mod abuse;
pub mod agents;
pub mod app;
pub mod clicks;
pub mod config;
pub mod dates;
pub mod error;
pub mod live;
pub mod locale;
pub mod markdown;
pub mod platform;
pub mod site;

use std::sync::Arc;

use abuse::AbuseReports;
use app::AppState;
use clicks::Clicks;
use config::Config;
use error::Error;
use live::LiveCatalog;
use platform::{PlatformState, PlatformStatus};
use site::Site;

pub fn state(config: &Config) -> Result<Arc<AppState>, Error> {
    let client = reqwest::Client::builder()
        .user_agent(concat!("kmerhosting-website/", env!("CARGO_PKG_VERSION")))
        .build()?;
    let status = match &config.platform_status_url {
        Some(url) => PlatformStatus::remote(client.clone(), url.clone()),
        None => PlatformStatus::fixed(PlatformState::default()),
    };
    let live = match &config.live_catalog_url {
        Some(url) => LiveCatalog::remote(client.clone(), url.clone()),
        None => LiveCatalog::fixed(None),
    };
    let abuse = match &config.clicks_ingest_secret {
        Some(secret) => {
            AbuseReports::remote(client.clone(), &config.clicks_ingest_url, secret.clone())
        }
        None => AbuseReports::off(),
    };
    let clicks = match &config.clicks_ingest_secret {
        Some(secret) => Clicks::remote(client, config.clicks_ingest_url.clone(), secret.clone()),
        None => Clicks::off(),
    };
    Ok(Arc::new(AppState {
        site: Site::new(&config.web_dist),
        status,
        live,
        clicks,
        abuse,
    }))
}

pub async fn run() -> Result<(), Error> {
    let config = Config::from_env()?;
    if !config.web_dist.join("_pages").exists() {
        tracing::warn!(dist = %config.web_dist.display(), "no prerendered pages yet: run `bun run build` in web/");
    }
    let state = state(&config)?;
    state.live.spawn_refresh();
    state.clicks.spawn_flush();
    let clicks = state.clicks.clone();
    let listener = tokio::net::TcpListener::bind(config.addr).await?;
    tracing::info!(addr = %config.addr, dist = %config.web_dist.display(), "kmerhosting.com listening");
    axum::serve(listener, app::router(state))
        .with_graceful_shutdown(shutdown())
        .await?;
    // The clicks of the last minute.
    clicks.flush().await;
    Ok(())
}

async fn shutdown() {
    let interrupt = async {
        let _ = tokio::signal::ctrl_c().await;
    };
    #[cfg(unix)]
    let terminate = async {
        if let Ok(mut signal) =
            tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
        {
            signal.recv().await;
        }
    };
    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();
    tokio::select! {
        () = interrupt => {},
        () = terminate => {},
    }
}

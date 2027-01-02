//! kmerhosting.com, served by Rust: the pages prerendered by the Solid build in web/, with the
//! behaviour of the Next.js site (proxy.ts, next.config.mjs, app/api) in front of them.

pub mod abuse;
pub mod agents;
pub mod app;
pub mod articles;
pub mod config;
pub mod consent;
pub mod dates;
pub mod error;
pub mod events;
pub mod live;
pub mod locale;
pub mod markdown;
pub mod migration;
pub mod platform;
pub mod site;

use std::sync::Arc;

use abuse::AbuseReports;
use app::AppState;
use articles::Articles;
use config::Config;
use consent::Consents;
use error::Error;
use events::Events;
use live::LiveCatalog;
use migration::MigrationRequests;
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
    // One secret for the function behind the forms and the statistics, and for the consent cookie.
    let articles = match &config.blog_index_url {
        Some(url) => Articles::remote(client.clone(), url.clone()),
        None => Articles::default(),
    };
    let (consents, events, abuse, migrations) = match &config.clicks_ingest_secret {
        Some(secret) => {
            let url = &config.clicks_ingest_url;
            (
                Consents::new(secret),
                Events::remote(client.clone(), url.clone(), secret.clone())
                    .with_articles(articles.clone()),
                AbuseReports::remote(client.clone(), url, secret.clone()),
                MigrationRequests::remote(client, url, secret.clone()),
            )
        }
        None => (
            Consents::off(),
            Events::off(),
            AbuseReports::off(),
            MigrationRequests::off(),
        ),
    };
    Ok(Arc::new(AppState {
        site: Site::new(&config.web_dist),
        status,
        live,
        consents,
        events,
        abuse,
        migrations,
    }))
}

pub async fn run() -> Result<(), Error> {
    let config = Config::from_env()?;
    if !config.web_dist.join("_pages").exists() {
        tracing::warn!(dist = %config.web_dist.display(), "no prerendered pages yet: run `bun run build` in web/");
    }
    let state = state(&config)?;
    state.live.spawn_refresh();
    state.events.spawn_flush();
    let events = state.events.clone();
    let listener = tokio::net::TcpListener::bind(config.addr).await?;
    tracing::info!(addr = %config.addr, dist = %config.web_dist.display(), "kmerhosting.com listening");
    axum::serve(listener, app::router(state))
        .with_graceful_shutdown(shutdown())
        .await?;
    // The events of the last minute.
    events.flush().await;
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

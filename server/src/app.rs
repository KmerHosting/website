//! The HTTP side of the website: next.config.mjs (headers, redirects, the locale rewrite),
//! proxy.ts (maintenance, language redirect of the home page, referral cookies), the app/api route
//! handlers, the metadata routes (robots.txt, sitemap.xml, manifest, llms.txt) and the pages.

use std::sync::Arc;

use axum::Router;
use axum::body::Body;
use axum::extract::{Request, State};
use axum::http::header::{
    ALLOW, CACHE_CONTROL, CONTENT_TYPE, HeaderName, HeaderValue, LOCATION, RETRY_AFTER, SET_COOKIE,
};
use axum::http::{HeaderMap, Method, StatusCode};
use axum::middleware;
use axum::response::{IntoResponse, Response};
use time::OffsetDateTime;
use tower::ServiceExt;
use tower_http::compression::CompressionLayer;
use tower_http::services::ServeFile;

use crate::abuse::{self, AbuseReports};
use crate::agents;
use crate::consent::{self, Choice, Consents};
use crate::dates;
use crate::events::{self, Events};
use crate::live::{self, LiveCatalog};
use crate::locale;
use crate::markdown;
use crate::migration::{self, MigrationRequests};
use crate::platform::PlatformStatus;
use crate::site::{Site, Special, escape_html, fill_slot};

pub struct AppState {
    pub site: Site,
    pub status: PlatformStatus,
    pub live: LiveCatalog,
    pub consents: Consents,
    pub events: Events,
    pub abuse: AbuseReports,
    pub migrations: MigrationRequests,
}

impl AppState {
    /// The set of pages that matches the live availability of Free Hosting and Free VPS; `None`
    /// for the base set (both open, or nothing known yet).
    fn set(&self) -> Option<String> {
        let key = self.live.availability().key();
        (key != live::BASE_SET).then_some(key)
    }
}

pub type Shared = Arc<AppState>;

pub fn router(state: Shared) -> Router {
    Router::new()
        .fallback(handle)
        .with_state(state)
        .layer(middleware::map_response(security_headers))
        .layer(CompressionLayer::new())
}

const PAGE_CACHE: &str = "private, no-cache, no-store, max-age=0, must-revalidate";
const METADATA_CACHE: &str = "public, max-age=0, must-revalidate";
const LONG_CACHE: &str = "public, max-age=2592000, stale-while-revalidate=86400";
const ASSET_CACHE: &str = "public, max-age=31536000, immutable";
const HTML: &str = "text/html; charset=utf-8";
/// `/api/live-catalog`: read again by the browser at most once a minute.
const LIVE_CACHE: &str = "public, max-age=60, stale-while-revalidate=600";

const REF_COOKIE: &str = "kh_ref";
const SUB_COOKIE: &str = "kh_ref_sub";
const REF_MAX_AGE: u64 = 60 * 60 * 24 * 60;
const HINT_COOKIE: &str = "kh_lang_hint";

const HEALTH: &str = r#"{"status":"ok","service":"kmerhosting-website","monitor_keyword":"kmerhosting-web","version":"2026.08"}"#;
const API_V1: &str = r#"{"status":"ok","service":"kmerhosting-public-api-v1","message":"The public catalog API is available.","catalog_url":"/api/v1/catalog/offers"}"#;

/// A bot named in the file ignores the `*` group, so both groups hold the same rules.
const ROBOTS: &str = include_str!("robots.txt");

/// Public proof of ownership for IndexNow (deploy/indexnow.py), served at `/<key>.txt`.
const INDEXNOW_KEY: &str = "6852945ef6ce8786b8b47d3bfcc71900";
const INDEXNOW_PATH: &str = "/6852945ef6ce8786b8b47d3bfcc71900.txt";

/// app/manifest.ts
const MANIFEST: &str = r##"{"name":"KmerHosting","short_name":"KmerHosting","description":"cPanel and DirectAdmin hosting, reseller hosting, VPS Hosting (LXC), databases, domains and professional email.","start_url":"/","display":"standalone","background_color":"#ffffff","theme_color":"#1A73E8","icons":[{"src":"/favicon_io/android-chrome-192x192.png","sizes":"192x192","type":"image/png"},{"src":"/favicon_io/android-chrome-512x512.png","sizes":"512x512","type":"image/png"}]}"##;

/// The plain page of proxy.ts, sent when the maintenance screen itself cannot be read.
const MAINTENANCE_FALLBACK: &str = r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Maintenance | KmerHosting</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fff;color:#161616;text-align:center}main{padding:2rem}h1{font-weight:400}p{color:#525252}@media(prefers-color-scheme:dark){body{background:#161616;color:#f4f4f4}p{color:#c6c6c6}}</style></head><body><main><h1>We are doing maintenance</h1><p>KmerHosting will be back shortly.</p></main></body></html>"#;

/// Pages of the Next.js site that only sent the visitor on (`redirect()` in a page).
const ALIASES: [(&str, &str); 7] = [
    ("/ai-usage-policy", "/ai-usage"),
    ("/privacy-policy", "/privacy"),
    ("/cookie-policy", "/cookies"),
    ("/refund-policy", "/refund"),
    ("/terms-of-service", "/terms"),
    ("/acceptable-use-policy", "/acceptable-use"),
    ("/aup", "/acceptable-use"),
];

/// Everything a page needs to know about the request.
struct Visit<'a> {
    path: &'a str,
    locale: &'static str,
    headers: &'a HeaderMap,
    cookies: Cookies,
    /// The valid privacy choice of the visitor, if any.
    choice: Option<Choice>,
    /// Global Privacy Control: no affiliation cookie, whatever was chosen before.
    gpc: bool,
}

impl Visit<'_> {
    fn affiliation(&self) -> bool {
        !self.gpc
            && self
                .choice
                .as_ref()
                .is_some_and(|choice| choice.allows('m'))
    }
}

async fn handle(State(state): State<Shared>, request: Request) -> Response {
    let path = request.uri().path().to_string();
    let query = request.uri().query().map(str::to_string);

    // Short addresses go straight to their page in one redirect, before the trailing slash rule.
    if (request.method() == Method::GET || request.method() == Method::HEAD)
        && let Some(target) = short_redirect(&path)
    {
        return redirect(
            StatusCode::PERMANENT_REDIRECT,
            &with_query(&target, query.as_deref()),
        );
    }

    // Next.js removes trailing slashes before anything else.
    if path.len() > 1 && path.ends_with('/') {
        let trimmed = path.trim_end_matches('/');
        let target = if trimmed.is_empty() { "/" } else { trimmed };
        return redirect(
            StatusCode::PERMANENT_REDIRECT,
            &with_query(target, query.as_deref()),
        );
    }

    // next.config.mjs redirects run before proxy.ts.
    if let Some((status, target)) = configured_redirect(&path) {
        return redirect(status, &with_query(&target, query.as_deref()));
    }

    let headers = request.headers().clone();
    let cookies = Cookies::parse(&headers);
    let accept_language = header(&headers, "accept-language");
    let exact = locale::exact_prefix(&path);
    let locale = exact
        .unwrap_or_else(|| locale::resolve(cookies.get(locale::LOCALE_COOKIE), accept_language));

    // proxy.ts matcher: everything but /_next, /api, /favicon.ico, /robots.txt and /sitemap.xml.
    let proxied = ![
        "/_next",
        "/api",
        "/favicon.ico",
        "/robots.txt",
        "/sitemap.xml",
    ]
    .iter()
    .any(|prefix| path.starts_with(prefix));

    let visit = Visit {
        path: &path,
        locale,
        headers: &headers,
        choice: state.consents.read(
            cookies.get(consent::COOKIE),
            OffsetDateTime::now_utc().unix_timestamp(),
        ),
        gpc: header(&headers, "sec-gpc").is_some_and(|value| value.trim() == "1"),
        cookies,
    };

    let mut in_maintenance = false;
    if proxied {
        let without_locale = match exact {
            Some(code) => &path[1 + code.len()..],
            None => path.as_str(),
        };
        let maintenance_path = without_locale == "/maintenance";
        let platform = state.status.website().await;
        in_maintenance = platform.maintenance;
        // Images, fonts and other files keep loading so the maintenance screen shows its logo.
        if platform.maintenance && !maintenance_path && !is_static_file(&path) {
            return maintenance(&state, &visit, &platform, false).await;
        }
        // app/maintenance/page.tsx opened directly during a maintenance: the screen as a page.
        if platform.maintenance && maintenance_path {
            let response = maintenance(&state, &visit, &platform, true).await;
            return with_ref_cookies(response, &visit, query.as_deref());
        }
    }

    let response = if proxied {
        match proxy_redirect(
            &visit,
            exact,
            in_maintenance,
            accept_language,
            query.as_deref(),
        ) {
            Some(response) => response,
            None => route(&state, &visit, request).await,
        }
    } else {
        route(&state, &visit, request).await
    };

    if proxied {
        return with_ref_cookies(response, &visit, query.as_deref());
    }
    response
}

/// Affiliation cookies are written only with the visitor's permission; those left from before a
/// refusal, or from the time when nothing was asked, are removed.
fn with_ref_cookies(mut response: Response, visit: &Visit<'_>, query: Option<&str>) -> Response {
    if response.status().as_u16() < 500 {
        if visit.affiliation() {
            set_ref_cookies(&mut response, query);
        } else {
            clear_ref_cookies(&mut response, &visit.cookies);
        }
    }
    response
}

fn clear_ref_cookies(response: &mut Response, cookies: &Cookies) {
    for name in [REF_COOKIE, SUB_COOKIE] {
        if cookies.has(name) {
            let gone = format!("{name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT");
            if let Ok(value) = HeaderValue::from_str(&gone) {
                response.headers_mut().append(SET_COOKIE, value);
            }
        }
    }
}

/// The redirects of proxy.ts outside a maintenance.
fn proxy_redirect(
    visit: &Visit<'_>,
    exact: Option<&'static str>,
    in_maintenance: bool,
    accept_language: Option<&str>,
    query: Option<&str>,
) -> Option<Response> {
    let without_locale = match exact {
        Some(code) => &visit.path[1 + code.len()..],
        None => visit.path,
    };
    // Outside a maintenance the maintenance address has nothing to show. (proxy.ts asks for
    // `/fr/`; Next.js sends `/fr`, without the trailing slash, and so does this.)
    if without_locale == "/maintenance" && !in_maintenance {
        let home = match exact {
            Some(code) => format!("/{code}"),
            None => "/".to_string(),
        };
        return Some(redirect(
            StatusCode::TEMPORARY_REDIRECT,
            &with_query(&home, query),
        ));
    }
    // Visitors whose browser asks for another language are sent to that language's home page. A
    // request without Accept-Language (search engine crawlers send none) stays on the English
    // home page, which is the canonical and x-default address.
    if exact.is_none()
        && visit.path == "/"
        && !visit.cookies.has(locale::LOCALE_COOKIE)
        && accept_language.is_some_and(|accept| !accept.starts_with("en"))
        && visit.locale != locale::DEFAULT
    {
        return Some(redirect(
            StatusCode::TEMPORARY_REDIRECT,
            &with_query(&format!("/{}", visit.locale), query),
        ));
    }
    None
}

/// The maintenance switch and catalog labels, for the dashboard and the VPS portal (any origin may
/// read it: the answer is public). 503 when the status cannot be read; both apps then stay open.
async fn platform_status(state: &AppState) -> Response {
    let (status, body) = match state.status.payload().await {
        Some(payload) => (StatusCode::OK, payload.to_string()),
        None => (
            StatusCode::SERVICE_UNAVAILABLE,
            r#"{"error":{"code":"status_unavailable","message":"Unable to read the platform status."}}"#.to_string(),
        ),
    };
    let mut response = reply(status, Body::from(body), "application/json", "no-store");
    response.headers_mut().insert(
        "access-control-allow-origin",
        axum::http::HeaderValue::from_static("*"),
    );
    response
}

/// Who calls the privacy and statistics routes.
enum Caller {
    /// A page of kmerhosting.com: the website, the blog, the documentation.
    Site,
    /// The dashboard, the portal or the forum: its exact address and its surface name.
    App(&'static str, &'static str),
    Other,
}

fn caller(headers: &HeaderMap) -> Caller {
    let origin = header(headers, "origin");
    if let Some((address, surface)) = consent::APPS.iter().find(|(app, _)| Some(*app) == origin) {
        return Caller::App(address, surface);
    }
    // Browsers say themselves whether the page is ours, and pages cannot change that header.
    match header(headers, "sec-fetch-site") {
        Some("same-origin") => Caller::Site,
        None if origin == Some(consent::SITE) => Caller::Site,
        _ => Caller::Other,
    }
}

/// Lets the applications read the answer with the visitor's cookie. Never `*`.
fn cross_origin(mut response: Response, caller: &Caller) -> Response {
    let headers = response.headers_mut();
    headers.append("vary", HeaderValue::from_static("origin"));
    if let Caller::App(address, _) = caller {
        headers.insert(
            "access-control-allow-origin",
            HeaderValue::from_static(address),
        );
        headers.insert(
            "access-control-allow-credentials",
            HeaderValue::from_static("true"),
        );
    }
    response
}

/// The question a browser asks before a request of an application with a JSON body.
fn preflight(caller: &Caller) -> Response {
    let mut response = StatusCode::NO_CONTENT.into_response();
    if matches!(caller, Caller::App(..)) {
        for (name, value) in [
            ("access-control-allow-methods", "GET, POST"),
            ("access-control-allow-headers", "content-type"),
            ("access-control-max-age", "600"),
        ] {
            response.headers_mut().insert(
                HeaderName::from_static(name),
                HeaderValue::from_static(value),
            );
        }
    }
    response
}

fn json(status: StatusCode, body: String) -> Response {
    reply(status, Body::from(body), "application/json", "no-store")
}

fn json_error(status: StatusCode, code: &str) -> Response {
    json(status, format!(r#"{{"error":{{"code":"{code}"}}}}"#))
}

fn not_allowed(allow: &'static str) -> Response {
    let mut response = json_error(StatusCode::METHOD_NOT_ALLOWED, "method_not_allowed");
    response
        .headers_mut()
        .insert(ALLOW, HeaderValue::from_static(allow));
    response
}

/// `GET /api/consent` tells the current choice, `POST` saves a new one. A refusal is a choice like
/// another one, and is counted nowhere.
async fn privacy_choice(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    let caller = caller(visit.headers);
    let response = match *request.method() {
        Method::OPTIONS => preflight(&caller),
        _ if !state.consents.is_on() => json_error(StatusCode::SERVICE_UNAVAILABLE, "unavailable"),
        Method::GET | Method::HEAD => json(
            StatusCode::OK,
            consent::body(visit.choice.as_ref(), visit.gpc),
        ),
        Method::POST if matches!(caller, Caller::Other) => {
            json_error(StatusCode::FORBIDDEN, "forbidden")
        }
        Method::POST => save_choice(state, visit, request).await,
        _ => not_allowed("GET, HEAD, POST, OPTIONS"),
    };
    cross_origin(response, &caller)
}

async fn save_choice(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    let body = axum::body::to_bytes(request.into_body(), consent::MAX_BODY).await;
    let sent = body
        .ok()
        .and_then(|body| serde_json::from_slice::<consent::Sent>(&body).ok());
    let Some(sent) = sent else {
        return json_error(StatusCode::BAD_REQUEST, "invalid_request");
    };
    let now = OffsetDateTime::now_utc().unix_timestamp();
    let choice = state.consents.choose(&sent, visit.gpc, now);
    let mut response = json(StatusCode::OK, consent::body(Some(&choice), visit.gpc));
    let cookie = state.consents.set_cookie(&choice);
    if let Some(value) = cookie.and_then(|cookie| HeaderValue::from_str(&cookie).ok()) {
        response.headers_mut().append(SET_COOKIE, value);
    }
    if !choice.allows('m') {
        clear_ref_cookies(&mut response, &visit.cookies);
    }
    response
}

/// The statistics of a page (web/src/lib/usage-events.ts). Always 204 for our own pages: they do
/// not need to know what is kept. Only the signed cookie decides.
async fn usage_events(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    let caller = caller(visit.headers);
    let app = match caller {
        Caller::App(_, surface) => Some(surface),
        _ => None,
    };
    let response = match *request.method() {
        Method::OPTIONS => preflight(&caller),
        Method::POST if matches!(caller, Caller::Other) => {
            json_error(StatusCode::FORBIDDEN, "forbidden")
        }
        Method::POST => {
            if visit.choice.is_some()
                && let Ok(body) = axum::body::to_bytes(request.into_body(), events::MAX_BODY).await
                && let Ok(sent) = serde_json::from_slice::<events::Sent>(&body)
            {
                state.events.record(
                    sent,
                    visit.choice.as_ref(),
                    app,
                    abuse::client_ip(visit.headers),
                    header(visit.headers, "user-agent").unwrap_or_default(),
                );
            }
            StatusCode::NO_CONTENT.into_response()
        }
        _ => not_allowed("POST, OPTIONS"),
    };
    cross_origin(response, &caller)
}

/// The form of /migrate: 201 with a reference, 422 for a field to correct, 429, or a general
/// failure for which the page keeps what was typed and gives another way to write.
async fn migration_request(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    if request.method() != Method::POST {
        return not_allowed("POST");
    }
    // Browsers say when another site sends the request.
    if header(visit.headers, "sec-fetch-site").is_some_and(|site| site != "same-origin") {
        return json_error(StatusCode::FORBIDDEN, "forbidden");
    }
    let Ok(body) = axum::body::to_bytes(request.into_body(), migration::MAX_BODY).await else {
        return json_error(StatusCode::PAYLOAD_TOO_LARGE, "too_large");
    };
    let Ok(sent) = serde_json::from_slice::<migration::Request>(&body) else {
        return json_error(StatusCode::BAD_REQUEST, "invalid_request");
    };
    let (status, body) = state
        .migrations
        .submit(&sent, abuse::client_ip(visit.headers))
        .await;
    json(status, body.to_string())
}

/// Where a migration request stands, for the browser that sent it.
async fn migration_state(state: &AppState, reference: &str, query: &str) -> Response {
    let key = form_urlencoded::parse(query.as_bytes())
        .find(|(name, _)| name == "key")
        .map(|(_, value)| value.into_owned())
        .unwrap_or_default();
    let (status, body) = state.migrations.follow(reference, &key).await;
    json(status, body.to_string())
}

/// The form of /abuse. Answers 201 with a reference, 422 for a field to correct, 429, or a general
/// failure for which the page gives the support address.
async fn abuse_report(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    let answer = |status: StatusCode, body: String| {
        reply(status, Body::from(body), "application/json", "no-store")
    };
    let refuse = |status: StatusCode, code: &str| {
        answer(status, format!(r#"{{"error":{{"code":"{code}"}}}}"#))
    };
    if request.method() != Method::POST {
        let mut response = refuse(StatusCode::METHOD_NOT_ALLOWED, "method_not_allowed");
        response
            .headers_mut()
            .insert(ALLOW, HeaderValue::from_static("POST"));
        return response;
    }
    // Browsers say when another site sends the request.
    if header(visit.headers, "sec-fetch-site").is_some_and(|site| site != "same-origin") {
        return refuse(StatusCode::FORBIDDEN, "forbidden");
    }
    let Ok(body) = axum::body::to_bytes(request.into_body(), abuse::MAX_BODY).await else {
        return refuse(StatusCode::PAYLOAD_TOO_LARGE, "too_large");
    };
    let Ok(report) = serde_json::from_slice::<abuse::Report>(&body) else {
        return refuse(StatusCode::BAD_REQUEST, "invalid_request");
    };
    let (status, body) = state
        .abuse
        .submit(&report, abuse::client_ip(visit.headers))
        .await;
    answer(status, body.to_string())
}

/// After the locale rewrite: route handlers, metadata routes, static files, then pages.
async fn route(state: &AppState, visit: &Visit<'_>, request: Request) -> Response {
    let inner = locale::strip_prefix(visit.path).unwrap_or(visit.path);
    let method = request.method().clone();

    let fixed = match inner {
        "/api/health" => Some((Body::from(HEALTH), "application/json", "no-store")),
        "/api/v1" => Some((Body::from(API_V1), "application/json", "no-store")),
        "/robots.txt" => Some((Body::from(ROBOTS), "text/plain", METADATA_CACHE)),
        INDEXNOW_PATH => Some((Body::from(INDEXNOW_KEY), "text/plain", METADATA_CACHE)),
        "/manifest.webmanifest" => Some((
            Body::from(MANIFEST),
            "application/manifest+json",
            METADATA_CACHE,
        )),
        _ => None,
    };
    if let Some((body, content_type, cache)) = fixed {
        return get_only(&method)
            .unwrap_or_else(|| reply(StatusCode::OK, body, content_type, cache));
    }

    if let Some((body, content_type)) = agents::file(visit.path) {
        return get_only(&method).unwrap_or_else(|| {
            let mut response = reply(
                StatusCode::OK,
                Body::from(body),
                content_type,
                "public, max-age=3600",
            );
            response
                .headers_mut()
                .insert("access-control-allow-origin", HeaderValue::from_static("*"));
            response
        });
    }

    if inner == "/api/live-catalog" {
        if let Some(response) = get_only(&method) {
            return response;
        }
        return live_catalog(state).await;
    }

    if inner == "/api/consent" {
        return privacy_choice(state, visit, request).await;
    }

    if inner == "/api/events" {
        return usage_events(state, visit, request).await;
    }

    // Pages opened before the statistics asked for a permission still send here: nothing is read.
    if inner == "/api/clicks" {
        return StatusCode::NO_CONTENT.into_response();
    }

    if inner == "/api/migration-requests" {
        return migration_request(state, visit, request).await;
    }

    if let Some(reference) = inner.strip_prefix("/api/migration-requests/") {
        if let Some(response) = get_only(&method) {
            return response;
        }
        let query = request.uri().query().unwrap_or_default();
        return migration_state(state, reference, query).await;
    }

    if inner == "/api/abuse-reports" {
        return abuse_report(state, visit, request).await;
    }

    if inner == "/api/platform-status" {
        if let Some(response) = get_only(&method) {
            return response;
        }
        return platform_status(state).await;
    }

    let data = match inner {
        "/api/v1/catalog/offers" => Some(("catalog-offers.json", "application/json", "no-store")),
        "/sitemap.xml" => Some(("sitemap.xml", "application/xml", METADATA_CACHE)),
        "/llms.txt" => Some((
            "llms.txt",
            "text/plain; charset=utf-8",
            "public, max-age=3600, stale-while-revalidate=86400",
        )),
        "/llms-full.txt" => Some((
            "llms-full.txt",
            "text/plain; charset=utf-8",
            "public, max-age=3600, stale-while-revalidate=86400",
        )),
        _ => None,
    };
    if let Some((name, content_type, cache)) = data {
        if let Some(response) = get_only(&method) {
            return response;
        }
        return match state.site.data(state.set().as_deref(), name).await {
            Some(bytes) => reply(StatusCode::OK, Body::from(bytes), content_type, cache),
            None => {
                tracing::error!(file = name, "data file missing from the build");
                status_page(
                    state,
                    visit,
                    Special::Error,
                    StatusCode::INTERNAL_SERVER_ERROR,
                )
                .await
            }
        };
    }

    if method == Method::GET || method == Method::HEAD {
        // app/brand/logo-mark-white.png/route.ts
        let file_path = if inner == "/brand/logo-mark-white.png" {
            "/brand/logo_transparent_white.png"
        } else {
            inner
        };
        if let Some(file) = state.site.static_file(file_path).await {
            return static_response(file, inner, request).await;
        }
        if let Some((mime, body)) = stale_asset(inner) {
            return reply(StatusCode::OK, Body::from(body), mime, "no-store");
        }
    }

    if let Some((_, target)) = ALIASES.iter().find(|(alias, _)| *alias == inner) {
        let target = match locale::exact_prefix(visit.path) {
            Some(code) if inner != visit.path => format!("/{code}{target}"),
            _ => (*target).to_string(),
        };
        return redirect(StatusCode::TEMPORARY_REDIRECT, &target);
    }

    match state
        .site
        .page(state.set().as_deref(), visit.locale, inner)
        .await
    {
        Some(html) => html_response(state, visit, html, StatusCode::OK).await,
        None => status_page(state, visit, Special::NotFound, StatusCode::NOT_FOUND).await,
    }
}

/// `GET /api/live-catalog`: the live prices by key, read by the pricing islands and the compare
/// page (web/src/lib/live-prices.ts), the availability of the free plans, and whether the prices
/// the pages were rendered with are still the live ones (`pagesCurrent`; the structured data and
/// llms.txt keep the prices of the build until the next one).
async fn live_catalog(state: &AppState) -> Response {
    let body = match state.live.current() {
        Some(data) => {
            let rendered = state
                .site
                .data(None, "live-prices.json")
                .await
                .and_then(|bytes| serde_json::from_slice::<serde_json::Value>(&bytes).ok());
            let pages_current = rendered
                .as_ref()
                .and_then(|rendered| live::pages_current(rendered, &data));
            let fetched_at = data.fetched_at.and_then(|at| {
                at.format(&time::format_description::well_known::Rfc3339)
                    .ok()
            });
            serde_json::json!({
                "status": "ok",
                "currency": "USD",
                "prices": data.prices,
                "freeHostingOpen": data.availability.hosting_open,
                "freeVpsOpen": data.availability.vps_open,
                "pages": data.availability.key(),
                "pagesCurrent": pages_current,
                "fetchedAt": fetched_at,
            })
        }
        None => serde_json::json!({ "status": "unavailable", "currency": "USD", "prices": {} }),
    };
    reply(
        StatusCode::OK,
        Body::from(body.to_string()),
        "application/json",
        LIVE_CACHE,
    )
}

/// A page opened before an update still asks for the files of the version it was loaded with.
/// Answering 404 would leave it on an error screen, so a missing script reloads the page instead,
/// which then loads the current version. It does so once per 20 seconds, to never loop.
const STALE_SCRIPT: &str = r#"const key = "kh-stale-reload";
let last = 0;
try { last = Number(sessionStorage.getItem(key)) || 0; } catch {}
if (Date.now() - last < 20000) throw new Error("This file is not part of the current version.");
let saved = false;
try { sessionStorage.setItem(key, String(Date.now())); saved = true; } catch {}
if (!saved) throw new Error("This file is not part of the current version.");
location.reload();
await new Promise(() => {});
export {};
"#;

/// Content type and body for a built script or style sheet this version does not have.
fn stale_asset(path: &str) -> Option<(&'static str, &'static str)> {
    let name = path.strip_prefix("/_assets/")?;
    if name.ends_with(".js") {
        Some(("text/javascript; charset=utf-8", STALE_SCRIPT))
    } else if name.ends_with(".css") {
        Some(("text/css; charset=utf-8", ""))
    } else {
        None
    }
}

async fn static_response(file: std::path::PathBuf, path: &str, request: Request) -> Response {
    let cache = if path.starts_with("/_assets/") {
        ASSET_CACHE
    } else if ["/os-logos/", "/platform-logos/", "/brand/"]
        .iter()
        .any(|prefix| path.starts_with(prefix))
    {
        LONG_CACHE
    } else if matches!(path, "/favicon.ico" | "/apple-icon.png") {
        METADATA_CACHE
    } else {
        "public, max-age=0"
    };
    let mut response = match ServeFile::new(file).oneshot(request).await {
        Ok(response) => response.map(Body::new),
        Err(never) => match never {},
    };
    if response.status().is_success() || response.status() == StatusCode::NOT_MODIFIED {
        response
            .headers_mut()
            .insert(CACHE_CONTROL, HeaderValue::from_static(cache));
    }
    response
}

async fn html_response(
    state: &AppState,
    visit: &Visit<'_>,
    mut html: String,
    status: StatusCode,
) -> Response {
    let text = markdown::wanted(header(visit.headers, "accept"))
        .then(|| markdown::from_page(&html))
        .flatten();
    let mut response = match text {
        Some(text) => reply(
            status,
            Body::from(text),
            "text/markdown; charset=utf-8",
            PAGE_CACHE,
        ),
        None => {
            fill_language_suggestion(state, visit, &mut html).await;
            reply(status, Body::from(html), HTML, PAGE_CACHE)
        }
    };
    // The same address has two forms.
    response
        .headers_mut()
        .append("vary", HeaderValue::from_static("accept"));
    response.headers_mut().insert("link", agents::LINK);
    response
}

async fn status_page(
    state: &AppState,
    visit: &Visit<'_>,
    special: Special,
    status: StatusCode,
) -> Response {
    match state
        .site
        .special(state.set().as_deref(), visit.locale, special)
        .await
    {
        Some(html) => html_response(state, visit, html, status).await,
        None => reply(
            status,
            Body::from(status.canonical_reason().unwrap_or("Error")),
            "text/plain; charset=utf-8",
            PAGE_CACHE,
        ),
    }
}

/// The maintenance screen with a real 503, so search engines do not index it (or with 200 when
/// its own address is opened during a maintenance, as the Next.js page did).
async fn maintenance(
    state: &AppState,
    visit: &Visit<'_>,
    platform: &crate::platform::PlatformState,
    direct: bool,
) -> Response {
    let now = OffsetDateTime::now_utc();
    let retry = dates::retry_after(platform.expected_end.as_deref(), now).to_string();
    let mut response = match state
        .site
        .special(state.set().as_deref(), visit.locale, Special::Maintenance)
        .await
    {
        Some(mut html) => {
            if let Some(reason) = &platform.reason {
                fill_slot(
                    &mut html,
                    "maintenance-reason",
                    "",
                    Some(&escape_html(reason)),
                );
            }
            if let Some(end) = dates::upcoming(platform.expected_end.as_deref(), now) {
                let attribute = format!(" data-expected-end=\"{}\"", escape_html(end));
                fill_slot(&mut html, "maintenance-end", &attribute, None);
            }
            fill_language_suggestion(state, visit, &mut html).await;
            if direct {
                return reply(StatusCode::OK, Body::from(html), HTML, PAGE_CACHE);
            }
            reply(
                StatusCode::SERVICE_UNAVAILABLE,
                Body::from(html),
                HTML,
                "no-store",
            )
        }
        None => reply(
            StatusCode::SERVICE_UNAVAILABLE,
            Body::from(MAINTENANCE_FALLBACK),
            HTML,
            "no-store",
        ),
    };
    if let Ok(value) = HeaderValue::from_str(&retry) {
        response.headers_mut().insert(RETRY_AFTER, value);
    }
    response
}

/// app/layout.tsx: the language suggestion from the visitor's country, only until they pick a
/// language or close the card.
async fn fill_language_suggestion(state: &AppState, visit: &Visit<'_>, html: &mut String) {
    if !html.contains("data-slot=\"language-suggestion\"") {
        return;
    }
    if visit.cookies.has(locale::LOCALE_COOKIE) || visit.cookies.has(HINT_COOKIE) {
        return;
    }
    let Some(suggestions) = state.site.suggestions().await else {
        return;
    };
    let card = suggestions.render(
        visit.locale,
        visit.path,
        header(visit.headers, "cf-ipcountry"),
    );
    if !card.is_empty() {
        fill_slot(html, "language-suggestion", "", Some(&card));
    }
}

/// next.config.mjs `redirects()`. Next.js matches them without regard to case and keeps the
/// locale as it was written.
/// Short addresses shared outside the site and the page each one stands for.
const SHORT_ADDRESSES: [(&str, &str); 1] = [("free-vps", "/services/free-vps")];

/// `/free-vps` or `/<language>/free-vps`, with or without a trailing slash, to the same page in
/// the same language. The target is always built from fixed values, never from the request.
fn short_redirect(path: &str) -> Option<String> {
    let mut segments = path.strip_prefix('/')?.trim_end_matches('/').split('/');
    let (first, second) = (segments.next()?, segments.next());
    if segments.next().is_some() {
        return None;
    }
    let (language, name) = match second {
        Some(name) => (Some(first), name),
        None => (None, first),
    };
    let target = SHORT_ADDRESSES
        .iter()
        .find(|(short, _)| short.eq_ignore_ascii_case(name))?
        .1;
    let code = match language {
        None => locale::DEFAULT,
        Some(value) => match value.to_ascii_lowercase().as_str() {
            "zh-tw" | "zh-hk" | "zh-mo" => "zh-Hant",
            "zh" | "zh-cn" | "zh-sg" => "zh-Hans",
            _ => locale::SUPPORTED
                .iter()
                .find(|code| code.eq_ignore_ascii_case(value))?,
        },
    };
    Some(if code == locale::DEFAULT {
        target.to_string()
    } else {
        format!("/{code}{target}")
    })
}

fn configured_redirect(path: &str) -> Option<(StatusCode, String)> {
    let permanent = StatusCode::PERMANENT_REDIRECT;
    // Simplified Chinese lives under /zh-Hans: send the usual short codes there.
    let first = path
        .trim_start_matches('/')
        .split('/')
        .next()
        .unwrap_or_default();
    if matches!(
        first.to_ascii_lowercase().as_str(),
        "zh-tw" | "zh-hk" | "zh-mo"
    ) {
        let rest = &path[1 + first.len()..];
        return Some((permanent, format!("/zh-Hant{rest}")));
    }
    if matches!(
        first.to_ascii_lowercase().as_str(),
        "zh" | "zh-cn" | "zh-sg"
    ) {
        let rest = &path[1 + first.len()..];
        return Some((permanent, format!("/zh-Hans{rest}")));
    }
    if let Some(rest) = locale::strip_prefix(path)
        && rest != "/"
    {
        let code = &path[1..path.len() - rest.len()];
        let lower = rest.to_ascii_lowercase();
        if lower == "/docs" {
            return Some((permanent, "/docs".into()));
        }
        if lower.starts_with("/docs/") {
            return Some((permanent, format!("/docs{}", &rest[5..])));
        }
        // `/<language>/blog` belongs to the blog (nginx sends it there): it is never redirected here.
        if lower == "/roadmap" || lower == "/products" || lower.starts_with("/products/") {
            return Some((permanent, format!("/{code}/services")));
        }
        if lower == "/report-abuse" {
            return Some((permanent, format!("/{code}/abuse")));
        }
    }
    let lower = path.to_ascii_lowercase();
    let target = match lower.as_str() {
        "/roadmap" => "/services",
        "/login" => {
            return Some((
                StatusCode::TEMPORARY_REDIRECT,
                "https://dash.kmerhosting.com/login/".into(),
            ));
        }
        "/report-abuse" => "/abuse",
        "/products" => "/services",
        products if products.starts_with("/products/") => "/services",
        "/cart" | "/checkout" => "/",
        "/services/shared-hosting" => "/services/shared-hosting-directadmin",
        "/services/reseller-hosting" => "/services/reseller-hosting-directadmin",
        "/services/vps-hosting" => "/services/lxc-vps-hosting",
        _ => return None,
    };
    Some((permanent, target.into()))
}

/// proxy.ts `/\.[a-z0-9]+$/i`.
fn is_static_file(path: &str) -> bool {
    path.rsplit_once('.').is_some_and(|(_, extension)| {
        !extension.is_empty() && extension.bytes().all(|b| b.is_ascii_alphanumeric())
    })
}

/// A referral or affiliate link (?ref=CODE) is remembered for 60 days; the newest valid code
/// wins. An optional link name (?sub=) is kept next to it; a new code without one clears it.
fn set_ref_cookies(response: &mut Response, query: Option<&str>) {
    let Some(query) = query else {
        return;
    };
    let param = |name: &str| {
        form_urlencoded::parse(query.as_bytes())
            .find(|(key, _)| key == name)
            .map(|(_, value)| value.into_owned())
    };
    let Some(code) = param("ref").and_then(|value| clean_ref(&value)) else {
        return;
    };
    let expires = dates::cookie_expires(REF_MAX_AGE);
    let cookie = |name: &str, value: &str| {
        format!(
            "{name}={value}; Path=/; Expires={expires}; Max-Age={REF_MAX_AGE}; Secure; SameSite=lax"
        )
    };
    let headers = response.headers_mut();
    if let Ok(value) = HeaderValue::from_str(&cookie(REF_COOKIE, &code)) {
        headers.append(SET_COOKIE, value);
    }
    let sub = match param("sub").and_then(|value| clean_sub(&value)) {
        Some(sub) => cookie(SUB_COOKIE, &sub),
        None => format!("{SUB_COOKIE}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT"),
    };
    if let Ok(value) = HeaderValue::from_str(&sub) {
        headers.append(SET_COOKIE, value);
    }
}

/// lib/ref-code.ts `cleanRef`: 4 to 20 letters or digits, kept in upper case.
pub fn clean_ref(value: &str) -> Option<String> {
    let code = value.trim();
    ((4..=20).contains(&code.len()) && code.bytes().all(|b| b.is_ascii_alphanumeric()))
        .then(|| code.to_ascii_uppercase())
}

/// lib/ref-code.ts `cleanSub`: `^[a-z0-9][a-z0-9_-]{0,39}$` after lower-casing.
pub fn clean_sub(value: &str) -> Option<String> {
    let sub = value.trim().to_lowercase();
    let bytes = sub.as_bytes();
    let valid = (1..=40).contains(&bytes.len())
        && (bytes[0].is_ascii_lowercase() || bytes[0].is_ascii_digit())
        && bytes
            .iter()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || *b == b'_' || *b == b'-');
    valid.then_some(sub)
}

/// Security headers of next.config.mjs, on every answer.
async fn security_headers(mut response: Response) -> Response {
    const HEADERS: [(&str, &str); 6] = [
        (
            "strict-transport-security",
            "max-age=31536000; includeSubDomains",
        ),
        ("x-content-type-options", "nosniff"),
        ("referrer-policy", "strict-origin-when-cross-origin"),
        (
            "permissions-policy",
            "camera=(), microphone=(), geolocation=()",
        ),
        ("cross-origin-opener-policy", "same-origin"),
        (
            "content-security-policy",
            "script-src 'self' 'unsafe-inline' https://*.brevo.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        ),
    ];
    let headers = response.headers_mut();
    for (name, value) in HEADERS {
        headers.insert(
            HeaderName::from_static(name),
            HeaderValue::from_static(value),
        );
    }
    response
}

/// Route handlers of Next.js answer GET and HEAD, OPTIONS with the allowed methods, and 405
/// otherwise.
fn get_only(method: &Method) -> Option<Response> {
    if method == Method::GET || method == Method::HEAD {
        return None;
    }
    let status = if method == Method::OPTIONS {
        StatusCode::NO_CONTENT
    } else {
        StatusCode::METHOD_NOT_ALLOWED
    };
    let mut response = status.into_response();
    response
        .headers_mut()
        .insert(ALLOW, HeaderValue::from_static("GET, HEAD, OPTIONS"));
    Some(response)
}

fn reply(
    status: StatusCode,
    body: Body,
    content_type: &'static str,
    cache: &'static str,
) -> Response {
    let mut response = Response::new(body);
    *response.status_mut() = status;
    let headers = response.headers_mut();
    headers.insert(CONTENT_TYPE, HeaderValue::from_static(content_type));
    headers.insert(CACHE_CONTROL, HeaderValue::from_static(cache));
    response
}

fn redirect(status: StatusCode, location: &str) -> Response {
    let mut response = status.into_response();
    match HeaderValue::from_str(location) {
        Ok(value) => {
            response.headers_mut().insert(LOCATION, value);
        }
        Err(_) => *response.status_mut() = StatusCode::BAD_REQUEST,
    }
    response
}

fn with_query(path: &str, query: Option<&str>) -> String {
    match query {
        Some(query) if !query.is_empty() => format!("{path}?{query}"),
        _ => path.to_string(),
    }
}

fn header<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    headers.get(name).and_then(|value| value.to_str().ok())
}

/// Request cookies, as `request.cookies` of Next.js reads them.
struct Cookies(Vec<(String, String)>);

impl Cookies {
    fn parse(headers: &HeaderMap) -> Self {
        let mut cookies = Vec::new();
        for value in headers.get_all("cookie") {
            let Ok(value) = value.to_str() else { continue };
            for pair in value.split(';') {
                let pair = pair.trim_start();
                let Some((name, value)) = pair.split_once('=') else {
                    continue;
                };
                let value = percent_encoding::percent_decode_str(value.trim())
                    .decode_utf8_lossy()
                    .into_owned();
                cookies.push((name.trim_end().to_string(), value));
            }
        }
        Self(cookies)
    }

    fn get(&self, name: &str) -> Option<&str> {
        self.0
            .iter()
            .find(|(key, _)| key == name)
            .map(|(_, value)| value.as_str())
    }

    fn has(&self, name: &str) -> bool {
        self.0.iter().any(|(key, _)| key == name)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn missing_build_files_reload_the_page() {
        let (mime, body) = stale_asset("/_assets/old-abc123.js").unwrap();
        assert!(mime.starts_with("text/javascript"));
        assert!(body.contains("location.reload()"));
        assert_eq!(stale_asset("/_assets/old-abc123.css").unwrap().1, "");
        assert!(stale_asset("/_assets/logo.png").is_none());
        assert!(stale_asset("/old.js").is_none());
    }

    #[test]
    fn short_chinese_codes_go_to_zh_hans() {
        assert_eq!(
            configured_redirect("/zh").map(|r| r.1),
            Some("/zh-Hans".into())
        );
        assert_eq!(
            configured_redirect("/zh-CN/services/free-vps").map(|r| r.1),
            Some("/zh-Hans/services/free-vps".into())
        );
        assert_eq!(configured_redirect("/zh-Hans"), None);
    }

    #[test]
    fn taiwan_hong_kong_macau_codes_go_to_zh_hant() {
        assert_eq!(
            configured_redirect("/zh-TW").map(|r| r.1),
            Some("/zh-Hant".into())
        );
        assert_eq!(
            configured_redirect("/zh-HK/services/free-vps").map(|r| r.1),
            Some("/zh-Hant/services/free-vps".into())
        );
        assert_eq!(configured_redirect("/zh-Hant"), None);
    }

    #[test]
    fn redirects_of_next_config() {
        let check = |path: &str| configured_redirect(path).map(|(s, t)| (s.as_u16(), t));
        assert_eq!(check("/fr/docs"), Some((308, "/docs".into())));
        assert_eq!(
            check("/fr/docs/start/Intro"),
            Some((308, "/docs/start/Intro".into()))
        );
        assert_eq!(check("/roadmap"), Some((308, "/services".into())));
        assert_eq!(check("/ROADMAP"), Some((308, "/services".into())));
        assert_eq!(check("/FR/roadmap"), Some((308, "/FR/services".into())));
        assert_eq!(
            check("/fr/products/x/y"),
            Some((308, "/fr/services".into()))
        );
        assert_eq!(check("/products"), Some((308, "/services".into())));
        assert_eq!(check("/products/a/b"), Some((308, "/services".into())));
        assert_eq!(
            check("/login"),
            Some((307, "https://dash.kmerhosting.com/login/".into()))
        );
        assert_eq!(check("/cart"), Some((308, "/".into())));
        assert_eq!(check("/checkout"), Some((308, "/".into())));
        assert_eq!(
            check("/Services/vps-hosting"),
            Some((308, "/services/lxc-vps-hosting".into()))
        );
        assert_eq!(
            check("/services/shared-hosting"),
            Some((308, "/services/shared-hosting-directadmin".into()))
        );
        assert_eq!(
            check("/services/reseller-hosting"),
            Some((308, "/services/reseller-hosting-directadmin".into()))
        );
        assert_eq!(check("/fr/services/vps-hosting"), None);
        // The translated blog is served by the blog itself.
        assert_eq!(check("/fr/blog"), None);
        assert_eq!(check("/fr/blog/articles/x"), None);
        assert_eq!(check("/productsx"), None);
        assert_eq!(check("/fr"), None);
        assert_eq!(check("/pricing"), None);
    }

    #[test]
    fn short_addresses_in_every_language() {
        assert_eq!(
            short_redirect("/free-vps"),
            Some("/services/free-vps".into())
        );
        assert_eq!(
            short_redirect("/en/free-vps/"),
            Some("/services/free-vps".into())
        );
        for code in locale::SUPPORTED.iter().filter(|code| **code != "en") {
            let target = Some(format!("/{code}/services/free-vps"));
            assert_eq!(short_redirect(&format!("/{code}/free-vps")), target);
            assert_eq!(short_redirect(&format!("/{code}/free-vps/")), target);
        }
        for (alias, code) in [
            ("zh", "zh-Hans"),
            ("zh-CN", "zh-Hans"),
            ("zh-TW", "zh-Hant"),
        ] {
            assert_eq!(
                short_redirect(&format!("/{alias}/free-vps")),
                Some(format!("/{code}/services/free-vps"))
            );
        }
        for path in [
            "/",
            "/free-vpsx",
            "/xx/free-vps",
            "/free-vps/extra",
            "/fr/free-vps/extra",
            "/services/free-vps",
            "//evil.example/free-vps",
        ] {
            assert_eq!(short_redirect(path), None, "{path}");
        }
    }

    #[test]
    fn static_file_pattern() {
        assert!(is_static_file("/favicon.ico"));
        assert!(is_static_file("/brand/Logo.PNG"));
        assert!(!is_static_file("/pricing"));
        assert!(!is_static_file("/a.b/c"));
        assert!(!is_static_file("/file."));
    }

    #[test]
    fn referral_codes() {
        assert_eq!(clean_ref(" abcd1234 ").as_deref(), Some("ABCD1234"));
        assert_eq!(clean_ref("abc"), None);
        assert_eq!(clean_ref("abcd-1234"), None);
        assert_eq!(clean_ref(&"a".repeat(21)), None);
        assert_eq!(
            clean_sub("Cameroon-Telegram").as_deref(),
            Some("cameroon-telegram")
        );
        assert_eq!(clean_sub("_x"), None);
        assert_eq!(clean_sub(&"a".repeat(41)), None);
        assert_eq!(clean_sub("a b"), None);
    }
}

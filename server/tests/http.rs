//! The server against a small fake build of web/: URLs, status codes, headers, cookies and
//! redirects of the Next.js site.

use std::path::Path;
use std::sync::Arc;

use axum::Router;
use axum::body::Body;
use axum::http::{Method, Request, Response, StatusCode};
use http_body_util::BodyExt;
use tower::ServiceExt;
use website::abuse::AbuseReports;
use website::app::{AppState, router};
use website::consent::Consents;
use website::events::Events;
use website::live::{self, LiveCatalog};
use website::migration::MigrationRequests;
use website::platform::{PlatformState, PlatformStatus};
use website::site::Site;

const SLOT: &str = r#"<kh-slot data-slot="language-suggestion"></kh-slot>"#;

fn write(root: &Path, relative: &str, content: &str) {
    let file = root.join(relative);
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, content).unwrap();
}

const SECRET: &str = "secret";

struct Fixture {
    _dir: tempfile::TempDir,
    status: PlatformStatus,
    live: LiveCatalog,
    events: Events,
    app: Router,
}

fn fixture() -> Fixture {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    for locale in ["en", "fr"] {
        let set = format!("_pages-1/{locale}");
        write(
            root,
            &format!("{set}/index.html"),
            &format!("<html lang=\"{locale}\">{SLOT}home</html>"),
        );
        write(
            root,
            &format!("{set}/pricing.html"),
            &format!("<html lang=\"{locale}\">{SLOT}pricing</html>"),
        );
        write(
            root,
            &format!("{set}/services/lxc-vps-hosting.html"),
            &format!("<html lang=\"{locale}\">lxc</html>"),
        );
        write(
            root,
            &format!("{set}/_not-found.html"),
            &format!("<html lang=\"{locale}\">{SLOT}not found</html>"),
        );
        write(
            root,
            &format!("{set}/_error.html"),
            &format!("<html lang=\"{locale}\">error</html>"),
        );
        write(
            root,
            &format!("{set}/_maintenance.html"),
            &format!(
                "<html lang=\"{locale}\">{SLOT}<kh-slot data-slot=\"maintenance-reason\">default reason</kh-slot><kh-slot data-slot=\"maintenance-end\">back soon</kh-slot></html>"
            ),
        );
    }
    write(
        root,
        "_pages-1/_data/catalog-offers.json",
        r#"{"status":"ok","services":[]}"#,
    );
    write(root, "_pages-1/_data/sitemap.xml", "<urlset></urlset>");
    write(root, "_pages-1/_data/llms.txt", "# KmerHosting");
    write(root, "_pages-1/_data/llms-full.txt", "# KmerHosting full");
    write(
        root,
        "_pages-1/_data/language-suggestion.json",
        &serde_json::json!({
            "cookie": "kh_lang_hint",
            "byCountry": {"CM": ["fr"], "BE": ["fr", "nl"]},
            "supported": ["en", "fr"],
            "fragments": {"en": {"start": "<aside>", "end": "</aside>"}, "fr": {"start": "<aside>", "end": "</aside>"}},
            "options": {"fr": "<a href=\"{{href}}\">Français</a>", "en": "<a href=\"{{href}}\">English</a>"}
        })
        .to_string(),
    );
    write(
        root,
        "_pages-1/_data/live-prices.json",
        r#"{"prices":{"lxc:t1g":1.99,"lxc:t512":1},"renderedAt":"2026-12-15T07:00:00.000Z"}"#,
    );
    // Free VPS closed: the pages that change, and a data file.
    let closed = "_pages-1/_status/hosting-open-vps-closed";
    write(
        root,
        &format!("{closed}/en/pricing.html"),
        &format!("<html lang=\"en\">{SLOT}pricing, free vps out of stock</html>"),
    );
    write(
        root,
        &format!("{closed}/_data/llms.txt"),
        "# KmerHosting (free vps closed)",
    );
    std::os::unix::fs::symlink("_pages-1", root.join("_pages")).unwrap();
    write(root, "favicon.ico", "ico");
    write(root, "brand/logo_transparent_white.png", "png");
    write(root, "os-logos/ubuntu.svg", "<svg/>");
    write(root, "stack-logos/nginx.svg", "<svg/>");
    write(root, "_assets/client-abc123.js", "console.log(1)");
    write(
        root,
        ".well-known/security.txt",
        "Contact: mailto:security@example.com",
    );
    write(root, ".env", "SECRET=1");
    write(root, ".vite/manifest.json", "{}");

    let status = PlatformStatus::fixed(PlatformState::default());
    let live = LiveCatalog::fixed(None);
    let events = Events::remote(
        reqwest::Client::new(),
        "http://127.0.0.1:9/".into(),
        "secret".into(),
    );
    let state = Arc::new(AppState {
        site: Site::new(root),
        status: status.clone(),
        live: live.clone(),
        consents: Consents::new(SECRET),
        events: events.clone(),
        abuse: AbuseReports::off(),
        migrations: MigrationRequests::off(),
    });
    Fixture {
        _dir: dir,
        status,
        live,
        events,
        app: router(state),
    }
}

async fn send(app: &Router, request: Request<Body>) -> (Response<Body>, String) {
    let response = app.clone().oneshot(request).await.unwrap();
    let (parts, body) = response.into_parts();
    let bytes = body.collect().await.unwrap().to_bytes();
    (
        Response::from_parts(parts, Body::empty()),
        String::from_utf8_lossy(&bytes).into_owned(),
    )
}

async fn get(app: &Router, uri: &str) -> (Response<Body>, String) {
    send(app, Request::get(uri).body(Body::empty()).unwrap()).await
}

fn header<'a>(response: &'a Response<Body>, name: &str) -> &'a str {
    response
        .headers()
        .get(name)
        .map(|v| v.to_str().unwrap())
        .unwrap_or("")
}

#[tokio::test]
async fn api_routes() {
    let f = fixture();
    let (response, body) = get(&f.app, "/api/health").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(header(&response, "content-type"), "application/json");
    assert_eq!(header(&response, "cache-control"), "no-store");
    assert_eq!(
        body,
        r#"{"status":"ok","service":"kmerhosting-website","monitor_keyword":"kmerhosting-web","version":"2026.08"}"#
    );
    let (response, _) = get(&f.app, "/fr/api/health").await;
    assert_eq!(response.status(), StatusCode::OK);

    // The dashboard and the VPS portal read the maintenance switch from another origin.
    let (response, body) = get(&f.app, "/api/platform-status").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(header(&response, "access-control-allow-origin"), "*");
    assert_eq!(header(&response, "cache-control"), "no-store");
    let payload: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(payload["targets"]["website"]["maintenance"], false);

    let (_, body) = get(&f.app, "/api/v1").await;
    assert_eq!(
        body,
        r#"{"status":"ok","service":"kmerhosting-public-api-v1","message":"The public catalog API is available.","catalog_url":"/api/v1/catalog/offers"}"#
    );
    let (response, body) = get(&f.app, "/api/v1/catalog/offers").await;
    assert_eq!(header(&response, "content-type"), "application/json");
    assert_eq!(header(&response, "cache-control"), "no-store");
    assert_eq!(body, r#"{"status":"ok","services":[]}"#);

    let (response, _) = send(
        &f.app,
        Request::post("/api/health").body(Body::empty()).unwrap(),
    )
    .await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    assert_eq!(header(&response, "allow"), "GET, HEAD, OPTIONS");

    let (response, body) = send(
        &f.app,
        Request::head("/api/health").body(Body::empty()).unwrap(),
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.is_empty());

    let (response, body) = get(&f.app, "/api/nope").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert!(body.contains("not found"));
}

#[tokio::test]
async fn metadata_routes() {
    let f = fixture();
    let (response, body) = get(&f.app, "/robots.txt").await;
    assert_eq!(header(&response, "content-type"), "text/plain");
    assert_eq!(body, include_str!("../src/robots.txt"));
    // A bot named in the file ignores the `*` group: both groups must hold the same rules.
    for rule in [
        "Allow: /\n",
        "Disallow: /api/\n",
        "Disallow: /maintenance\n",
        "Disallow: /*/maintenance\n",
        "Content-Signal: search=yes, ai-input=yes, ai-train=yes\n",
    ] {
        assert_eq!(body.matches(rule).count(), 2, "{rule}");
    }
    assert!(body.contains("Sitemap: https://kmerhosting.com/sitemap.xml\n"));
    let (response, body) = get(&f.app, "/6852945ef6ce8786b8b47d3bfcc71900.txt").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(body, "6852945ef6ce8786b8b47d3bfcc71900");
    let (response, body) = get(&f.app, "/sitemap.xml").await;
    assert_eq!(header(&response, "content-type"), "application/xml");
    assert_eq!(
        header(&response, "cache-control"),
        "public, max-age=0, must-revalidate"
    );
    assert_eq!(body, "<urlset></urlset>");
    let (response, _) = get(&f.app, "/fr/sitemap.xml").await;
    assert_eq!(response.status(), StatusCode::OK);
    let (response, body) = get(&f.app, "/manifest.webmanifest").await;
    assert_eq!(
        header(&response, "content-type"),
        "application/manifest+json"
    );
    assert!(body.starts_with(r#"{"name":"KmerHosting","short_name":"KmerHosting""#));
    for path in ["/llms.txt", "/en/llms.txt", "/llms-full.txt"] {
        let (response, body) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::OK, "{path}");
        assert_eq!(
            header(&response, "content-type"),
            "text/plain; charset=utf-8"
        );
        assert_eq!(
            header(&response, "cache-control"),
            "public, max-age=3600, stale-while-revalidate=86400"
        );
        assert!(body.starts_with("# KmerHosting"));
    }
}

#[tokio::test]
async fn redirects() {
    let f = fixture();
    let cases = [
        ("/fr/", 308, "/fr"),
        ("/en/pricing/?a=1", 308, "/en/pricing?a=1"),
        ("/api/health/", 308, "/api/health"),
        ("/fr/docs/x", 308, "/docs/x"),
        ("/ROADMAP", 308, "/services"),
        ("/FR/roadmap", 308, "/FR/services"),
        ("/report-abuse", 308, "/abuse"),
        ("/fr/report-abuse", 308, "/fr/abuse"),
        ("/roadmap?a=1", 308, "/services?a=1"),
        ("/cart?ref=abcd1234", 308, "/?ref=abcd1234"),
        ("/login", 307, "https://dash.kmerhosting.com/login/"),
        ("/services/vps-hosting", 308, "/services/lxc-vps-hosting"),
        ("/privacy-policy", 307, "/privacy"),
        ("/fr/terms-of-service", 307, "/fr/terms"),
        ("/aup", 307, "/acceptable-use"),
        ("/fr/acceptable-use-policy", 307, "/fr/acceptable-use"),
        ("/maintenance", 307, "/"),
        ("/fr/maintenance", 307, "/fr"),
    ];
    for (path, status, location) in cases {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(response.status().as_u16(), status, "{path}");
        assert_eq!(header(&response, "location"), location, "{path}");
    }
}

#[tokio::test]
async fn short_addresses() {
    let f = fixture();
    let cases = [
        (
            "/free-vps?utm_source=meta&utm_campaign=free_vps&ref=demo1234",
            "/services/free-vps?utm_source=meta&utm_campaign=free_vps&ref=demo1234",
        ),
        ("/free-vps/?a=1&a=2&a=1", "/services/free-vps?a=1&a=2&a=1"),
        (
            "/fr/free-vps/?ref=demo1234",
            "/fr/services/free-vps?ref=demo1234",
        ),
        ("/zh-Hans/free-vps", "/zh-Hans/services/free-vps"),
        ("/zh-HK/free-vps/", "/zh-Hant/services/free-vps"),
        ("/FR/free-vps", "/fr/services/free-vps"),
        (
            "/free-vps?next=https://evil.example",
            "/services/free-vps?next=https://evil.example",
        ),
    ];
    for (path, location) in cases {
        for method in [Method::GET, Method::HEAD] {
            let request = Request::builder()
                .method(method)
                .uri(path)
                .header("accept-language", "de")
                .body(Body::empty())
                .unwrap();
            let (response, _) = send(&f.app, request).await;
            assert_eq!(response.status(), StatusCode::PERMANENT_REDIRECT, "{path}");
            assert_eq!(header(&response, "location"), location, "{path}");
            assert!(set_cookies(&response).is_empty(), "{path}");
        }
    }
    for path in ["/free-vpsx", "/fr/free-vps/extra", "/xx/free-vps"] {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{path}");
    }
}

#[tokio::test]
async fn home_page_language_redirect() {
    let f = fixture();
    let request = |accept: Option<&str>, cookie: Option<&str>| {
        let mut builder = Request::get("/?x=1");
        if let Some(accept) = accept {
            builder = builder.header("accept-language", accept);
        }
        if let Some(cookie) = cookie {
            builder = builder.header("cookie", cookie);
        }
        builder.body(Body::empty()).unwrap()
    };
    let (response, _) = send(&f.app, request(Some("fr-FR,fr;q=0.9"), None)).await;
    assert_eq!(response.status(), StatusCode::TEMPORARY_REDIRECT);
    assert_eq!(header(&response, "location"), "/fr?x=1");

    // Crawlers send no Accept-Language: the English home page stays the canonical address.
    let (response, body) = send(&f.app, request(None, None)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains("lang=\"en\""));

    let (response, _) = send(&f.app, request(Some("en-US,fr"), None)).await;
    assert_eq!(response.status(), StatusCode::OK);

    // A language picked once (kh_locale) is kept, without a redirect.
    let (response, body) = send(&f.app, request(Some("de"), Some("kh_locale=fr"))).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains("lang=\"fr\""));
}

#[tokio::test]
async fn pages_and_locales() {
    let f = fixture();
    let (response, body) = get(&f.app, "/fr/pricing").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        header(&response, "content-type"),
        "text/html; charset=utf-8"
    );
    assert_eq!(
        header(&response, "cache-control"),
        "private, no-cache, no-store, max-age=0, must-revalidate"
    );
    assert!(body.contains("lang=\"fr\"") && body.contains("pricing"));

    let request = Request::get("/pricing")
        .header("cookie", "a=b; kh_locale=fr")
        .body(Body::empty())
        .unwrap();
    let (_, body) = send(&f.app, request).await;
    assert!(body.contains("lang=\"fr\""));

    let request = Request::get("/pricing")
        .header("accept-language", "fr-CA")
        .body(Body::empty())
        .unwrap();
    let (_, body) = send(&f.app, request).await;
    assert!(body.contains("lang=\"fr\""));

    // An upper-case prefix is rewritten too, the language then comes from the browser.
    let (response, body) = get(&f.app, "/FR/pricing").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains("lang=\"en\""));

    let (response, _) = get(&f.app, "/en/services/lxc-vps-hosting").await;
    assert_eq!(response.status(), StatusCode::OK);

    for path in [
        "/en/nope",
        "/services/unknown",
        "/fr/fr/pricing",
        "/Pricing",
        "/_not-found",
        "/_pages/en/index.html",
    ] {
        let (response, body) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{path}");
        assert!(body.contains("not found"), "{path}");
    }
    let (_, body) = get(&f.app, "/fr/nope").await;
    assert!(body.contains("lang=\"fr\""));

    // Next.js answered any method on a page.
    let (response, _) = send(
        &f.app,
        Request::post("/en/pricing").body(Body::empty()).unwrap(),
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn security_headers_everywhere() {
    let f = fixture();
    for path in ["/", "/api/health", "/favicon.ico", "/roadmap", "/en/nope"] {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(
            header(&response, "strict-transport-security"),
            "max-age=31536000; includeSubDomains",
            "{path}"
        );
        assert_eq!(header(&response, "x-content-type-options"), "nosniff");
        assert_eq!(
            header(&response, "referrer-policy"),
            "strict-origin-when-cross-origin"
        );
        assert_eq!(
            header(&response, "permissions-policy"),
            "camera=(), microphone=(), geolocation=()"
        );
        assert_eq!(
            header(&response, "cross-origin-opener-policy"),
            "same-origin"
        );
        assert!(header(&response, "content-security-policy").contains("frame-ancestors 'none'"));
    }
}

#[tokio::test]
async fn static_files() {
    let f = fixture();
    let cases = [
        ("/favicon.ico", "public, max-age=0, must-revalidate"),
        ("/fr/favicon.ico", "public, max-age=0, must-revalidate"),
        (
            "/os-logos/ubuntu.svg",
            "public, max-age=2592000, stale-while-revalidate=86400",
        ),
        (
            "/brand/logo_transparent_white.png",
            "public, max-age=2592000, stale-while-revalidate=86400",
        ),
        (
            "/brand/logo-mark-white.png",
            "public, max-age=2592000, stale-while-revalidate=86400",
        ),
        ("/stack-logos/nginx.svg", "public, max-age=0"),
        (
            "/_assets/client-abc123.js",
            "public, max-age=31536000, immutable",
        ),
        ("/.well-known/security.txt", "public, max-age=0"),
    ];
    for (path, cache) in cases {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::OK, "{path}");
        assert_eq!(header(&response, "cache-control"), cache, "{path}");
    }
    let (response, body) = get(&f.app, "/brand/logo-mark-white.png").await;
    assert_eq!(header(&response, "content-type"), "image/png");
    assert_eq!(body, "png");
    let (response, _) = get(&f.app, "/os-logos/ubuntu.svg").await;
    assert_eq!(header(&response, "content-type"), "image/svg+xml");

    for path in [
        "/.env",
        "/.vite/manifest.json",
        "/os-logos/../.env",
        "/%2e%2e/etc/passwd",
        "/_pages-1/_data/llms.txt",
    ] {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{path}");
    }
}

fn set_cookies(response: &Response<Body>) -> Vec<String> {
    let all = response.headers().get_all("set-cookie");
    all.iter()
        .map(|v| v.to_str().unwrap().to_string())
        .collect()
}

/// The `kh_consent` cookie a visitor holds after choosing `categories` at `at`.
fn chosen_at(categories: &[&str], at: i64) -> String {
    let consents = Consents::new(SECRET);
    let sent = serde_json::from_value(serde_json::json!({ "categories": categories })).unwrap();
    let choice = consents.choose(&sent, false, at);
    format!("kh_consent={}", consents.value(&choice).unwrap())
}

fn now() -> i64 {
    time::OffsetDateTime::now_utc().unix_timestamp()
}

fn chosen(categories: &[&str]) -> String {
    chosen_at(categories, now() - 60)
}

async fn get_with(app: &Router, uri: &str, headers: &[(&str, &str)]) -> (Response<Body>, String) {
    let request = headers
        .iter()
        .fold(Request::get(uri), |request, (name, value)| {
            request.header(*name, *value)
        });
    send(app, request.body(Body::empty()).unwrap()).await
}

#[tokio::test]
async fn referral_cookies() {
    let f = fixture();
    let yes = chosen(&["m"]);
    let allowed = [("cookie", yes.as_str())];
    let uri = "/pricing?ref=abcd1234&sub=Cameroon-Telegram";
    let (response, _) = get_with(&f.app, uri, &allowed).await;
    let cookies = set_cookies(&response);
    assert_eq!(cookies.len(), 2);
    assert!(cookies[0].starts_with("kh_ref=ABCD1234; Path=/; Expires="));
    assert!(cookies[0].ends_with("; Max-Age=5184000; Secure; SameSite=lax"));
    assert!(cookies[1].starts_with("kh_ref_sub=cameroon-telegram; Path=/; Expires="));

    let (response, _) = get_with(&f.app, "/pricing?ref=abcd1234", &allowed).await;
    let gone = "Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT";
    assert_eq!(set_cookies(&response)[1], format!("kh_ref_sub=; {gone}"));

    // Also on a 404 and a redirect of proxy.ts, never on the API (outside the proxy).
    let (response, _) = get_with(&f.app, "/nope?ref=abcd1234", &allowed).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert!(header(&response, "set-cookie").starts_with("kh_ref=ABCD1234"));
    for uri in ["/api/health?ref=abcd1234", "/pricing?ref=no"] {
        let (response, _) = get_with(&f.app, uri, &allowed).await;
        assert_eq!(header(&response, "set-cookie"), "");
    }

    // No choice, a refusal, other categories, an expired choice, Global Privacy Control: nothing.
    let old = chosen_at(&["m"], now() - 181 * 86_400);
    let others = chosen(&["a", "i", "c"]);
    for cookie in ["", "kh_consent=m", &chosen(&[]), &others, &old] {
        let (response, _) = get_with(&f.app, uri, &[("cookie", cookie)]).await;
        assert_eq!(header(&response, "set-cookie"), "", "{cookie}");
    }
    let (response, _) = get_with(&f.app, uri, &[("cookie", &yes), ("sec-gpc", "1")]).await;
    assert_eq!(header(&response, "set-cookie"), "");

    // A code kept before is removed on the next page.
    let kept = [("cookie", "kh_ref=ABCD1234; kh_ref_sub=x")];
    let (response, _) = get_with(&f.app, "/pricing", &kept).await;
    assert_eq!(
        set_cookies(&response),
        [format!("kh_ref=; {gone}"), format!("kh_ref_sub=; {gone}")]
    );
}

fn post(uri: &str, headers: &[(&str, &str)], body: impl Into<Body>) -> Request<Body> {
    let request = headers.iter().fold(
        Request::post(uri)
            .header("user-agent", "Mozilla/5.0 (Windows NT 10.0) Chrome/143.0")
            .header("x-forwarded-for", "192.0.2.1"),
        |request, (name, value)| request.header(*name, *value),
    );
    request.body(body.into()).unwrap()
}

const HERE: (&str, &str) = ("sec-fetch-site", "same-origin");
const DASH: (&str, &str) = ("origin", "https://dash.kmerhosting.com");

fn value(text: &str) -> serde_json::Value {
    serde_json::from_str(text).unwrap()
}

#[tokio::test]
async fn the_choice_is_saved_read_and_changed() {
    let f = fixture();
    let (response, body) = get(&f.app, "/api/consent").await;
    assert_eq!(header(&response, "cache-control"), "no-store");
    assert_eq!(
        value(&body),
        serde_json::json!({
            "decided": false, "categories": [], "expires": null,
            "purposes_version": 1, "notice_version": 1,
        })
    );

    let accept = r#"{"categories":["i","a","p","x"]}"#;
    let (response, body) = send(&f.app, post("/api/consent", &[HERE], accept)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(value(&body)["categories"], serde_json::json!(["a", "i"]));
    let cookie = set_cookies(&response).remove(0);
    assert!(cookie.starts_with("kh_consent=1.1.1.ai."));
    assert!(cookie.ends_with("; Path=/; Max-Age=15552000; HttpOnly; Secure; SameSite=Lax"));
    assert!(!cookie.to_lowercase().contains("domain"));

    let pair = cookie.split(';').next().unwrap();
    let (response, body) = get_with(&f.app, "/api/consent", &[("cookie", pair)]).await;
    assert_eq!(value(&body)["decided"], true);
    assert!(value(&body)["expires"].as_str().unwrap().ends_with('Z'));
    // Reading, or opening a page, never extends it.
    assert_eq!(header(&response, "set-cookie"), "");
    let (response, _) = get_with(&f.app, "/pricing", &[("cookie", pair)]).await;
    assert_eq!(header(&response, "set-cookie"), "");

    // A refusal is saved too, and removes the affiliation cookies.
    let held = format!("{pair}; kh_ref=ABCD1234");
    let refuse = post(
        "/api/consent",
        &[HERE, ("cookie", &held)],
        r#"{"categories":[]}"#,
    );
    let (response, body) = send(&f.app, refuse).await;
    assert_eq!(value(&body)["decided"], true);
    let cookies = set_cookies(&response);
    assert!(cookies[0].starts_with("kh_consent=1.1.1.."));
    assert!(cookies[1].starts_with("kh_ref=; "));
    assert!(f.events.waiting().is_empty());

    // Global Privacy Control wins over "accept all".
    let all = r#"{"categories":["a","i","c","m"]}"#;
    let (_, body) = send(&f.app, post("/api/consent", &[HERE, ("sec-gpc", "1")], all)).await;
    assert_eq!(
        value(&body)["categories"],
        serde_json::json!(["a", "i", "c"])
    );

    for broken in ["", "[]", r#"{"consent":true}"#, r#"{"categories":"a"}"#] {
        let (response, _) = send(&f.app, post("/api/consent", &[HERE], broken)).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{broken}");
        assert_eq!(header(&response, "set-cookie"), "");
    }
}

#[tokio::test]
async fn altered_expired_and_older_choices_are_no_choice() {
    let f = fixture();
    let good = chosen(&["a"]);
    let other_key = {
        let consents = Consents::new("another secret");
        let sent = serde_json::from_str(r#"{"categories":["a"]}"#).unwrap();
        let choice = consents.choose(&sent, false, now());
        format!("kh_consent={}", consents.value(&choice).unwrap())
    };
    for bad in [
        good.replace(".a.", ".aicm."),
        good.replacen("1.1.1.", "1.0.1.", 1),
        good.replacen("1.1.1.", "1.1.0.", 1),
        chosen_at(&["a"], now() - 180 * 86_400),
        other_key,
        "kh_consent=a".into(),
    ] {
        let (_, body) = get_with(&f.app, "/api/consent", &[("cookie", &bad)]).await;
        assert_eq!(value(&body)["decided"], false, "{bad}");
        let events = post("/api/events", &[HERE, ("cookie", &bad)], EVENTS);
        let (response, _) = send(&f.app, events).await;
        assert_eq!(response.status(), StatusCode::NO_CONTENT);
    }
    assert!(f.events.waiting().is_empty());
}

#[tokio::test]
async fn only_our_own_applications_may_ask_from_another_address() {
    let f = fixture();
    let accept = r#"{"categories":["a"]}"#;
    for (_, app) in
        ["dash", "lxc", "forum"].map(|name| (name, format!("https://{name}.kmerhosting.com")))
    {
        let origin = ("origin", app.as_str());
        let site = ("sec-fetch-site", "same-site");
        for request in [
            post("/api/consent", &[origin, site], accept),
            post("/api/events", &[origin, site], "{}"),
        ] {
            let (response, _) = send(&f.app, request).await;
            assert!(response.status().is_success());
            assert_eq!(header(&response, "access-control-allow-origin"), app);
            assert_eq!(
                header(&response, "access-control-allow-credentials"),
                "true"
            );
            assert!(
                response
                    .headers()
                    .get_all("vary")
                    .iter()
                    .any(|v| v == "origin")
            );
        }
        let mut ask = post("/api/consent", &[origin, site], "");
        *ask.method_mut() = Method::OPTIONS;
        let (response, _) = send(&f.app, ask).await;
        assert_eq!(response.status(), StatusCode::NO_CONTENT);
        assert_eq!(
            header(&response, "access-control-allow-headers"),
            "content-type"
        );
    }
    for origin in [
        "https://evil.example",
        "https://customer.kmerhosting.com",
        "https://dash.kmerhosting.com.evil.example",
        "http://dash.kmerhosting.com",
        "https://dash.kmerhosting.com:8443",
        "null",
    ] {
        let site = ("sec-fetch-site", "same-site");
        for uri in ["/api/consent", "/api/events"] {
            let (response, _) = send(&f.app, post(uri, &[("origin", origin), site], accept)).await;
            assert_eq!(response.status(), StatusCode::FORBIDDEN, "{origin}");
            assert_eq!(header(&response, "access-control-allow-origin"), "");
            assert_eq!(header(&response, "set-cookie"), "");
        }
    }
    // A caller that says nothing about itself cannot write either.
    let (response, _) = send(&f.app, post("/api/consent", &[], accept)).await;
    assert_eq!(response.status(), StatusCode::FORBIDDEN);
}

const EVENTS: &str = r#"{"schema_version":2,"consent":true,"events":[
 {"event":"page_view","surface":"website","route_key":"pricing","locale":"fr","session":"0123456789abcdef01234567","consent":"true","categories":["a","i"]},
 {"event":"interaction_summary","surface":"website","route_key":"pricing","locale":"fr","zone":"scroll","bucket":"50","layout":"v1"}]}"#;

#[tokio::test]
async fn events_need_the_signed_choice() {
    let f = fixture();
    let kept = || {
        let rows = f.events.waiting();
        rows.iter().map(|row| row.event.clone()).collect::<Vec<_>>()
    };
    let refused = chosen(&[]);
    let chat = chosen(&["c", "m"]);
    // The body claims a consent: it changes nothing.
    for cookie in ["", "kh_consent=true", &refused, &chat] {
        let request = post("/api/events", &[HERE, ("cookie", cookie)], EVENTS);
        let (response, body) = send(&f.app, request).await;
        assert_eq!(response.status(), StatusCode::NO_CONTENT);
        assert_eq!(body, "");
        assert!(kept().is_empty(), "{cookie}");
    }
    let audience = chosen(&["a"]);
    send(
        &f.app,
        post("/api/events", &[HERE, ("cookie", &audience)], EVENTS),
    )
    .await;
    assert_eq!(kept(), ["page_view"]);

    // Withdrawn while a page still had events waiting: its last batch leaves with the new cookie.
    let withdraw = post(
        "/api/consent",
        &[HERE, ("cookie", &audience)],
        r#"{"categories":["i"]}"#,
    );
    let (response, _) = send(&f.app, withdraw).await;
    let cookie = set_cookies(&response).remove(0);
    let cookie = cookie.split(';').next().unwrap();
    send(
        &f.app,
        post("/api/events", &[HERE, ("cookie", cookie)], EVENTS),
    )
    .await;
    assert_eq!(kept(), ["page_view", "interaction_summary"]);

    // The dashboard cannot speak for the website.
    send(
        &f.app,
        post("/api/events", &[DASH, ("cookie", &audience)], EVENTS),
    )
    .await;
    let own = EVENTS.replace("\"website\"", "\"dashboard\"");
    let everything = chosen(&["a", "i"]);
    send(
        &f.app,
        post("/api/events", &[DASH, ("cookie", &everything)], own),
    )
    .await;
    assert_eq!(kept().len(), 3);

    let large = format!(
        "{{\"schema_version\":2,\"events\":[],\"x\":\"{}\"}}",
        "x".repeat(8192)
    );
    let (response, _) = send(
        &f.app,
        post("/api/events", &[HERE, ("cookie", &audience)], large),
    )
    .await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    let (response, _) = get(&f.app, "/api/events").await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
}

#[tokio::test]
async fn without_the_secret_nothing_can_be_accepted() {
    let app = abuse_app(201, "{}").await;
    let (response, _) = get(&app, "/api/consent").await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    let accept = r#"{"categories":["a"]}"#;
    let (response, _) = send(&app, post("/api/consent", &[HERE], accept)).await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(header(&response, "set-cookie"), "");
}

#[tokio::test]
async fn the_old_statistics_address_keeps_nothing() {
    let f = fixture();
    let click = r#"{"kind":"visit","page":"/","referrer":"https://www.google.com/"}"#;
    let all = chosen(&["a", "i", "c", "m"]);
    for headers in [vec![HERE, ("cookie", all.as_str())], vec![DASH], vec![]] {
        let (response, _) = send(&f.app, post("/api/clicks", &headers, click)).await;
        assert_eq!(response.status(), StatusCode::NO_CONTENT);
    }
    assert!(f.events.waiting().is_empty());
}

#[tokio::test]
async fn language_suggestion() {
    let f = fixture();
    let request = |path: &str, cookie: Option<&str>| {
        let mut builder = Request::get(path).header("cf-ipcountry", "cm");
        if let Some(cookie) = cookie {
            builder = builder.header("cookie", cookie);
        }
        builder.body(Body::empty()).unwrap()
    };
    let (_, body) = send(&f.app, request("/en/pricing", None)).await;
    assert!(body.contains(r#"<kh-slot data-slot="language-suggestion"><aside><a href="/fr/pricing">Français</a></aside></kh-slot>"#));
    let (_, body) = send(&f.app, request("/", None)).await;
    assert!(body.contains(r#"<a href="/fr/">"#));
    // Already in a language of the country, or a language picked or the card closed: nothing.
    let (_, body) = send(&f.app, request("/fr/pricing", None)).await;
    assert!(body.contains(SLOT));
    let (_, body) = send(&f.app, request("/en/pricing", Some("kh_lang_hint=1"))).await;
    assert!(body.contains(SLOT));
    let (_, body) = send(&f.app, request("/en/pricing", Some("kh_locale=en"))).await;
    assert!(body.contains(SLOT));
}

#[tokio::test]
async fn maintenance_mode() {
    let f = fixture();
    f.status.set(PlatformState {
        maintenance: true,
        reason: Some("Disk <upgrade>".into()),
        expected_end: Some("2999-01-01T10:00:00Z".into()),
    });
    let (response, body) = get(&f.app, "/fr/pricing?ref=abcd1234").await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(header(&response, "cache-control"), "no-store");
    assert_eq!(
        header(&response, "content-type"),
        "text/html; charset=utf-8"
    );
    assert!(header(&response, "retry-after").parse::<i64>().unwrap() > 60);
    assert_eq!(header(&response, "set-cookie"), "");
    assert!(body.contains("lang=\"fr\""));
    assert!(
        body.contains(r#"<kh-slot data-slot="maintenance-reason">Disk &lt;upgrade&gt;</kh-slot>"#)
    );
    assert!(body.contains(r#"<kh-slot data-slot="maintenance-end" data-expected-end="2999-01-01T10:00:00Z">back soon</kh-slot>"#));

    // Files keep loading, the API and the health check stay up.
    for path in [
        "/favicon.ico",
        "/brand/logo-mark-white.png",
        "/api/health",
        "/robots.txt",
        "/llms.txt",
    ] {
        let (response, _) = get(&f.app, path).await;
        assert_eq!(response.status(), StatusCode::OK, "{path}");
    }
    // The maintenance address shows the screen as a page.
    let (response, body) = get(&f.app, "/maintenance").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains("maintenance-reason"));

    f.status.set(PlatformState {
        maintenance: true,
        reason: None,
        expected_end: None,
    });
    let (response, body) = get(&f.app, "/").await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(header(&response, "retry-after"), "600");
    assert!(body.contains(r#"<kh-slot data-slot="maintenance-reason">default reason</kh-slot>"#));
    assert!(body.contains(r#"<kh-slot data-slot="maintenance-end">back soon</kh-slot>"#));

    f.status.set(PlatformState {
        maintenance: true,
        reason: None,
        expected_end: Some("2000-01-01T00:00:00Z".into()),
    });
    let (response, body) = get(&f.app, "/").await;
    assert_eq!(header(&response, "retry-after"), "60");
    assert!(body.contains(r#"<kh-slot data-slot="maintenance-end">back soon</kh-slot>"#));
}

#[tokio::test]
async fn maintenance_without_a_build_sends_the_plain_page() {
    let dir = tempfile::tempdir().unwrap();
    let state = Arc::new(AppState {
        site: Site::new(dir.path()),
        status: PlatformStatus::fixed(PlatformState {
            maintenance: true,
            reason: None,
            expected_end: None,
        }),
        live: LiveCatalog::fixed(None),
        consents: Consents::off(),
        events: Events::off(),
        abuse: AbuseReports::off(),
        migrations: MigrationRequests::off(),
    });
    let app = router(state);
    let (response, body) = get(&app, "/pricing").await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert!(body.contains("We are doing maintenance"));
}

#[tokio::test]
async fn compression() {
    let f = fixture();
    let request = Request::get("/api/v1")
        .header("accept-encoding", "gzip")
        .body(Body::empty())
        .unwrap();
    let (response, _) = send(&f.app, request).await;
    assert_eq!(header(&response, "content-encoding"), "gzip");
}

fn live_payload(vps_open: bool, t1g: f64) -> serde_json::Value {
    serde_json::json!({
        "currency": "USD",
        "sharedHosting": [{"code": "free-da", "open": true}],
        "lxc": [{"code": "free", "open": vps_open}, {"code": "t512", "price": 1.0}, {"code": "t1g", "price": t1g}]
    })
}

#[tokio::test]
async fn pages_follow_the_live_availability() {
    let f = fixture();
    // Nothing read yet: the base set.
    let (_, body) = get(&f.app, "/pricing").await;
    assert!(body.contains(">pricing</html>"));

    f.live.set(live::parse(&live_payload(false, 1.99)));
    let (response, body) = get(&f.app, "/pricing").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains("free vps out of stock"), "{body}");
    // A page the set does not change, and another language, come from the base set.
    let (_, body) = get(&f.app, "/fr/pricing").await;
    assert!(body.contains(">pricing</html>"));
    let (_, body) = get(&f.app, "/").await;
    assert!(body.contains("home"));
    let (_, body) = get(&f.app, "/llms.txt").await;
    assert_eq!(body, "# KmerHosting (free vps closed)");
    let (_, body) = get(&f.app, "/sitemap.xml").await;
    assert_eq!(body, "<urlset></urlset>");

    // Open again.
    f.live.set(live::parse(&live_payload(true, 1.99)));
    let (_, body) = get(&f.app, "/pricing").await;
    assert!(body.contains(">pricing</html>"));
    let (_, body) = get(&f.app, "/llms.txt").await;
    assert_eq!(body, "# KmerHosting");

    // A set the build did not write falls back to the base set.
    f.live.set(live::parse(&serde_json::json!({"currency": "USD", "sharedHosting": [{"code": "free-da", "open": false}]})));
    let (response, body) = get(&f.app, "/pricing").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert!(body.contains(">pricing</html>"));
}

#[tokio::test]
async fn live_catalog_endpoint() {
    let f = fixture();
    let (response, body) = get(&f.app, "/api/live-catalog").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(header(&response, "content-type"), "application/json");
    assert_eq!(
        header(&response, "cache-control"),
        "public, max-age=60, stale-while-revalidate=600"
    );
    let json: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(
        json,
        serde_json::json!({"status": "unavailable", "currency": "USD", "prices": {}})
    );

    f.live.set(live::parse(&live_payload(false, 1.99)));
    let (_, body) = get(&f.app, "/api/live-catalog").await;
    let json: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(json["status"], "ok");
    assert_eq!(
        json["prices"],
        serde_json::json!({"lxc:t1g": 1.99, "lxc:t512": 1.0})
    );
    assert_eq!(json["freeHostingOpen"], true);
    assert_eq!(json["freeVpsOpen"], false);
    assert_eq!(json["pages"], "hosting-open-vps-closed");
    assert_eq!(json["pagesCurrent"], true);

    // A price moved since the build.
    f.live.set(live::parse(&live_payload(true, 2.49)));
    let (_, body) = get(&f.app, "/api/live-catalog").await;
    let json: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(json["prices"]["lxc:t1g"], 2.49);
    assert_eq!(json["pagesCurrent"], false);

    // Also under a language prefix (next.config.mjs rewrites it), and GET only.
    let (response, _) = get(&f.app, "/fr/api/live-catalog").await;
    assert_eq!(response.status(), StatusCode::OK);
    let (response, _) = send(
        &f.app,
        Request::post("/api/live-catalog")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
}

const REPORT: &str = r#"{"category":"phishing","targets":["https://bad.example/login"],"description":"","reporterName":"","reporterEmail":"reporter@example.com","accurate":true,"locale":"fr","website":"","extra":"dropped"}"#;

fn report(body: impl Into<Body>) -> Request<Body> {
    Request::builder()
        .method(Method::POST)
        .uri("/api/abuse-reports")
        .header("content-type", "application/json")
        .header("sec-fetch-site", "same-origin")
        .header("x-kh-client-ip", "192.0.2.66")
        .header("x-forwarded-for", "192.0.2.1, 172.70.1.2")
        .header("cf-connecting-ip", "198.51.100.7")
        .body(body.into())
        .unwrap()
}

/// The website in front of a stand-in for the function, which answers `status` and `body` when it
/// receives what the contract says and 500 otherwise.
async fn abuse_app(status: u16, body: &'static str) -> Router {
    let function = Router::new().route(
        "/functions/v1/site-clicks-ingest/abuse-report",
        axum::routing::post(
            move |headers: axum::http::HeaderMap, sent: axum::Json<serde_json::Value>| async move {
                let mut expected: serde_json::Value = serde_json::from_str(REPORT).unwrap();
                expected.as_object_mut().unwrap().remove("extra");
                let good = headers["authorization"] == "Bearer secret"
                    && headers["x-kh-client-ip"] == "198.51.100.7"
                    && headers.get_all("x-kh-client-ip").iter().count() == 1
                    && sent.0 == expected;
                let status = if good { status } else { 500 };
                (StatusCode::from_u16(status).unwrap(), body)
            },
        ),
    );
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!(
        "http://{}/functions/v1/site-clicks-ingest",
        listener.local_addr().unwrap()
    );
    tokio::spawn(async move { axum::serve(listener, function).await.unwrap() });
    let dir = tempfile::tempdir().unwrap();
    router(Arc::new(AppState {
        site: Site::new(dir.path()),
        status: PlatformStatus::fixed(PlatformState::default()),
        live: LiveCatalog::fixed(None),
        consents: Consents::off(),
        events: Events::off(),
        abuse: AbuseReports::remote(reqwest::Client::new(), &url, "secret".into()),
        migrations: MigrationRequests::remote(reqwest::Client::new(), &url, "secret".into()),
    }))
}

#[tokio::test]
async fn abuse_reports_are_handed_on_with_the_real_address() {
    let field = r#"{"error":{"code":"invalid","field":"targets","message":"No"}}"#;
    for (status, body, answer, expected) in [
        (
            201,
            r#"{"reference":"AB-7K2M9Q","id":5}"#,
            201,
            r#"{"reference":"AB-7K2M9Q"}"#,
        ),
        (422, field, 422, field),
        (
            429,
            r#"{"error":{"code":"rate_limited"}}"#,
            429,
            r#"{"error":{"code":"rate_limited"}}"#,
        ),
        (201, "{}", 502, r#"{"error":{"code":"unavailable"}}"#),
        (401, "no", 502, r#"{"error":{"code":"unavailable"}}"#),
    ] {
        let app = abuse_app(status, body).await;
        let (response, text) = send(&app, report(REPORT)).await;
        assert_eq!(response.status().as_u16(), answer, "{status} {text}");
        assert_eq!(header(&response, "cache-control"), "no-store");
        let value = |text: &str| serde_json::from_str::<serde_json::Value>(text).unwrap();
        assert_eq!(value(&text), value(expected));
    }
}

#[tokio::test]
async fn abuse_reports_refused_before_the_function() {
    let app = abuse_app(201, r#"{"reference":"AB-7K2M9Q"}"#).await;
    let (response, _) = get(&app, "/api/abuse-reports").await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    let (response, _) = send(&app, report("[]")).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let (response, _) = send(&app, report("x".repeat(32 * 1024 + 1))).await;
    assert_eq!(response.status(), StatusCode::PAYLOAD_TOO_LARGE);
    let mut other_site = report(REPORT);
    other_site
        .headers_mut()
        .insert("sec-fetch-site", "cross-site".parse().unwrap());
    let (response, _) = send(&app, other_site).await;
    assert_eq!(response.status(), StatusCode::FORBIDDEN);
    // Without the secret the page must not say that the report arrived.
    let f = fixture();
    let (response, _) = send(&f.app, report(REPORT)).await;
    assert_eq!(response.status(), StatusCode::BAD_GATEWAY);
}

const KEY: &str = "4f8a2b6c-1d3e-4a5b-8c7d-9e0f1a2b3c4d";

fn migration(extra: &str) -> String {
    format!(
        r#"{{"idempotencyKey":"{KEY}","panel":"cpanel","siteType":"php","siteCount":"1","size":"1-5","hasDatabases":true,"hasMailboxes":false,"name":"","email":"a@example.com","message":"","locale":"fr","website":""{extra}}}"#
    )
}

/// The website in front of a stand-in for the migration routes of the function.
async fn migration_app(status: u16, body: &'static str) -> Router {
    let answer = move |headers: axum::http::HeaderMap, sent: axum::Json<serde_json::Value>| async move {
        let status_route = sent.0.get("reference").is_some();
        let good = headers["authorization"] == "Bearer secret"
            && if status_route {
                sent.0 == serde_json::json!({ "reference": "MIG-7K2M9Q", "key": KEY })
            } else {
                headers["x-kh-client-ip"] == "192.0.2.1" && sent.0 == value(&migration(""))
            };
        let status = if good { status } else { 500 };
        (StatusCode::from_u16(status).unwrap(), body)
    };
    let function = Router::new()
        .route("/migration-request", axum::routing::post(answer))
        .route("/migration-request/status", axum::routing::post(answer));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, function).await.unwrap() });
    let dir = tempfile::tempdir().unwrap();
    router(Arc::new(AppState {
        site: Site::new(dir.path()),
        status: PlatformStatus::fixed(PlatformState::default()),
        live: LiveCatalog::fixed(None),
        consents: Consents::off(),
        events: Events::off(),
        abuse: AbuseReports::off(),
        migrations: MigrationRequests::remote(reqwest::Client::new(), &url, "secret".into()),
    }))
}

#[tokio::test]
async fn migration_requests_are_handed_on() {
    let unavailable = r#"{"error":{"code":"unavailable"}}"#;
    for (status, body, answer, expected) in [
        (
            201,
            r#"{"reference":"MIG-7K2M9Q","id":5}"#,
            201,
            r#"{"reference":"MIG-7K2M9Q"}"#,
        ),
        (
            422,
            r#"{"error":{"code":"secret_suspected","field":"message","message":"No"}}"#,
            422,
            r#"{"error":{"code":"secret_suspected","field":"message"}}"#,
        ),
        (429, "{}", 429, r#"{"error":{"code":"rate_limited"}}"#),
        (201, r#"{"reference":"<b>"}"#, 502, unavailable),
        (500, "{}", 502, unavailable),
    ] {
        let app = migration_app(status, body).await;
        // No privacy choice is needed to ask for a migration; unknown fields stay here.
        let sent = migration(r#","password":"x""#);
        let request = post("/api/migration-requests", &[HERE], sent);
        let (response, text) = send(&app, request).await;
        assert_eq!(response.status().as_u16(), answer, "{status} {text}");
        assert_eq!(header(&response, "cache-control"), "no-store");
        assert_eq!(value(&text), value(expected));
    }
}

#[tokio::test]
async fn migration_requests_refused_before_the_function() {
    let app = migration_app(201, r#"{"reference":"MIG-7K2M9Q"}"#).await;
    let uri = "/api/migration-requests";
    for (request, status) in [
        (
            post(uri, &[("sec-fetch-site", "cross-site")], migration("")),
            403,
        ),
        (post(uri, &[HERE], "[]"), 400),
        (
            post(uri, &[HERE], migration("").replace(KEY, "not-a-key")),
            400,
        ),
        (post(uri, &[HERE], "x".repeat(16 * 1024 + 1)), 413),
        (Request::get(uri).body(Body::empty()).unwrap(), 405),
    ] {
        let (response, _) = send(&app, request).await;
        assert_eq!(response.status().as_u16(), status);
    }
    // Without the secret the page must not say that the request arrived.
    let f = fixture();
    let (response, _) = send(&f.app, post(uri, &[HERE], migration(""))).await;
    assert_eq!(response.status(), StatusCode::BAD_GATEWAY);
}

#[tokio::test]
async fn the_visitor_follows_a_migration_request() {
    let found = r#"{"reference":"MIG-7K2M9Q","state":"received","updated":"2027-01-02T10:00:00Z","email":"a@example.com"}"#;
    let app = migration_app(200, found).await;
    let uri = format!("/api/migration-requests/MIG-7K2M9Q?key={KEY}");
    let (response, text) = get(&app, &uri).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(header(&response, "cache-control"), "no-store");
    assert_eq!(
        value(&text),
        serde_json::json!({ "reference": "MIG-7K2M9Q", "state": "received", "updated": "2027-01-02T10:00:00Z" })
    );
    for uri in [
        "/api/migration-requests/MIG-7K2M9Q".to_string(),
        "/api/migration-requests/MIG-7K2M9Q?key=1".into(),
        format!("/api/migration-requests/mig-7k2m9q?key={KEY}"),
        format!("/api/migration-requests/MIG-7K2M9Q9?key={KEY}"),
    ] {
        let (response, _) = get(&app, &uri).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{uri}");
    }
    let app = migration_app(404, "{}").await;
    let (response, text) = get(&app, &uri).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(value(&text), value(r#"{"error":{"code":"not_found"}}"#));
}

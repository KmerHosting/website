//! Website clicks: `POST /api/clicks` receives the first page of a visit and every link click
//! (web/src/behaviors/clicks.ts), adds the IP address and the country given by Cloudflare, and
//! sends them to the site-clicks-ingest function, one batch a minute at most. The Admin Console
//! shows them. No cookie; nothing is kept on this server.

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use time::format_description::well_known::Rfc3339;

use crate::locale;

/// `CLICKS_INGEST_URL` when `CLICKS_INGEST_SECRET` is set without it.
pub const DEFAULT_INGEST_URL: &str =
    "https://igihzeyfgwhnuiflamvn.supabase.co/functions/v1/site-clicks-ingest";

/// How often the waiting clicks are sent.
pub const FLUSH: Duration = Duration::from_secs(60);
const TIMEOUT: Duration = Duration::from_secs(10);
/// Largest body accepted from a page.
pub const MAX_BODY: usize = 4096;
/// Clicks sent in one batch, and kept while the function cannot be reached.
const BATCH: usize = 1000;
const MAX_WAITING: usize = 5000;
/// Clicks accepted from one IP address between two batches.
const MAX_PER_IP: u32 = 60;

/// What the page sends.
#[derive(Debug, Default, Deserialize)]
#[serde(default)]
pub struct Sent {
    /// `visit` or `click`
    pub kind: String,
    pub page: String,
    pub target: String,
    pub label: String,
    /// address the visitor came from (document.referrer), kept for the whole visit
    pub referrer: String,
    /// utm_source of the first page, then the four other UTM parameters
    pub utm: String,
    pub medium: String,
    pub campaign: String,
    pub term: String,
    pub content: String,
    /// random number of the visit, forgotten when the tab is closed
    pub visit: String,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Click {
    pub at: String,
    pub kind: String,
    pub page: String,
    pub target: String,
    pub label: String,
    pub source: String,
    pub site: &'static str,
    pub medium: String,
    pub campaign: String,
    pub term: String,
    pub content: String,
    pub visit: String,
    pub ip: String,
    pub country: String,
    pub device: &'static str,
}

#[derive(Default)]
struct Waiting {
    clicks: Vec<Click>,
    per_ip: HashMap<String, u32>,
}

/// Cheap to clone. Off (it accepts and forgets) without a secret.
#[derive(Clone)]
pub struct Clicks {
    target: Option<(reqwest::Client, String, String)>,
    waiting: Arc<Mutex<Waiting>>,
}

impl Clicks {
    pub fn remote(client: reqwest::Client, url: String, secret: String) -> Self {
        Self {
            target: Some((client, url, secret)),
            waiting: Arc::default(),
        }
    }

    pub fn off() -> Self {
        Self {
            target: None,
            waiting: Arc::default(),
        }
    }

    /// Keeps one click until the next batch. Robots, unusable data and floods are ignored.
    pub fn record(&self, sent: Sent, origin: &str, ip: &str, country: &str, user_agent: &str) {
        if self.target.is_none() || is_robot(user_agent) {
            return;
        }
        let Some(click) = click(
            sent,
            origin,
            ip,
            country,
            user_agent,
            OffsetDateTime::now_utc(),
        ) else {
            return;
        };
        let mut waiting = self.lock();
        if waiting.clicks.len() >= MAX_WAITING {
            return;
        }
        let count = waiting.per_ip.entry(click.ip.clone()).or_default();
        if *count >= MAX_PER_IP {
            return;
        }
        *count += 1;
        waiting.clicks.push(click);
    }

    /// Clicks not sent yet.
    pub fn waiting(&self) -> Vec<Click> {
        self.lock().clicks.clone()
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Waiting> {
        self.waiting.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Sends the waiting clicks; they are kept for the next time when the function cannot store them.
    pub async fn flush(&self) {
        let Some((client, url, secret)) = &self.target else {
            return;
        };
        let batch = {
            let mut waiting = self.lock();
            waiting.per_ip.clear();
            let size = waiting.clicks.len().min(BATCH);
            waiting.clicks.drain(..size).collect::<Vec<_>>()
        };
        if batch.is_empty() {
            return;
        }
        let answer = client
            .post(url)
            .bearer_auth(secret)
            .timeout(TIMEOUT)
            .json(&serde_json::json!({ "rows": &batch }))
            .send()
            .await
            .and_then(|response| response.error_for_status());
        if let Err(error) = answer {
            tracing::warn!(%error, clicks = batch.len(), "website clicks not sent, trying again later");
            let mut waiting = self.lock();
            let newer = std::mem::replace(&mut waiting.clicks, batch);
            waiting.clicks.extend(newer);
            waiting.clicks.truncate(MAX_WAITING);
        }
    }

    /// Sends every [`FLUSH`], for as long as the server runs.
    pub fn spawn_flush(&self) {
        if self.target.is_none() {
            return;
        }
        let clicks = self.clone();
        tokio::spawn(async move {
            let mut ticks = tokio::time::interval(FLUSH);
            ticks.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                ticks.tick().await;
                clicks.flush().await;
            }
        });
    }
}

fn click(
    sent: Sent,
    origin: &str,
    ip: &str,
    country: &str,
    user_agent: &str,
    now: OffsetDateTime,
) -> Option<Click> {
    if sent.kind != "visit" && sent.kind != "click" {
        return None;
    }
    let page = own_path(&sent.page)?;
    let site = site(origin, &page);
    let page = if matches!(site, "dashboard" | "portal") {
        // Their pages belong to one customer: only how they were reached is kept.
        if sent.kind != "visit" {
            return None;
        }
        without_ids(&page)
    } else {
        page
    };
    let target = if sent.kind == "visit" {
        String::new()
    } else {
        let target = own_path(&sent.target).unwrap_or_else(|| short(&sent.target, 300));
        if target.is_empty() {
            return None;
        }
        target
    };
    let country = country.trim().to_ascii_uppercase();
    Some(Click {
        at: now.format(&Rfc3339).ok()?,
        source: source(&sent.referrer, &sent.utm),
        site,
        medium: short(&sent.medium, 60).to_lowercase(),
        campaign: short(&sent.campaign, 100),
        term: short(&sent.term, 100),
        content: short(&sent.content, 100),
        kind: sent.kind,
        page,
        target,
        label: short(&sent.label, 80),
        visit: short(&sent.visit, 40),
        ip: short(ip, 64),
        country: if country.len() == 2 && country.bytes().all(|b| b.is_ascii_uppercase()) {
            country
        } else {
            String::new()
        },
        device: device(user_agent),
    })
}

/// The two other addresses that send their visits here (web/src/lib/visits.ts of dash and lxc-hosting).
pub const OTHER_SITES: [(&str, &str); 2] = [
    ("https://dash.kmerhosting.com", "dashboard"),
    ("https://lxc.kmerhosting.com", "portal"),
];

/// The part of KmerHosting a page belongs to.
fn site(origin: &str, page: &str) -> &'static str {
    let under = |root: &str| page == root || page.starts_with(&format!("{root}/"));
    if let Some((_, name)) = OTHER_SITES.iter().find(|(address, _)| *address == origin) {
        name
    } else if under("/blog") {
        "blog"
    } else if under("/docs") {
        "docs"
    } else {
        "website"
    }
}

/// `/services/8f1c…/dns` becomes `/services/:id/dns`.
fn without_ids(path: &str) -> String {
    path.split('/')
        .map(|part| {
            if part.len() >= 6 && part.bytes().any(|b| b.is_ascii_digit()) || part.len() > 40 {
                ":id"
            } else {
                part
            }
        })
        .collect::<Vec<_>>()
        .join("/")
}

/// A path of this site without its language, so that `/fr/pricing` and `/pricing` count together.
fn own_path(path: &str) -> Option<String> {
    let path = path.split(['?', '#']).next().unwrap_or_default();
    if !path.starts_with('/') || path.starts_with("//") {
        return None;
    }
    let path = locale::strip_prefix(path).unwrap_or(path);
    let path = if path.len() > 1 {
        path.trim_end_matches('/')
    } else {
        path
    };
    Some(short(if path.is_empty() { "/" } else { path }, 200))
}

fn short(value: &str, max: usize) -> String {
    let words = value.split(|c: char| c.is_whitespace() || c.is_control());
    let joined = words
        .filter(|w| !w.is_empty())
        .collect::<Vec<_>>()
        .join(" ");
    joined.chars().take(max).collect()
}

/// Names of the places visitors come from. A name ending with a dot matches every country domain
/// (`google.` for google.cm, google.com).
const SOURCES: [(&str, &str); 90] = [
    ("gemini.google.com", "Gemini"),
    ("notebooklm.google.com", "NotebookLM"),
    ("aistudio.google.com", "Google AI Studio"),
    ("mail.google.com", "Gmail"),
    ("com.google.android.gm", "Gmail"),
    ("google.", "Google"),
    ("com.google.android.googlequicksearchbox", "Google"),
    ("copilot.microsoft.com", "Copilot"),
    ("copilot.com", "Copilot"),
    ("bing.com", "Bing"),
    ("duckduckgo.com", "DuckDuckGo"),
    ("mail.yahoo.", "Yahoo Mail"),
    ("yahoo.", "Yahoo"),
    ("mail.yandex.", "Yandex Mail"),
    ("yandex.", "Yandex"),
    ("ya.ru", "Yandex"),
    ("baidu.com", "Baidu"),
    ("ecosia.org", "Ecosia"),
    ("search.brave.com", "Brave Search"),
    ("qwant.com", "Qwant"),
    ("startpage.com", "Startpage"),
    ("naver.com", "Naver"),
    ("seznam.cz", "Seznam"),
    ("sogou.com", "Sogou"),
    ("so.com", "360 Search"),
    ("kagi.com", "Kagi"),
    ("petalsearch.com", "Petal Search"),
    ("swisscows.com", "Swisscows"),
    ("mojeek.com", "Mojeek"),
    ("search.aol.com", "AOL"),
    ("chatgpt.com", "ChatGPT"),
    ("openai.com", "ChatGPT"),
    ("openai", "ChatGPT"),
    ("claude.ai", "Claude"),
    ("perplexity.ai", "Perplexity"),
    ("deepseek.com", "DeepSeek"),
    ("meta.ai", "Meta AI"),
    ("grok.com", "Grok"),
    ("x.ai", "Grok"),
    ("mistral.ai", "Mistral"),
    ("poe.com", "Poe"),
    ("you.com", "You.com"),
    ("kimi.com", "Kimi"),
    ("moonshot.cn", "Kimi"),
    ("qwen.ai", "Qwen"),
    ("doubao.com", "Doubao"),
    ("phind.com", "Phind"),
    ("genspark.ai", "Genspark"),
    ("manus.im", "Manus"),
    ("z.ai", "Z.ai"),
    ("huggingface.co", "Hugging Face"),
    ("facebook.com", "Facebook"),
    ("com.facebook.katana", "Facebook"),
    ("fb.com", "Facebook"),
    ("fb", "Facebook"),
    ("messenger.com", "Messenger"),
    ("instagram.com", "Instagram"),
    ("ig", "Instagram"),
    ("threads.net", "Threads"),
    ("threads.com", "Threads"),
    ("whatsapp.com", "WhatsApp"),
    ("wa.me", "WhatsApp"),
    ("com.whatsapp", "WhatsApp"),
    ("linkedin.com", "LinkedIn"),
    ("lnkd.in", "LinkedIn"),
    ("twitter.com", "X"),
    ("twitter", "X"),
    ("x.com", "X"),
    ("t.co", "X"),
    ("youtube.com", "YouTube"),
    ("youtu.be", "YouTube"),
    ("reddit.com", "Reddit"),
    ("tiktok.com", "TikTok"),
    ("telegram.org", "Telegram"),
    ("t.me", "Telegram"),
    ("org.telegram.messenger", "Telegram"),
    ("org.telegram.plus", "Telegram"),
    ("discord.com", "Discord"),
    ("pinterest.", "Pinterest"),
    ("snapchat.com", "Snapchat"),
    ("quora.com", "Quora"),
    ("vk.com", "VK"),
    ("bsky.app", "Bluesky"),
    ("news.ycombinator.com", "Hacker News"),
    ("outlook.live.com", "Outlook"),
    ("outlook.office.com", "Outlook"),
    ("mail.proton.me", "Proton Mail"),
    ("serlist.com", "Serlist"),
    ("serlist.tech", "Serlist"),
    ("github.com", "GitHub"),
];

/// Where the visit comes from: the utm_source when the link has one, or the referring site.
pub fn source(referrer: &str, utm: &str) -> String {
    let utm = short(utm, 60);
    if !utm.is_empty() {
        let lower = utm.to_lowercase();
        return known(&lower)
            .or_else(|| {
                SOURCES
                    .iter()
                    .map(|(_, name)| *name)
                    .find(|name| name.eq_ignore_ascii_case(&lower))
            })
            .map_or(utm, str::to_string);
    }
    let rest = referrer.split_once("://").map_or("", |(_, rest)| rest);
    let host = rest
        .split(['/', '?', '#', ':'])
        .next()
        .unwrap_or_default()
        .to_lowercase();
    let host = host.strip_prefix("www.").unwrap_or(&host);
    if host.is_empty() {
        return "Direct".into();
    }
    if host == "kmerhosting.com" || host.ends_with(".kmerhosting.com") {
        return "KmerHosting".into();
    }
    known(host).map_or_else(|| short(host, 80), str::to_string)
}

fn known(host: &str) -> Option<&'static str> {
    let host = host.strip_prefix("www.").unwrap_or(host);
    SOURCES
        .iter()
        .find(|(domain, _)| {
            if domain.ends_with('.') {
                host.starts_with(domain) || host.contains(&format!(".{domain}"))
            } else {
                host == *domain || host.ends_with(&format!(".{domain}"))
            }
        })
        .map(|(_, name)| *name)
}

fn device(user_agent: &str) -> &'static str {
    let ua = user_agent.to_lowercase();
    if ua.contains("ipad")
        || ua.contains("tablet")
        || (ua.contains("android") && !ua.contains("mobile"))
    {
        "tablet"
    } else if ua.contains("mobi") || ua.contains("iphone") || ua.contains("android") {
        "mobile"
    } else {
        "desktop"
    }
}

/// Robots that run scripts, link previews and tools. An empty User-Agent is one too.
fn is_robot(user_agent: &str) -> bool {
    const WORDS: [&str; 18] = [
        "bot",
        "crawl",
        "spider",
        "slurp",
        "headless",
        "lighthouse",
        "preview",
        "facebookexternalhit",
        "curl",
        "wget",
        "python",
        "java/",
        "go-http",
        "phantom",
        "puppeteer",
        "playwright",
        "monitor",
        "scan",
    ];
    let ua = user_agent.to_lowercase();
    ua.is_empty() || WORDS.iter().any(|word| ua.contains(word))
}

#[cfg(test)]
mod tests {
    use super::*;

    const PHONE: &str = "Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36";
    const LAPTOP: &str =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36";

    fn on() -> Clicks {
        Clicks::remote(
            reqwest::Client::new(),
            "http://127.0.0.1:9/".into(),
            "s".into(),
        )
    }

    fn visit(page: &str) -> Sent {
        Sent {
            kind: "visit".into(),
            page: page.into(),
            ..Sent::default()
        }
    }

    #[test]
    fn names_the_source() {
        for (referrer, utm, name) in [
            ("", "", "Direct"),
            ("https://www.google.com/", "", "Google"),
            ("https://www.google.co.uk/search?q=vps", "", "Google"),
            ("https://news.google.cm/", "", "Google"),
            (
                "android-app://com.google.android.googlequicksearchbox/",
                "",
                "Google",
            ),
            ("https://gemini.google.com/app", "", "Gemini"),
            ("https://chatgpt.com/", "", "ChatGPT"),
            ("", "chatgpt.com", "ChatGPT"),
            ("https://www.google.com/", "facebook", "Facebook"),
            ("https://m.facebook.com/", "", "Facebook"),
            ("https://l.instagram.com/?u=x", "", "Instagram"),
            ("https://t.co/abc", "", "X"),
            ("https://netflix.com/", "", "netflix.com"),
            ("https://notgoogle.com/", "", "notgoogle.com"),
            ("https://dash.kmerhosting.com/login", "", "KmerHosting"),
            ("https://ai.jishu5.com/p/9688", "", "ai.jishu5.com"),
            ("", "Newsletter May", "Newsletter May"),
            ("https://l.meta.ai/?u=x", "", "Meta AI"),
            ("https://web.telegram.org/", "", "Telegram"),
            ("android-app://org.telegram.plus/", "", "Telegram"),
            ("", "fb", "Facebook"),
            ("", "openai", "ChatGPT"),
            ("https://netflix.com/", "serlist", "Serlist"),
        ] {
            assert_eq!(source(referrer, utm), name, "{referrer} {utm}");
        }
    }

    #[test]
    fn keeps_the_click_without_language_or_query() {
        let clicks = on();
        clicks.record(
            Sent {
                kind: "click".into(),
                page: "/fr/pricing/?ref=abc".into(),
                target: "/fr/services/lxc-vps-hosting#plans".into(),
                label: "  Voir\n les offres ".into(),
                referrer: "https://www.google.com/".into(),
                visit: "v1".into(),
                ..Sent::default()
            },
            "",
            "192.0.2.1",
            "cm",
            PHONE,
        );
        clicks.record(
            Sent {
                kind: "click".into(),
                page: "/".into(),
                target: "https://dash.kmerhosting.com/login".into(),
                ..Sent::default()
            },
            "",
            "192.0.2.1",
            "",
            LAPTOP,
        );
        let rows = clicks.waiting();
        assert_eq!(rows[0].page, "/pricing");
        assert_eq!(rows[0].target, "/services/lxc-vps-hosting");
        assert_eq!(rows[0].label, "Voir les offres");
        assert_eq!(rows[0].source, "Google");
        assert_eq!((rows[0].country.as_str(), rows[0].device), ("CM", "mobile"));
        assert_eq!(rows[1].target, "https://dash.kmerhosting.com/login");
        assert_eq!((rows[1].country.as_str(), rows[1].device), ("", "desktop"));
    }

    #[test]
    fn keeps_the_utm_parameters_and_the_site() {
        let clicks = on();
        let sent = |kind: &str, page: &str| Sent {
            kind: kind.into(),
            page: page.into(),
            target: "/x".into(),
            utm: "chatgpt.com".into(),
            medium: " Email ".into(),
            campaign: "holiday50".into(),
            term: "free vps".into(),
            content: "button".into(),
            ..Sent::default()
        };
        let dash = "https://dash.kmerhosting.com";
        for (kind, origin, page) in [
            ("visit", "", "/pricing"),
            ("click", "https://kmerhosting.com", "/blog/a-story"),
            ("visit", "", "/docs"),
            ("visit", dash, "/fr/services/8f1c2d3e/dns"),
            ("click", dash, "/services"),
            ("visit", "https://lxc.kmerhosting.com", "/deploy"),
        ] {
            clicks.record(sent(kind, page), origin, "192.0.2.1", "", LAPTOP);
        }
        let rows = clicks.waiting();
        let places: Vec<_> = rows.iter().map(|c| (c.site, c.page.as_str())).collect();
        assert_eq!(
            places,
            [
                ("website", "/pricing"),
                ("blog", "/blog/a-story"),
                ("docs", "/docs"),
                ("dashboard", "/services/:id/dns"),
                ("portal", "/deploy"),
            ]
        );
        let first = &rows[0];
        assert_eq!(first.source, "ChatGPT");
        assert_eq!(
            [&first.medium, &first.campaign, &first.term, &first.content],
            ["email", "holiday50", "free vps", "button"]
        );
    }

    #[test]
    fn ignores_robots_bad_data_and_floods() {
        let clicks = on();
        clicks.record(
            visit("/"),
            "",
            "192.0.2.1",
            "",
            "Mozilla/5.0 (compatible; Googlebot/2.1)",
        );
        clicks.record(visit("/"), "", "192.0.2.1", "", "");
        clicks.record(visit("https://evil.example/"), "", "192.0.2.1", "", LAPTOP);
        clicks.record(visit("//evil.example/"), "", "192.0.2.1", "", LAPTOP);
        clicks.record(Sent::default(), "", "192.0.2.1", "", LAPTOP);
        assert!(clicks.waiting().is_empty());
        for _ in 0..100 {
            clicks.record(visit("/"), "", "192.0.2.1", "", LAPTOP);
        }
        clicks.record(visit("/"), "", "192.0.2.2", "", LAPTOP);
        assert_eq!(clicks.waiting().len(), 61);
        let off = Clicks::off();
        off.record(visit("/"), "", "192.0.2.1", "", LAPTOP);
        assert!(off.waiting().is_empty());
    }

    #[tokio::test]
    async fn keeps_the_clicks_when_they_cannot_be_sent() {
        let clicks = on();
        clicks.record(visit("/"), "", "192.0.2.1", "", LAPTOP);
        clicks.flush().await;
        clicks.record(visit("/about"), "", "192.0.2.1", "", LAPTOP);
        let pages: Vec<_> = clicks.waiting().into_iter().map(|c| c.page).collect();
        assert_eq!(pages, ["/", "/about"]);
    }
}

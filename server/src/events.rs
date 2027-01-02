//! Usage statistics, schema 2: `POST /api/events` receives what web/src/lib/usage-events.ts counts
//! on the website, the blog, the documentation, the dashboard, the portal and the forum. The
//! visitor's choice is read from the signed cookie, never from the body, and decides event by
//! event. Only closed lists and strict patterns pass: no address, no country, no text, no URL.
//! The rows go to the site-clicks-ingest function, one batch a minute at most. The lists are the
//! ones of that function (`_shared/usage-events.ts`): change both together.

use std::collections::HashMap;
use std::net::IpAddr;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use time::format_description::well_known::Rfc3339;
use uuid::Uuid;

use crate::articles::Articles;
use crate::consent::Choice;
use crate::locale;

/// `CLICKS_INGEST_URL` when `CLICKS_INGEST_SECRET` is set without it.
pub const DEFAULT_INGEST_URL: &str =
    "https://igihzeyfgwhnuiflamvn.supabase.co/functions/v1/site-clicks-ingest";

pub const SCHEMA_VERSION: u32 = 2;
/// How often the waiting events are sent.
pub const FLUSH: Duration = Duration::from_secs(60);
const TIMEOUT: Duration = Duration::from_secs(10);
/// Largest body, and most events, accepted from a page.
pub const MAX_BODY: usize = 8 * 1024;
pub const MAX_EVENTS: usize = 20;
/// Events sent in one batch, and kept while the function cannot be reached.
const BATCH: usize = 1000;
const MAX_WAITING: usize = 5000;
/// Events accepted from one address between two batches. The address is only counted in memory.
const MAX_PER_IP: u32 = 300;

const PLACEMENTS: &[&str] = &[
    "header", "menu", "hero", "top", "middle", "end", "sidebar", "footer", "card", "table", "tabs",
    "list", "form", "dialog", "banner", "toolbar", "inline",
];
const STEPS: &[&str] = &[
    "open", "plan", "period", "domain", "options", "storage", "account", "review", "payment",
    "confirm", "done",
];
const OUTCOMES: &[&str] = &["started", "ok", "error", "pending", "cancelled"];
const ARTICLES: &[&str] = &[
    "da-a01", "da-a02", "da-a03", "da-a04", "da-a05", "da-a06", "da-b01", "da-b02", "da-b03",
    "da-b04", "da-b05", "da-b06", "da-b07", "da-c01", "da-c02", "da-c03", "da-c04", "da-c05",
    "da-c06", "other",
];
const PANELS: &[&str] = &["cpanel", "directadmin", "plesk", "other", "unknown"];
const PERIODS: &[&str] = &["m1", "m3", "m6", "m12"];
const DEPTHS: &[&str] = &["25", "50", "75", "90"];
const SIZES: &[&str] = &["lt1", "1to5", "5to20", "gt20", "unknown"];
const INTERACTIONS: &[&str] = &["lt1s", "1to5s", "5to15s", "gt15s", "25", "50", "75", "90"];
/// How many results the search of the blog showed when one was chosen. The words are never sent.
const RESULTS: &[&str] = &["1", "2to3", "4to10", "gt10"];
const TRIGGERS: &[&str] = &["disk", "sites", "databases", "mailboxes", "app"];
const ERRORS: &[&str] = &[
    "out_of_stock",
    "duplicate_domain",
    "domain_unavailable",
    "invalid_domain",
    "dns_unverified",
    "balance_short",
    "promo_invalid",
    "payment_failed",
    "plan_unavailable",
    "session_expired",
    "network",
    "other",
];
/// Surfaces of kmerhosting.com itself, and the only ones with interaction zones.
const PAGES: &[&str] = &["website", "blog", "docs"];

/// What an event needs besides its screen, and the values of its two open-ended fields.
struct Rule {
    category: char,
    required: &'static [&'static str],
    codes: &'static [&'static str],
    buckets: &'static [&'static str],
}

fn rule(event: &str) -> Option<Rule> {
    type List = &'static [&'static str];
    let audience = |required: List, codes: List, buckets: List| {
        Some(Rule {
            category: 'a',
            required,
            codes,
            buckets,
        })
    };
    match event {
        "page_view" => audience(&[], &[], &[]),
        "control_activate" => audience(&["control_key"], &[], &[]),
        "plan_compare" => audience(&[], &[], PERIODS),
        "plan_select" => audience(&["plan_code"], &[], PERIODS),
        "article_read" => audience(&["article_key", "bucket"], &[], DEPTHS),
        "article_cta" => audience(&["article_key", "placement"], &[], &[]),
        "checkout_step" => audience(&["step", "outcome"], &[], &[]),
        "checkout_error" => audience(&["code"], ERRORS, &[]),
        "migration_start" => audience(&[], PANELS, &[]),
        "migration_submit" => audience(&["outcome"], PANELS, SIZES),
        "upgrade_offer_seen" | "upgrade_offer_open" => audience(&["code"], TRIGGERS, &[]),
        "upgrade_result" => audience(&["code", "step", "outcome"], TRIGGERS, &[]),
        "search_open" | "search_empty" => audience(&[], &[], &[]),
        "search_select" => audience(&["bucket"], &[], RESULTS),
        "interaction_summary" => Some(Rule {
            category: 'i',
            required: &["zone", "bucket", "layout"],
            codes: &[],
            buckets: INTERACTIONS,
        }),
        _ => None,
    }
}

/// What the page sends. A `consent` field, or any other one, is not read.
#[derive(Debug, Deserialize)]
pub struct Sent {
    schema_version: u32,
    events: Vec<SentEvent>,
}

#[derive(Debug, Default, Deserialize)]
#[serde(default)]
struct SentEvent {
    event: String,
    surface: String,
    route_key: String,
    control_key: String,
    placement: String,
    plan_code: String,
    article_key: String,
    locale: String,
    step: String,
    outcome: String,
    code: String,
    zone: String,
    bucket: String,
    layout: String,
    session: String,
    /// Host the visit came from, and two UTM values: only the name they match is kept.
    referrer: String,
    utm_source: String,
    utm_campaign: String,
}

/// One event for the function. Empty fields are left out.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Row {
    pub at: String,
    pub event: String,
    pub surface: String,
    pub route_key: String,
    pub locale: &'static str,
    pub device: &'static str,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub control_key: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub placement: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub plan_code: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub article_key: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub step: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub outcome: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub code: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub zone: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub bucket: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub layout: String,
    #[serde(skip_serializing_if = "str::is_empty")]
    pub source: &'static str,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub campaign: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub session: String,
}

#[derive(Default)]
struct Waiting {
    rows: Vec<Row>,
    /// A batch whose result is not known: sent again with the same number, so it counts once.
    unconfirmed: Option<(Uuid, Vec<Row>)>,
    per_ip: HashMap<IpAddr, u32>,
}

/// Cheap to clone. Off (it accepts and forgets) without a secret.
#[derive(Clone)]
pub struct Events {
    target: Option<(reqwest::Client, String, String)>,
    waiting: Arc<Mutex<Waiting>>,
    articles: Articles,
}

impl Events {
    pub fn remote(client: reqwest::Client, url: String, secret: String) -> Self {
        Self {
            target: Some((client, url, secret)),
            waiting: Arc::default(),
            articles: Articles::default(),
        }
    }

    /// Accepts the keys of the published articles of the blog too.
    pub fn with_articles(self, articles: Articles) -> Self {
        Self { articles, ..self }
    }

    pub fn off() -> Self {
        Self {
            target: None,
            waiting: Arc::default(),
            articles: Articles::default(),
        }
    }

    /// Keeps the accepted events of a page until the next batch. `app` is the surface of the
    /// application that sends them, or `None` for the pages of kmerhosting.com. Without a valid
    /// choice nothing is kept.
    pub fn record(
        &self,
        sent: Sent,
        choice: Option<&Choice>,
        app: Option<&str>,
        ip: Option<IpAddr>,
        user_agent: &str,
    ) {
        let Some(choice) = choice else { return };
        if self.target.is_none() || sent.schema_version != SCHEMA_VERSION || is_robot(user_agent) {
            return;
        }
        let Ok(at) = OffsetDateTime::now_utc().format(&Rfc3339) else {
            return;
        };
        let device = device(user_agent);
        let rows: Vec<Row> = sent
            .events
            .into_iter()
            .take(MAX_EVENTS)
            .filter_map(|event| row(event, choice, app, &self.articles, &at, device))
            .collect();
        if rows.is_empty() {
            return;
        }
        let mut waiting = self.lock();
        if let Some(ip) = ip {
            let count = waiting.per_ip.entry(ip).or_default();
            *count += rows.len() as u32;
            if *count > MAX_PER_IP {
                return;
            }
        }
        let room = MAX_WAITING.saturating_sub(waiting.rows.len());
        waiting.rows.extend(rows.into_iter().take(room));
    }

    /// Events not sent yet.
    pub fn waiting(&self) -> Vec<Row> {
        self.lock().rows.clone()
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Waiting> {
        self.waiting.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Sends the waiting events. A batch the function could not store is kept and sent again; one
    /// it refuses for good is dropped.
    pub async fn flush(&self) {
        let Some((client, url, secret)) = &self.target else {
            return;
        };
        let (batch, rows) = {
            let mut waiting = self.lock();
            waiting.per_ip.clear();
            match waiting.unconfirmed.take() {
                Some(again) => again,
                None => {
                    let size = waiting.rows.len().min(BATCH);
                    (Uuid::new_v4(), waiting.rows.drain(..size).collect())
                }
            }
        };
        if rows.is_empty() {
            return;
        }
        let answer = client
            .post(url)
            .bearer_auth(secret)
            .timeout(TIMEOUT)
            .json(&serde_json::json!({
                "schema_version": SCHEMA_VERSION,
                "batch": batch.to_string(),
                "rows": &rows,
            }))
            .send()
            .await;
        let status = answer.map_or(0, |answer| answer.status().as_u16());
        match status {
            200..=299 => {}
            400 | 410 | 413 => {
                tracing::warn!(status, events = rows.len(), "usage events refused, dropped");
            }
            _ => {
                tracing::warn!(
                    status,
                    events = rows.len(),
                    "usage events not sent, trying again later"
                );
                self.lock().unconfirmed = Some((batch, rows));
            }
        }
    }

    /// Sends every [`FLUSH`], for as long as the server runs.
    pub fn spawn_flush(&self) {
        if self.target.is_none() {
            return;
        }
        self.articles.spawn_refresh();
        let events = self.clone();
        tokio::spawn(async move {
            let mut ticks = tokio::time::interval(FLUSH);
            ticks.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                ticks.tick().await;
                events.flush().await;
            }
        });
    }
}

fn row(
    sent: SentEvent,
    choice: &Choice,
    app: Option<&str>,
    articles: &Articles,
    at: &str,
    device: &'static str,
) -> Option<Row> {
    let rule = rule(&sent.event)?;
    if !choice.allows(rule.category) {
        return None;
    }
    let interaction = rule.category == 'i';
    // An application speaks for itself only, and has no interaction zone.
    let expected = match app {
        Some(app) => sent.surface == app && !interaction,
        None => PAGES.contains(&sent.surface.as_str()),
    };
    let search = sent.event.starts_with("search_");
    if !expected || (search && sent.surface != "blog") {
        return None;
    }
    let mut row = Row {
        at: at.into(),
        event: sent.event,
        surface: sent.surface,
        route_key: key(sent.route_key, 60),
        locale: locale::SUPPORTED
            .iter()
            .find(|code| **code == sent.locale)
            .unwrap_or(&locale::DEFAULT),
        device,
        bucket: one_of(rule.buckets, sent.bucket),
        ..Row::default()
    };
    if interaction {
        // No session, no source: a summary cannot be joined to a visit.
        row.zone = key(sent.zone, 60);
        row.layout = layout(sent.layout);
    } else {
        row.session = session(sent.session)?;
        // A search says nothing else: no article, no control.
        if !search {
            row.control_key = key(sent.control_key, 80);
            row.plan_code = key(sent.plan_code, 40);
            row.article_key = if ARTICLES.contains(&sent.article_key.as_str()) {
                sent.article_key
            } else {
                articles.check(sent.article_key)
            };
            row.placement = one_of(PLACEMENTS, sent.placement);
            row.step = one_of(STEPS, sent.step);
            row.outcome = one_of(OUTCOMES, sent.outcome);
            row.code = one_of(rule.codes, sent.code);
        }
        row.source = source(&sent.referrer, &sent.utm_source);
        row.campaign = campaign(sent.utm_campaign);
    }
    let missing = |name: &str| {
        let value: &String = match name {
            "control_key" => &row.control_key,
            "plan_code" => &row.plan_code,
            "article_key" => &row.article_key,
            "placement" => &row.placement,
            "step" => &row.step,
            "outcome" => &row.outcome,
            "code" => &row.code,
            "zone" => &row.zone,
            "bucket" => &row.bucket,
            _ => &row.layout,
        };
        value.is_empty()
    };
    if row.route_key.is_empty() || rule.required.iter().any(|name| missing(name)) {
        return None;
    }
    Some(row)
}

fn one_of(list: &[&str], value: String) -> String {
    if list.contains(&value.as_str()) {
        value
    } else {
        String::new()
    }
}

/// `^[a-z0-9]+([._-][a-z0-9]+)*$`, or nothing. Numbers, identifiers and domains are not keys.
fn key(value: String, max: usize) -> String {
    let word = |part: &str| {
        (1..=24).contains(&part.len())
            && part
                .bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
            && !(part.len() >= 8
                && part.bytes().any(|b| b.is_ascii_digit())
                && part.bytes().all(|b| b.is_ascii_hexdigit()))
    };
    let valid = value.len() <= max
        && value.split(['.', '_', '-']).all(word)
        && ![".com", ".net", ".org"]
            .iter()
            .any(|end| value.ends_with(end))
        && !digits(&value, 4);
    if valid { value } else { String::new() }
}

/// Is there a run of `count` digits?
fn digits(value: &str, count: usize) -> bool {
    value
        .as_bytes()
        .windows(count)
        .any(|run| run.iter().all(u8::is_ascii_digit))
}

/// `v1` to `v999`.
fn layout(value: String) -> String {
    let valid = value.strip_prefix('v').is_some_and(|number| {
        (1..=3).contains(&number.len()) && number.bytes().all(|b| b.is_ascii_digit())
    });
    if valid { value } else { String::new() }
}

fn session(value: String) -> Option<String> {
    ((16..=40).contains(&value.len()) && value.bytes().all(|b| b.is_ascii_alphanumeric()))
        .then_some(value)
}

/// `^[a-z0-9][a-z0-9_-]{0,39}$`, or nothing.
fn campaign(value: String) -> String {
    let valid = (1..=40).contains(&value.len())
        && !value.starts_with(['_', '-'])
        && value
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || matches!(b, b'_' | b'-'))
        && !digits(&value, 6);
    if valid { value } else { String::new() }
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

const OTHER: &str = "other site";

/// Where the visit comes from: the utm_source when there is one, or the referring host. A name that
/// is not in the list is never repeated.
pub fn source(referrer: &str, utm: &str) -> &'static str {
    let utm = utm.trim().to_lowercase();
    if !utm.is_empty() {
        return known(&utm)
            .or_else(|| {
                SOURCES
                    .iter()
                    .map(|(_, name)| *name)
                    .find(|name| name.eq_ignore_ascii_case(&utm))
            })
            .unwrap_or(OTHER);
    }
    let host = referrer.trim().to_lowercase();
    let host = host.split(':').next().unwrap_or_default();
    // Back from "Sign in with Google": not a visit that Google sent.
    if host.is_empty() || host == "accounts.google.com" {
        return "Direct";
    }
    if host == "kmerhosting.com" || host.ends_with(".kmerhosting.com") {
        return "KmerHosting";
    }
    known(host).unwrap_or(OTHER)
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
    use crate::consent::Consents;
    use serde_json::{Value, json};

    const PHONE: &str = "Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36";
    const LAPTOP: &str =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36";
    const SESSION: &str = "0123456789abcdef01234567";
    /// Written by web/scripts/test-usage-events.ts from the events the browser client really makes.
    const FROM_THE_CLIENT: &str = include_str!("../tests/client-events.json");

    fn on() -> Events {
        Events::remote(
            reqwest::Client::new(),
            "http://127.0.0.1:9/".into(),
            "s".into(),
        )
    }

    fn choice(categories: &[&str]) -> Choice {
        let sent = serde_json::from_value(json!({ "categories": categories })).unwrap();
        Consents::new("s").choose(&sent, false, 1_800_000_000)
    }

    fn sent(events: Value) -> Sent {
        serde_json::from_value(json!({ "schema_version": 2, "events": events })).unwrap()
    }

    fn view() -> Value {
        json!({
            "event": "page_view", "surface": "website", "route_key": "pricing", "locale": "fr",
            "session": SESSION,
        })
    }

    fn zone() -> Value {
        json!({
            "event": "interaction_summary", "surface": "website", "route_key": "pricing",
            "locale": "fr", "zone": "pricing.table", "bucket": "1to5s", "layout": "v1",
            "session": SESSION, "referrer": "www.google.com",
        })
    }

    #[test]
    fn accepts_every_event_of_the_client() {
        let list: Vec<Value> = serde_json::from_str(FROM_THE_CLIENT).unwrap();
        assert!(list.len() > 15);
        for event in list {
            let events = on();
            let surface = event["surface"].as_str().unwrap().to_string();
            let app = (!PAGES.contains(&surface.as_str())).then_some(surface.as_str());
            events.record(
                sent(json!([event])),
                Some(&choice(&["a", "i"])),
                app,
                None,
                LAPTOP,
            );
            let row = serde_json::to_value(events.waiting().first().unwrap_or_else(|| {
                panic!("refused: {event}");
            }))
            .unwrap();
            // Nothing of it was emptied on the way.
            for (name, value) in event.as_object().unwrap() {
                let changed = ["referrer", "utm_source", "utm_campaign"].contains(&name.as_str());
                assert!(changed || &row[name] == value, "{name} lost in {event}");
            }
        }
    }

    #[test]
    fn names_the_source() {
        for (referrer, utm, name) in [
            ("", "", "Direct"),
            ("www.google.com", "", "Google"),
            ("www.google.co.uk", "", "Google"),
            ("com.google.android.googlequicksearchbox", "", "Google"),
            ("gemini.google.com", "", "Gemini"),
            ("chatgpt.com", "", "ChatGPT"),
            ("", "chatgpt.com", "ChatGPT"),
            ("www.google.com", "facebook", "Facebook"),
            ("m.facebook.com", "", "Facebook"),
            ("t.co", "", "X"),
            ("", "fb", "Facebook"),
            ("dash.kmerhosting.com", "", "KmerHosting"),
            ("localhost:3000", "", "other site"),
            ("private-name.example", "", "other site"),
            ("accounts.google.com", "", "Direct"),
            ("notgoogle.com", "", "other site"),
            ("", "somebody@example.com", "other site"),
        ] {
            assert_eq!(source(referrer, utm), name, "{referrer} {utm}");
        }
    }

    #[test]
    fn the_search_of_the_blog_never_says_its_words() {
        let all = choice(&["a", "i"]);
        let one = |event: &str, surface: &str, bucket: &str| {
            let events = on();
            let search = json!({
                "event": event, "surface": surface, "route_key": "home", "locale": "zh-Hans", "session": SESSION,
                "bucket": bucket, "query": "words", "code": "words", "control_key": "words", "article_key": "da-b01",
            });
            events.record(sent(json!([search])), Some(&all), None, None, LAPTOP);
            events.waiting().pop()
        };
        for (event, bucket, kept) in [
            ("search_open", "1", ""),
            ("search_empty", "", ""),
            ("search_select", "1", "1"),
            ("search_select", "2to3", "2to3"),
            ("search_select", "4to10", "4to10"),
            ("search_select", "gt10", "gt10"),
        ] {
            let row = one(event, "blog", bucket).unwrap();
            assert_eq!(
                serde_json::to_value(&row).unwrap(),
                if kept.is_empty() {
                    json!({"at": row.at, "event": event, "surface": "blog", "route_key": "home",
                        "locale": "zh-Hans", "device": "desktop", "source": "Direct", "session": SESSION})
                } else {
                    json!({"at": row.at, "event": event, "surface": "blog", "route_key": "home", "bucket": kept,
                        "locale": "zh-Hans", "device": "desktop", "source": "Direct", "session": SESSION})
                }
            );
        }
        for (event, surface, bucket) in [
            ("search_select", "blog", ""),
            ("search_select", "blog", "words"),
            ("search_open", "website", ""),
            ("search_open", "docs", ""),
            ("search_typed", "blog", ""),
        ] {
            assert!(one(event, surface, bucket).is_none(), "{event} {surface}");
        }
    }

    #[test]
    fn an_article_that_is_not_known_is_other() {
        for (key, kept) in [
            ("da-b07", "da-b07"),
            ("other", "other"),
            ("a-ba7816bf", "other"),
            ("da-b08", ""),
            ("how-to-host", ""),
        ] {
            let events = on();
            let mut page = view();
            page["surface"] = "blog".into();
            page["article_key"] = key.into();
            events.record(
                sent(json!([page])),
                Some(&choice(&["a"])),
                None,
                None,
                LAPTOP,
            );
            assert_eq!(events.waiting()[0].article_key, kept, "{key}");
        }
    }

    #[test]
    fn each_category_opens_its_own_events_only() {
        for (categories, expected) in [
            (vec![], vec![]),
            (vec!["c", "m"], vec![]),
            (vec!["a"], vec!["page_view"]),
            (vec!["i"], vec!["interaction_summary"]),
            (vec!["a", "i"], vec!["page_view", "interaction_summary"]),
        ] {
            let events = on();
            events.record(
                sent(json!([view(), zone()])),
                Some(&choice(&categories)),
                None,
                None,
                LAPTOP,
            );
            let kept: Vec<_> = events.waiting().into_iter().map(|row| row.event).collect();
            assert_eq!(kept, expected, "{categories:?}");
        }
        let events = on();
        events.record(sent(json!([view()])), None, None, None, LAPTOP);
        assert!(events.waiting().is_empty());
    }

    #[test]
    fn nothing_personal_gets_through() {
        let events = on();
        let mut dirty = view();
        for (name, value) in [
            ("control_key", "Jean Dupont"),
            ("plan_code", "https://secret.example/?token=1"),
            ("article_key", "a@b.example"),
            ("step", "deadbeef01"),
            ("code", "237650000000"),
            ("placement", "client-zone"),
            ("bucket", "x y"),
            ("outcome", "..."),
            ("utm_campaign", "jean@example.com"),
            ("utm_source", "jean"),
            ("utm_medium", "secret"),
            ("consent", "true"),
            ("ip", "192.0.2.1"),
            ("url", "/services/42"),
            ("label", "Bonjour"),
            ("locale", "xx"),
        ] {
            dirty[name] = value.into();
        }
        events.record(
            sent(json!([dirty, zone()])),
            Some(&choice(&["a", "i"])),
            None,
            "192.0.2.1".parse().ok(),
            PHONE,
        );
        let rows = events.waiting();
        assert_eq!(
            serde_json::to_value(&rows[0]).unwrap(),
            json!({
                "at": rows[0].at, "event": "page_view", "surface": "website",
                "route_key": "pricing", "locale": "en", "device": "mobile",
                "source": "other site", "session": SESSION,
            })
        );
        // A summary carries neither the session nor the source, even when the page sends them.
        assert_eq!((rows[1].session.as_str(), rows[1].source), ("", ""));
    }

    #[test]
    fn surfaces_robots_versions_and_floods() {
        let events = on();
        let all = choice(&["a", "i"]);
        let one = |surface: &str, mut event: Value| {
            event["surface"] = surface.into();
            sent(json!([event]))
        };
        let dash = Some("dashboard");
        let record = |sent: Sent, app: Option<&str>, agent: &str| {
            events.record(sent, Some(&all), app, None, agent)
        };
        record(one("dashboard", view()), None, LAPTOP);
        record(one("portal", view()), dash, LAPTOP);
        record(one("dashboard", zone()), dash, LAPTOP);
        record(one("website", zone()), dash, LAPTOP);
        let robot = "Mozilla/5.0 (compatible; Googlebot/2.1)";
        record(one("website", view()), None, robot);
        record(one("website", view()), None, "");
        let old = json!({ "schema_version": 1, "events": [view()] });
        record(serde_json::from_value(old).unwrap(), None, LAPTOP);
        for (name, value) in [("session", ""), ("route_key", "/a/b"), ("event", "click")] {
            let mut broken = view();
            broken[name] = value.into();
            record(sent(json!([broken])), None, LAPTOP);
        }
        for name in ["zone", "bucket", "layout"] {
            let mut broken = zone();
            broken[name] = "No".into();
            record(sent(json!([broken])), None, LAPTOP);
        }
        assert!(events.waiting().is_empty());

        record(one("dashboard", view()), dash, LAPTOP);
        assert_eq!(events.waiting().len(), 1);
        let many = json!((0..50).map(|_| view()).collect::<Vec<_>>());
        record(sent(many.clone()), None, LAPTOP);
        assert_eq!(events.waiting().len(), 1 + MAX_EVENTS);
        let ip = "192.0.2.1".parse().ok();
        for _ in 0..100 {
            events.record(sent(many.clone()), Some(&all), None, ip, LAPTOP);
        }
        assert_eq!(events.waiting().len(), 1 + MAX_EVENTS + MAX_PER_IP as usize);
    }

    #[test]
    fn keys() {
        for good in ["home", "product.directadmin", "grid.c3r2", "a_b-c.d2"] {
            assert_eq!(key(good.into(), 60), good);
        }
        for bad in [
            "", "A", "a..b", ".a", "a-", "a b", "é", "8f1c2d3e", "x12345", "a/b", "shop.com",
        ] {
            assert_eq!(key(bad.into(), 60), "", "{bad}");
        }
        assert_eq!(key("abcd".into(), 3), "");
        assert_eq!(campaign("da_php_2027q1".into()), "da_php_2027q1");
        for bad in ["_a", "A", "a b", "a.b", "id1234567"] {
            assert_eq!(campaign(bad.into()), "", "{bad}");
        }
    }

    #[tokio::test]
    async fn a_batch_that_failed_is_sent_again_with_its_number() {
        let events = on();
        let all = choice(&["a"]);
        events.record(sent(json!([view()])), Some(&all), None, None, LAPTOP);
        events.flush().await;
        let first = events.lock().unconfirmed.clone().unwrap();
        events.record(sent(json!([view()])), Some(&all), None, None, LAPTOP);
        events.flush().await;
        assert_eq!(events.lock().unconfirmed.clone().unwrap(), first);
        assert_eq!(events.waiting().len(), 1);
    }
}

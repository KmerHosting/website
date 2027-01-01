//! Privacy choices: the signed `kh_consent` cookie of kmerhosting.com and `/api/consent`.
//! The cookie holds the accepted categories, two versions and the time of the choice; it has no
//! identifier and no address. Pages cannot read it (web/src/lib/consent.ts asks this API), and
//! `/api/events` checks it again, so a page that claims a consent is not believed.

use hmac::{Hmac, Mac};
use serde::Deserialize;
use sha2::Sha256;
use time::OffsetDateTime;
use time::format_description::well_known::Rfc3339;

pub const COOKIE: &str = "kh_consent";
/// A choice, refusal included, is asked again after 180 days. Visits never extend it.
pub const MAX_AGE: i64 = 180 * 24 * 60 * 60;
/// Increase when a purpose is added or changes: every visitor is then asked again.
pub const PURPOSES_VERSION: u32 = 1;
/// Increase when the notice changes in a way that visitors must see again.
pub const NOTICE_VERSION: u32 = 1;
/// Largest body of `POST /api/consent`.
pub const MAX_BODY: usize = 1024;

/// a: audience measurement, i: interactions, c: live chat, m: affiliation.
const CATEGORIES: [char; 4] = ['a', 'i', 'c', 'm'];

/// The other KmerHosting applications that read and change the choice, exactly these addresses.
pub const APPS: [(&str, &str); 3] = [
    ("https://dash.kmerhosting.com", "dashboard"),
    ("https://lxc.kmerhosting.com", "portal"),
    ("https://forum.kmerhosting.com", "forum"),
];
pub const SITE: &str = "https://kmerhosting.com";

/// A valid choice. No choice, an altered, expired or older one is `None` everywhere.
#[derive(Clone, Debug, PartialEq)]
pub struct Choice {
    categories: String,
    issued_at: i64,
}

impl Choice {
    pub fn allows(&self, category: char) -> bool {
        self.categories.contains(category)
    }
}

/// What the page sends.
#[derive(Debug, Deserialize)]
pub struct Sent {
    categories: Vec<String>,
}

/// Cheap to clone. Without a secret no choice can be saved or read: everything optional is off.
#[derive(Clone)]
pub struct Consents {
    key: Option<[u8; 32]>,
}

fn sign(key: &[u8], text: &str) -> Hmac<Sha256> {
    let mut mac = Hmac::<Sha256>::new_from_slice(key).expect("any key length is accepted");
    mac.update(text.as_bytes());
    mac
}

fn hex(mac: Hmac<Sha256>) -> String {
    let signature = mac.finalize().into_bytes();
    signature.iter().map(|b| format!("{b:02x}")).collect()
}

impl Consents {
    /// The key is derived from the secret shared with the ingest function.
    pub fn new(secret: &str) -> Self {
        let key = sign(secret.as_bytes(), "kh-consent-v1").finalize();
        Self {
            key: Some(key.into_bytes().into()),
        }
    }

    pub fn off() -> Self {
        Self { key: None }
    }

    pub fn is_on(&self) -> bool {
        self.key.is_some()
    }

    /// The choice held by a cookie value, if it is one of ours and still valid.
    pub fn read(&self, value: Option<&str>, now: i64) -> Option<Choice> {
        let (text, signature) = value?.rsplit_once('.')?;
        // Constant-time comparison.
        sign(self.key.as_ref()?, text)
            .verify_slice(&unhex(signature)?)
            .ok()?;
        let parts: Vec<&str> = text.split('.').collect();
        let [format, purposes, notice, categories, issued_at] = parts[..] else {
            return None;
        };
        if format != "1"
            || purposes != PURPOSES_VERSION.to_string()
            || notice != NOTICE_VERSION.to_string()
        {
            return None;
        }
        let issued_at: i64 = issued_at.parse().ok()?;
        // Five minutes of margin for a clock that was set back.
        if issued_at > now + 300 || now - issued_at >= MAX_AGE {
            return None;
        }
        Some(Choice {
            categories: categories.into(),
            issued_at,
        })
    }

    /// The choice made now with what a page sent. Unknown categories are left out.
    pub fn choose(&self, sent: &Sent, gpc: bool, now: i64) -> Choice {
        let wanted = |known: char| sent.categories.iter().any(|c| c.chars().eq([known]));
        Choice {
            categories: CATEGORIES
                .into_iter()
                .filter(|known| wanted(*known) && !(gpc && *known == 'm'))
                .collect(),
            issued_at: now,
        }
    }

    /// The cookie value of a choice; `None` without a secret.
    pub fn value(&self, choice: &Choice) -> Option<String> {
        let text = format!(
            "1.{PURPOSES_VERSION}.{NOTICE_VERSION}.{}.{}",
            choice.categories, choice.issued_at
        );
        let signature = hex(sign(self.key.as_ref()?, &text));
        Some(format!("{text}.{signature}"))
    }

    /// `Set-Cookie`: this host only, never `.kmerhosting.com`.
    pub fn set_cookie(&self, choice: &Choice) -> Option<String> {
        Some(format!(
            "{COOKIE}={}; Path=/; Max-Age={MAX_AGE}; HttpOnly; Secure; SameSite=Lax",
            self.value(choice)?
        ))
    }
}

/// The answer of `/api/consent`. `gpc` hides affiliation from a choice made before the signal.
pub fn body(choice: Option<&Choice>, gpc: bool) -> String {
    let categories: Vec<String> = choice
        .iter()
        .flat_map(|choice| choice.categories.chars())
        .filter(|c| !(gpc && *c == 'm'))
        .map(String::from)
        .collect();
    let expires = choice
        .and_then(|choice| OffsetDateTime::from_unix_timestamp(choice.issued_at + MAX_AGE).ok())
        .and_then(|at| at.format(&Rfc3339).ok());
    serde_json::json!({
        "decided": choice.is_some(),
        "categories": categories,
        "expires": expires,
        "purposes_version": PURPOSES_VERSION,
        "notice_version": NOTICE_VERSION,
    })
    .to_string()
}

fn unhex(text: &str) -> Option<Vec<u8>> {
    if text.len() != 64 || !text.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    (0..text.len())
        .step_by(2)
        .map(|at| u8::from_str_radix(&text[at..at + 2], 16).ok())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOW: i64 = 1_800_000_000;

    fn sent(categories: &[&str]) -> Sent {
        Sent {
            categories: categories.iter().map(|c| c.to_string()).collect(),
        }
    }

    #[test]
    fn keeps_known_categories_only() {
        let consents = Consents::new("secret");
        let choice = consents.choose(&sent(&["m", "a", "zz", "p", "a", "ai"]), false, NOW);
        assert!(choice.allows('a') && choice.allows('m') && !choice.allows('i'));
        let value = consents.value(&choice).unwrap();
        assert!(value.starts_with("1.1.1.am.1800000000."));
        assert_eq!(consents.read(Some(&value), NOW + 60), Some(choice));
    }

    #[test]
    fn a_refusal_is_a_choice() {
        let consents = Consents::new("secret");
        let refusal = consents.choose(&sent(&[]), false, NOW);
        let value = consents.value(&refusal).unwrap();
        let choice = consents.read(Some(&value), NOW).unwrap();
        assert!(!choice.allows('a'));
        assert!(body(Some(&choice), false).contains(r#""decided":true"#));
        assert!(body(None, false).contains(r#""decided":false"#));
    }

    #[test]
    fn global_privacy_control_removes_affiliation() {
        let consents = Consents::new("secret");
        assert!(!consents.choose(&sent(&["a", "m"]), true, NOW).allows('m'));
        let earlier = consents.choose(&sent(&["a", "m"]), false, NOW);
        assert!(body(Some(&earlier), true).contains(r#""categories":["a"]"#));
    }

    #[test]
    fn refuses_altered_expired_and_older_choices() {
        let consents = Consents::new("secret");
        let value = consents
            .value(&consents.choose(&sent(&["a"]), false, NOW))
            .unwrap();
        for altered in [
            value.replace(".a.", ".aicm."),
            value.replace("1800000000", "1800000001"),
            value[..value.len() - 1].to_string(),
            format!("{value}0"),
            value.rsplit_once('.').unwrap().0.to_string(),
            String::new(),
            "consent=true".into(),
        ] {
            assert_eq!(consents.read(Some(&altered), NOW), None, "{altered}");
        }
        assert_eq!(consents.read(None, NOW), None);
        assert_eq!(Consents::new("other").read(Some(&value), NOW), None);
        assert_eq!(Consents::off().read(Some(&value), NOW), None);
        assert!(consents.read(Some(&value), NOW + MAX_AGE - 1).is_some());
        assert_eq!(consents.read(Some(&value), NOW + MAX_AGE), None);
        assert_eq!(consents.read(Some(&value), NOW - 3600), None);
        // Correctly signed, but for other purposes, another notice or another format.
        for text in [
            "1.0.1.a.1800000000",
            "1.1.0.a.1800000000",
            "1.2.1.a.1800000000",
            "2.1.1.a.1800000000",
        ] {
            let signature = hex(sign(consents.key.as_ref().unwrap(), text));
            assert_eq!(
                consents.read(Some(&format!("{text}.{signature}")), NOW),
                None
            );
        }
    }
}

//! The built website (web/dist): static files, and the pages and data files that the Solid build
//! prerendered in every language (`_pages/<locale>/<path>.html`, `_pages/_data/*`).
//!
//! The pages are rendered for each availability of Free Hosting and Free VPS (see `live.rs`): the
//! base set has both open, and `_pages/_status/<set>/` holds only the files that differ for another
//! combination. A file of a set is read from there when it has one, else from the base set.
//!
//! `_pages` is a symlink that the renderer swaps in one rename when it writes a new build, so
//! files are read from disk on each request and the parsed language suggestion data is kept only
//! as long as the symlink points to the same build.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, RwLock};

use serde::Deserialize;

use crate::locale;

pub struct Site {
    root: PathBuf,
    suggestion: RwLock<Option<(PathBuf, Arc<Suggestions>)>>,
}

/// Special pages written by the renderer next to the real ones.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Special {
    NotFound,
    Error,
    Maintenance,
}

impl Special {
    fn file(self) -> &'static str {
        match self {
            Special::NotFound => "_not-found.html",
            Special::Error => "_error.html",
            Special::Maintenance => "_maintenance.html",
        }
    }
}

impl Site {
    pub fn new(root: impl Into<PathBuf>) -> Self {
        Self {
            root: root.into(),
            suggestion: RwLock::new(None),
        }
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    fn pages(&self) -> PathBuf {
        self.root.join("_pages")
    }

    /// A file of a set (`None`: the base set): its own copy when the set has one, else the base.
    async fn read(&self, set: Option<&str>, relative: &Path) -> Option<Vec<u8>> {
        if let Some(set) = set
            && let Ok(bytes) =
                tokio::fs::read(self.pages().join("_status").join(set).join(relative)).await
        {
            return Some(bytes);
        }
        tokio::fs::read(self.pages().join(relative)).await.ok()
    }

    async fn read_string(&self, set: Option<&str>, relative: &Path) -> Option<String> {
        String::from_utf8(self.read(set, relative).await?).ok()
    }

    /// The HTML of a page (`/` or `/services/x`, without locale) in a language, if the site has it.
    pub async fn page(&self, set: Option<&str>, locale: &str, path: &str) -> Option<String> {
        let relative = page_file(path)?;
        self.read_string(set, &Path::new(locale).join(relative))
            .await
    }

    pub async fn special(
        &self,
        set: Option<&str>,
        locale: &str,
        special: Special,
    ) -> Option<String> {
        if let Some(html) = self
            .read_string(set, &Path::new(locale).join(special.file()))
            .await
        {
            return Some(html);
        }
        if locale == locale::DEFAULT {
            return None;
        }
        self.read_string(set, &Path::new(locale::DEFAULT).join(special.file()))
            .await
    }

    /// A data file written by the renderer (`sitemap.xml`, `llms.txt`, `catalog-offers.json`...).
    pub async fn data(&self, set: Option<&str>, name: &str) -> Option<Vec<u8>> {
        self.read(set, &Path::new("_data").join(name)).await
    }

    pub async fn suggestions(&self) -> Option<Arc<Suggestions>> {
        let key = tokio::fs::read_link(self.pages())
            .await
            .unwrap_or_else(|_| self.pages());
        if let Some((cached_key, data)) = self
            .suggestion
            .read()
            .unwrap_or_else(|e| e.into_inner())
            .as_ref()
            && *cached_key == key
        {
            return Some(data.clone());
        }
        let bytes = self.data(None, "language-suggestion.json").await?;
        let data = match serde_json::from_slice::<Suggestions>(&bytes) {
            Ok(data) => Arc::new(data),
            Err(error) => {
                tracing::error!(%error, "language-suggestion.json is not readable");
                return None;
            }
        };
        *self.suggestion.write().unwrap_or_else(|e| e.into_inner()) = Some((key, data.clone()));
        Some(data)
    }

    /// A file from `public/` or the build (`_assets/`), for a path already stripped of its
    /// locale. Dot files are never served, except under `/.well-known/`, and neither is anything
    /// under `_pages`.
    pub async fn static_file(&self, path: &str) -> Option<PathBuf> {
        let decoded = percent_encoding::percent_decode_str(path)
            .decode_utf8()
            .ok()?;
        let mut file = self.root.clone();
        for (index, segment) in decoded.split('/').skip(1).enumerate() {
            let allowed = !segment.is_empty()
                && segment != ".."
                && !segment.contains(['\\', '\0'])
                && (!segment.starts_with('.') || (index == 0 && segment == ".well-known"))
                && !(index == 0 && segment.starts_with("_pages"));
            if !allowed {
                return None;
            }
            file.push(segment);
        }
        let metadata = tokio::fs::metadata(&file).await.ok()?;
        metadata.is_file().then_some(file)
    }
}

/// `/` -> `index.html`, `/services/x` -> `services/x.html`. Only lower-case words, digits and
/// dashes: anything else is not one of the site's pages (and never a special `_` file).
fn page_file(path: &str) -> Option<String> {
    if path == "/" {
        return Some("index.html".to_string());
    }
    let rest = path.strip_prefix('/')?;
    let valid = rest.split('/').all(|segment| {
        !segment.is_empty()
            && segment
                .bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
            && !segment.starts_with('-')
    });
    valid.then(|| format!("{rest}.html"))
}

/// language-suggestion.json, written by the renderer: the country table of
/// lib/language-suggestion.ts and the card's HTML in every language.
#[derive(Debug, Deserialize)]
pub struct Suggestions {
    pub cookie: String,
    #[serde(rename = "byCountry")]
    pub by_country: HashMap<String, Vec<String>>,
    pub supported: Vec<String>,
    pub fragments: HashMap<String, Fragment>,
    pub options: HashMap<String, String>,
}

#[derive(Debug, Deserialize)]
pub struct Fragment {
    pub start: String,
    pub end: String,
}

impl Suggestions {
    /// `suggestedLocales(country, current)`.
    pub fn suggested(&self, country: Option<&str>, current: &str) -> Vec<&str> {
        let country = country.unwrap_or_default().to_uppercase();
        let Some(list) = self.by_country.get(&country) else {
            return Vec::new();
        };
        if list.iter().any(|code| code == current) {
            return Vec::new();
        }
        list.iter()
            .map(String::as_str)
            .filter(|code| self.supported.iter().any(|s| s == code) && *code != current)
            .collect()
    }

    /// The card of components/language-suggestion.tsx for a page, or an empty string.
    pub fn render(&self, current: &str, path: &str, country: Option<&str>) -> String {
        let codes = self.suggested(country, current);
        let Some(fragment) = self.fragments.get(current) else {
            return String::new();
        };
        if codes.is_empty() {
            return String::new();
        }
        let bare = locale::bare_path(path);
        let mut html = fragment.start.clone();
        for code in codes {
            let Some(option) = self.options.get(code) else {
                continue;
            };
            let href = if code == locale::DEFAULT {
                bare.clone()
            } else if bare == "/" {
                format!("/{code}/")
            } else {
                format!("/{code}{bare}")
            };
            html.push_str(&option.replace("{{href}}", &escape_html(&href)));
        }
        html.push_str(&fragment.end);
        html
    }
}

pub fn escape_html(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for c in text.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(c),
        }
    }
    out
}

/// Replaces the content of `<kh-slot data-slot="name">...</kh-slot>`, optionally adding
/// attributes to the opening tag. The slot is left as is when the page does not have it.
pub fn fill_slot(html: &mut String, name: &str, attributes: &str, content: Option<&str>) {
    let open = format!("<kh-slot data-slot=\"{name}\"");
    let Some(start) = html.find(&open) else {
        return;
    };
    let Some(tag_end) = html[start..].find('>').map(|i| start + i) else {
        return;
    };
    if !attributes.is_empty() {
        html.insert_str(tag_end, attributes);
    }
    let tag_end = tag_end + attributes.len();
    if let Some(content) = content {
        let Some(close) = html[tag_end..].find("</kh-slot>").map(|i| tag_end + i) else {
            return;
        };
        html.replace_range(tag_end + 1..close, content);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_files() {
        assert_eq!(page_file("/").as_deref(), Some("index.html"));
        assert_eq!(page_file("/pricing").as_deref(), Some("pricing.html"));
        assert_eq!(
            page_file("/services/lxc-vps-hosting").as_deref(),
            Some("services/lxc-vps-hosting.html")
        );
        assert_eq!(page_file("/_not-found"), None);
        assert_eq!(page_file("/Pricing"), None);
        assert_eq!(page_file("/../etc"), None);
        assert_eq!(page_file("/a//b"), None);
        assert_eq!(page_file("/favicon.ico"), None);
    }

    #[test]
    fn fills_slots() {
        let mut html = String::from(
            "<p><kh-slot data-slot=\"a\">old</kh-slot><kh-slot data-slot=\"b\">keep</kh-slot></p>",
        );
        fill_slot(&mut html, "a", "", Some("new &amp; better"));
        fill_slot(&mut html, "b", " data-x=\"1\"", None);
        fill_slot(&mut html, "missing", "", Some("x"));
        assert_eq!(
            html,
            "<p><kh-slot data-slot=\"a\">new &amp; better</kh-slot><kh-slot data-slot=\"b\" data-x=\"1\">keep</kh-slot></p>"
        );
    }

    fn suggestions() -> Suggestions {
        serde_json::from_value(serde_json::json!({
            "cookie": "kh_lang_hint",
            "byCountry": {"BE": ["fr", "nl"], "CM": ["fr"], "XX": ["fr", "zz"]},
            "supported": ["en", "fr", "nl"],
            "fragments": {"en": {"start": "<aside>", "end": "</aside>"}, "fr": {"start": "<aside lang=fr>", "end": "</aside>"}},
            "options": {"fr": "<a href=\"{{href}}\">fr</a>", "nl": "<a href=\"{{href}}\">nl</a>", "en": "<a href=\"{{href}}\">en</a>"}
        }))
        .unwrap()
    }

    #[test]
    fn suggests_languages_of_the_country() {
        let data = suggestions();
        assert_eq!(data.suggested(Some("be"), "en"), vec!["fr", "nl"]);
        assert!(data.suggested(Some("BE"), "nl").is_empty());
        assert!(data.suggested(Some("US"), "en").is_empty());
        assert!(data.suggested(None, "en").is_empty());
        assert_eq!(data.suggested(Some("XX"), "en"), vec!["fr"]);
        assert_eq!(
            data.render("en", "/pricing", Some("BE")),
            "<aside><a href=\"/fr/pricing\">fr</a><a href=\"/nl/pricing\">nl</a></aside>"
        );
        assert_eq!(
            data.render("en", "/", Some("CM")),
            "<aside><a href=\"/fr/\">fr</a></aside>"
        );
        assert_eq!(data.render("en", "/", Some("US")), "");
    }
}

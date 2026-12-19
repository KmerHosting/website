//! Languages of the site: a port of `normalizeLocale` and `resolveLocale` from
//! `@kmerhosting/i18n` (v0.4.0), and of the locale prefix rules of proxy.ts and next.config.mjs.

pub const SUPPORTED: [&str; 26] = [
    "en", "fr", "es", "pt", "de", "zh-Hans", "zh-Hant", "ar", "hi", "bn", "id", "ja", "ru", "it", "ko", "tr",
    "vi", "ur", "nl", "pl", "fa", "ta", "te", "mr", "gu", "pa",
];

pub const DEFAULT: &str = "en";
pub const LOCALE_COOKIE: &str = "kh_locale";

fn supported(value: &str) -> Option<&'static str> {
    SUPPORTED.iter().copied().find(|locale| *locale == value)
}

/// `normalizeLocale`: exact code, then the legacy Chinese aliases, then the language part.
pub fn normalize(value: &str) -> Option<&'static str> {
    let raw = value.trim();
    if let Some(locale) = supported(raw) {
        return Some(locale);
    }
    let lower = raw.to_lowercase();
    if matches!(lower.as_str(), "zh-tw" | "zh-hk" | "zh-mo" | "zh-hant")
        || lower.starts_with("zh-hant-")
        || lower.starts_with("zh_hant")
    {
        return Some("zh-Hant");
    }
    if matches!(lower.as_str(), "zh" | "zh-cn" | "zh-sg" | "zh-hans")
        || lower.starts_with("zh-hans-")
        || lower.starts_with("zh_hans")
    {
        return Some("zh-Hans");
    }
    let language = lower.split(['-', '_']).next().unwrap_or_default();
    supported(language)
}

/// The language of a request without a locale prefix: `resolveLocale(cookieLocale, accept)` as
/// proxy.ts calls it. The `kh_locale` cookie wins, then the first language of `Accept-Language`
/// that the site has (quality values are ignored, as in the original), then English.
pub fn resolve(cookie: Option<&str>, accept_language: Option<&str>) -> &'static str {
    if let Some(locale) = cookie.and_then(normalize) {
        return locale;
    }
    accept_language
        .into_iter()
        .flat_map(|header| header.split(','))
        .filter_map(|item| normalize(item.split(';').next().unwrap_or_default()))
        .next()
        .unwrap_or(DEFAULT)
}

/// proxy.ts `localePattern`: the first path segment is a locale code, case included.
pub fn exact_prefix(path: &str) -> Option<&'static str> {
    let segment = first_segment(path)?;
    supported(segment)
}

/// next.config.mjs rewrite `/:locale(...)/:path*` -> `/:path*`. Next.js matches it without regard
/// to case (`/FR/pricing` shows the pricing page). Returns the path without its prefix, `/` for a
/// bare prefix, or `None` when the path has no locale prefix.
pub fn strip_prefix(path: &str) -> Option<&str> {
    let segment = first_segment(path)?;
    if !SUPPORTED
        .iter()
        .any(|locale| locale.eq_ignore_ascii_case(segment))
    {
        return None;
    }
    let rest = &path[1 + segment.len()..];
    Some(if rest.is_empty() { "/" } else { rest })
}

/// The path without its locale, as the language suggestion links compute it
/// (components/language-suggestion.tsx: a first segment that `normalizeLocale` accepts).
pub fn bare_path(path: &str) -> String {
    let mut segments = path.split('/');
    segments.next();
    match segments.next() {
        Some(first) if normalize(first).is_some() => {
            format!("/{}", segments.collect::<Vec<_>>().join("/"))
        }
        _ => path.to_string(),
    }
}

fn first_segment(path: &str) -> Option<&str> {
    let rest = path.strip_prefix('/')?;
    let segment = rest.split('/').next().unwrap_or_default();
    (!segment.is_empty()).then_some(segment)
}

pub fn is_rtl(locale: &str) -> bool {
    matches!(locale, "ar" | "fa" | "ur")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_like_the_i18n_package() {
        assert_eq!(normalize("fr"), Some("fr"));
        assert_eq!(normalize(" fr-CA "), Some("fr"));
        assert_eq!(normalize("pt_BR"), Some("pt"));
        assert_eq!(normalize("zh-CN"), Some("zh-Hans"));
        assert_eq!(normalize("zh"), Some("zh-Hans"));
        assert_eq!(normalize("zh-Hans"), Some("zh-Hans"));
        assert_eq!(normalize("zh-hans"), Some("zh-Hans"));
        assert_eq!(normalize("zh-Hans-CN"), Some("zh-Hans"));
        assert_eq!(normalize("zh-TW"), Some("zh-Hant"));
        assert_eq!(normalize("zh-HK"), Some("zh-Hant"));
        assert_eq!(normalize("zh-MO"), Some("zh-Hant"));
        assert_eq!(normalize("ZH-TW"), Some("zh-Hant"));
        assert_eq!(normalize("zh-Hant"), Some("zh-Hant"));
        assert_eq!(normalize("zh-Hant-HK"), Some("zh-Hant"));
        assert_eq!(normalize("zh_Hant_TW"), Some("zh-Hant"));
        assert_eq!(normalize("zh-SG"), Some("zh-Hans"));
        assert_eq!(normalize("*"), None);
        assert_eq!(normalize(""), None);
        assert_eq!(normalize("xx"), None);
    }

    #[test]
    fn resolves_cookie_then_accept_language() {
        assert_eq!(resolve(Some("de"), Some("fr-FR,fr;q=0.9")), "de");
        assert_eq!(resolve(Some("nope"), Some("fr-FR,fr;q=0.9")), "fr");
        assert_eq!(resolve(None, Some("xx, *;q=0.5, es;q=0.1")), "es");
        assert_eq!(resolve(None, Some("en-US,fr")), "en");
        assert_eq!(resolve(None, None), "en");
    }

    #[test]
    fn resolves_chinese_variants_from_accept_language() {
        assert_eq!(resolve(None, Some("zh-TW,zh;q=0.9,en;q=0.8")), "zh-Hant");
        assert_eq!(resolve(None, Some("zh-HK")), "zh-Hant");
        assert_eq!(resolve(None, Some("zh-CN,zh;q=0.9")), "zh-Hans");
        assert_eq!(resolve(Some("zh-Hant"), Some("fr")), "zh-Hant");
    }

    #[test]
    fn locale_prefixes() {
        assert_eq!(exact_prefix("/fr/pricing"), Some("fr"));
        assert_eq!(exact_prefix("/fr"), Some("fr"));
        assert_eq!(exact_prefix("/FR/pricing"), None);
        assert_eq!(exact_prefix("/france"), None);
        assert_eq!(exact_prefix("/"), None);
        assert_eq!(strip_prefix("/FR/pricing"), Some("/pricing"));
        assert_eq!(strip_prefix("/zh-hans"), Some("/"));
        assert_eq!(strip_prefix("/zh-hant/pricing"), Some("/pricing"));
        assert_eq!(exact_prefix("/zh-Hant/pricing"), Some("zh-Hant"));
        assert_eq!(strip_prefix("/fr/"), Some("/"));
        assert_eq!(strip_prefix("/pricing"), None);
        assert_eq!(bare_path("/fr/services/x"), "/services/x");
        assert_eq!(bare_path("/fr"), "/");
        assert_eq!(bare_path("/pricing"), "/pricing");
        assert_eq!(bare_path("/"), "/");
    }
}

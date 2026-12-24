//! Pages as Markdown for AI agents that ask for it (`Accept: text/markdown`). Browsers never send
//! that type, so they keep getting HTML at the same address.

use htmd::HtmlToMarkdown;

const SITE: &str = "https://kmerhosting.com";

/// True when the request asks for Markdown and does not refuse it with `q=0`.
pub fn wanted(accept: Option<&str>) -> bool {
    accept.is_some_and(|accept| {
        accept.split(',').any(|entry| {
            let mut parts = entry.split(';').map(str::trim);
            let named = parts
                .next()
                .is_some_and(|kind| kind.eq_ignore_ascii_case("text/markdown"));
            let refused = parts.any(|part| {
                part.strip_prefix("q=")
                    .and_then(|q| q.parse::<f32>().ok())
                    .is_some_and(|q| q <= 0.0)
            });
            named && !refused
        })
    })
}

/// The main part of a page, without menus, footer, scripts and buttons. `None` when the page has
/// no main part or cannot be converted; the caller then sends the HTML.
pub fn from_page(html: &str) -> Option<String> {
    let start = html.find("<main")?;
    let end = start + html[start..].find("</main>")? + "</main>".len();
    let body = HtmlToMarkdown::builder()
        .skip_tags(vec![
            "script", "style", "svg", "button", "noscript", "template", "img", "form",
        ])
        .build()
        .convert(&html[start..end])
        .ok()?;
    // Prices stay plain: the converter writes `\$1`.
    let body = body
        .trim()
        .replace("](/", &format!("]({SITE}/"))
        .replace("\\$", "$")
        // A clickable card keeps its line breaks as codes: put it on one line, one card per paragraph.
        .replace("&#10;", " ")
        .replace(")[", ")\n\n[")
        .lines()
        .map(|line| match line.starts_with('[') {
            true => line.split_whitespace().collect::<Vec<_>>().join(" "),
            false => line.trim_end().to_string(),
        })
        .collect::<Vec<_>>()
        .join("\n");
    (!body.is_empty())
        .then(|| format!("{body}\n\n---\n\nAll pages for AI assistants: {SITE}/llms.txt\n"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_agents_that_ask_get_markdown() {
        assert!(wanted(Some("text/markdown")));
        assert!(wanted(Some("text/markdown;q=0.9, text/html;q=0.8")));
        assert!(!wanted(Some("text/markdown;q=0, text/html")));
        assert!(!wanted(Some("text/html,application/xhtml+xml,*/*;q=0.8")));
        assert!(!wanted(None));
    }

    #[test]
    fn keeps_the_text_and_drops_the_rest() {
        let page = r#"<nav>Menu</nav><main id="main-content"><h1>Pricing</h1><script>x()</script><p>From <a href="/pricing">$1</a></p><button>Buy</button></main><footer>End</footer>"#;
        let text = from_page(page).unwrap();
        assert!(text.contains("# Pricing"));
        assert!(text.contains("[$1](https://kmerhosting.com/pricing)"));
        for gone in ["Menu", "x()", "Buy", "End", "<"] {
            assert!(!text.contains(gone), "{gone}");
        }
        assert_eq!(from_page("<p>No main part</p>"), None);
        let cards =
            r#"<main><a href="/a"><h3>.com</h3><p>Good</p></a><a href="/b"><p>Two</p></a></main>"#;
        let text = from_page(cards).unwrap();
        assert!(!text.contains("&#10;"), "{text}");
        assert!(text.contains("](https://kmerhosting.com/a)\n\n["), "{text}");
    }
}

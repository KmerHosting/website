//! Public files that tell AI agents what KmerHosting offers and how a customer gives them access.
//! They only describe services that exist: the REST API, the domain search and the MCP server.

use axum::http::HeaderValue;

/// Sent with every page (RFC 8288), so an agent finds the files from any address.
pub const LINK: HeaderValue = HeaderValue::from_static(
    r#"</.well-known/api-catalog>; rel="api-catalog", </.well-known/ai-catalog.json>; rel="ai-catalog", <https://api.kmerhosting.com/openapi.json>; rel="service-desc"; type="application/json", <https://kmerhosting.com/docs/developer/overview>; rel="service-doc"; type="text/html", </llms.txt>; rel="describedby"; type="text/plain""#,
);

const MARKDOWN: &str = "text/markdown; charset=utf-8";

/// The body and content type of an agent file.
pub fn file(path: &str) -> Option<(&'static str, &'static str)> {
    Some(match path {
        "/.well-known/api-catalog" => (
            include_str!("../agents/api-catalog.json"),
            "application/linkset+json",
        ),
        "/.well-known/ai-catalog.json" => (
            include_str!("../agents/ai-catalog.json"),
            "application/json",
        ),
        "/.well-known/mcp-server-card" => (
            include_str!("../agents/mcp-server-card.json"),
            "application/mcp-server-card+json",
        ),
        "/.well-known/agent-skills/index.json" => {
            (include_str!("../agents/skills.json"), "application/json")
        }
        "/.well-known/agent-skills/kmerhosting/SKILL.md" => {
            (include_str!("../agents/SKILL.md"), MARKDOWN)
        }
        "/auth.md" => (include_str!("../agents/auth.md"), MARKDOWN),
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use sha2::{Digest, Sha256};

    #[test]
    fn files_are_valid() {
        for path in [
            "/.well-known/api-catalog",
            "/.well-known/ai-catalog.json",
            "/.well-known/mcp-server-card",
            "/.well-known/agent-skills/index.json",
        ] {
            let (body, _) = file(path).unwrap();
            assert!(
                serde_json::from_str::<serde_json::Value>(body).is_ok(),
                "{path}"
            );
        }
        assert!(
            file("/auth.md")
                .unwrap()
                .0
                .starts_with("# KmerHosting auth.md")
        );
        assert!(file("/.well-known/security.txt").is_none());
    }

    /// Agents refuse a skill whose digest is wrong: update skills.json with SKILL.md.
    #[test]
    fn skill_digest_matches() {
        let index: serde_json::Value =
            serde_json::from_str(include_str!("../agents/skills.json")).unwrap();
        let digest: String = Sha256::digest(include_bytes!("../agents/SKILL.md"))
            .iter()
            .map(|byte| format!("{byte:02x}"))
            .collect();
        assert_eq!(index["skills"][0]["digest"], format!("sha256:{digest}"));
    }
}

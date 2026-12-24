# KmerHosting auth.md

For AI agents that act for a KmerHosting customer. Only the customer can give access, and they can remove it at any time in the KmerHosting Dashboard.

## No sign-in needed

- Website and prices: https://kmerhosting.com/llms.txt
- Domain availability: `GET https://api.kmerhosting.com/api/domain-search?domain=example.com`
- API description: https://api.kmerhosting.com/openapi.json

## Recommended: OAuth with the MCP server

Resource: `https://mcp.kmerhosting.com/mcp`

1. Read `https://mcp.kmerhosting.com/.well-known/oauth-protected-resource` and `https://mcp.kmerhosting.com/.well-known/oauth-authorization-server`.
2. Register your client: `POST https://mcp.kmerhosting.com/oauth/register` (dynamic client registration).
3. Send the customer to `https://dash.kmerhosting.com/oauth/authorize` with PKCE (`S256`). They sign in, or create an account, and approve the scopes.
4. Exchange the code at `https://mcp.kmerhosting.com/oauth/token`. Renew it with the refresh token.
5. Send `Authorization: Bearer <token>` with each request.
6. When you have finished, revoke the token at `https://mcp.kmerhosting.com/oauth/revoke`.

Supported grants: `authorization_code`, `refresh_token`. An agent cannot create an account or get access without the customer.

## REST API: API key

The customer creates a key in the Dashboard under Developers > API keys, with an end date and the scopes they choose. Send it as `Authorization: Bearer <key>` to `https://api.kmerhosting.com`. Scopes: https://kmerhosting.com/docs/developer/api-keys

## Rules

- Ask for the fewest scopes that the task needs. New access should start with the read scopes.
- Orders, deletions, reinstallations and password changes need the customer's clear confirmation.
- Keep tokens and keys out of chats, logs and screenshots.
- On HTTP 429, wait for the time in `Retry-After`.

Help: support@kmerhosting.com

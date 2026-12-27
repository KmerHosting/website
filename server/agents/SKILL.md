---
name: kmerhosting
description: Check domain names, read KmerHosting plans and prices, and manage a customer's KmerHosting services (VPS, shared hosting, domains, email) with their permission.
---

# Use KmerHosting

KmerHosting is a cloud computing and web hosting company. All prices are in USD.

## Without an account

- Plans, prices and rules: read https://kmerhosting.com/llms.txt
- Services and their availability as JSON: `GET https://kmerhosting.com/api/v1/catalog/offers`
- Is a domain name free? `GET https://api.kmerhosting.com/api/domain-search?domain=example.com` (up to 20 names with `domains=a.com,b.org`)
- Any page of https://kmerhosting.com as Markdown: send `Accept: text/markdown`

To order, send the customer to https://dash.kmerhosting.com (hosting, domains, email) or https://lxc.kmerhosting.com/deploy (VPS). They sign in and pay there.

## With the customer's permission

Connect to the MCP server at https://mcp.kmerhosting.com/mcp. It uses OAuth 2.1 with PKCE; the customer signs in and chooses what you may do. See https://kmerhosting.com/auth.md for the steps, or for API keys.

## Rules

- Ask for the fewest scopes that the task needs.
- Ask the customer before anything that costs money, erases data, or changes a password.
- Never print passwords, panel links, terminal tickets or API keys.
- Prices and availability change: read them again instead of using old values.

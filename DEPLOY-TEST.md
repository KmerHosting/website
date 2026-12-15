# Test deployment: website-test.kmerhosting.com

A copy of the public website on its own domain, next to production, to check the Rust port
before the switch. It reads the production catalog and status from Supabase and is kept out of
search engines.

## Rules

- Never stop, restart, edit or replace `kmerhosting.com.service`, its auto-deploy unit, `/var/lib/kmerhosting.com`, its nginx site or its certificate. Everything here is new.
- Never change Supabase (no migration, function deploy, secret or setting).
- Do not install `auto-deploy.sh` for the test copy.
- Run `nginx -t` before every `systemctl reload nginx`; if it fails, remove the new site and stop.

## Layout

| What | Where |
| --- | --- |
| Checkout and pages | `/opt/kmerhosting-test/website-rust` (pages in `web/dist`) |
| Binary | `/opt/kmerhosting-test/bin/kmerhosting-website` |
| Unit | `kmerhosting-website-test.service` ([deploy/test/](deploy/test/kmerhosting-website-test.service)) |
| Port | `127.0.0.1:15555`; check it is free with `ss -ltn` |
| nginx | [deploy/test/website-test.kmerhosting.com.conf](deploy/test/website-test.kmerhosting.com.conf) |
| Health | `curl -fsS https://website-test.kmerhosting.com/api/health` |

## Requirements

- DNS: `website-test.kmerhosting.com` points to this server.
- Rust stable (1.85 or later) and Bun 1.4 or later.
- The pages are rendered at build time (25 languages, about 1,350 pages, and the pages that
  change when Free Hosting or Free VPS closes) with the live catalog, and the server reads the
  catalog again every 10 minutes, so this server needs to reach `igihzeyfgwhnuiflamvn.supabase.co`.

## Build

```sh
git clone https://github.com/KmerHosting/website-rust /opt/kmerhosting-test/website-rust
cd /opt/kmerhosting-test/website-rust/web
bun install --frozen-lockfile
NEXT_PUBLIC_SUPABASE_URL=https://website-test.kmerhosting.com/supabase bun run build
cd ../server
cargo build --release --locked
install -D -m 0755 target/release/kmerhosting-website /opt/kmerhosting-test/bin/kmerhosting-website
```

`NEXT_PUBLIC_SUPABASE_URL` sends the forms through this host's `/supabase/` (see below). The
running server follows the live catalog by itself: it serves the pages for the current
availability of Free Hosting and Free VPS, and the pricing blocks show a price changed since the
build. `curl -fsS http://127.0.0.1:15555/api/live-catalog` shows what it read.

## Install

```sh
certbot certonly --nginx -d website-test.kmerhosting.com
cp deploy/test/website-test.kmerhosting.com.conf /etc/nginx/sites-available/
ln -s /etc/nginx/sites-available/website-test.kmerhosting.com.conf /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
cp deploy/test/kmerhosting-website-test.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now kmerhosting-website-test
curl -fsS http://127.0.0.1:15555/api/health
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:15555/en   # 200
curl -fsS https://website-test.kmerhosting.com/robots.txt   # Disallow: /
```

## Update

```sh
cd /opt/kmerhosting-test/website-rust && git pull --ff-only
# then the Build section again, and:
systemctl restart kmerhosting-website-test
```

## Why `/supabase/`

The waitlist, affiliate and partner Edge Functions answer browsers only from `kmerhosting.com`.
The test build posts to `website-test.kmerhosting.com/supabase/`, and nginx forwards to the
production project with `Origin: https://kmerhosting.com`, so no function needs a change.

## What is still real

- Waitlist, affiliate and partner forms are real: they store the entry and email the team and
  the person. Use your own address, or skip them.
- Order, sign-in and account links open the production dashboard (`dash.kmerhosting.com`).
- Domain searches use the production public search API and count toward its rate limit.

No Supabase or Cloudflare setting is needed for this copy.

## Remove

```sh
systemctl disable --now kmerhosting-website-test
rm /etc/systemd/system/kmerhosting-website-test.service /etc/nginx/sites-enabled/website-test.kmerhosting.com.conf
nginx -t && systemctl reload nginx && systemctl daemon-reload
```

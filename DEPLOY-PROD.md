# Production: kmerhosting.com

> **New server from zero:** follow `NEW-SERVER.md` in the private `KmerHosting/kmerhosting-supabase`
> (what runs where, ports, DNS, values to copy, final checks). This file describes the server as it
> runs now and how to update it.

The website runs as one static binary with its built pages under systemd; nginx keeps TLS and
proxies `kmerhosting.com` and `www.kmerhosting.com` to it. The Next.js server it replaced (switch of
2026-12-15) has been removed. Supabase is not changed. Run everything as root.

## Production layout

| | |
| --- | --- |
| Unit | `kmerhosting.com.service` (user `kh-website`) |
| Port | `127.0.0.1:25555` (nginx `kmerhosting.com`, `www` → 25555) |
| Live release | `/var/lib/kmerhosting.com/current` → `releases/<tag>` (`bin/kmerhosting-website`, `web/dist`) |
| Settings | optional `/etc/kmerhosting.com/website.env` |
| Releases | `/var/lib/kmerhosting.com/releases` (last three) |
| Health | `GET /api/health` |

## Environment

The server reads only these variables. None is secret.

| Variable | Value | New? |
| --- | --- | --- |
| `HOST`, `PORT` | `127.0.0.1`, `25555` | same names |
| `WEB_DIST` | path of the built pages | new |
| `RUST_LOG` | `info` | new |
| `PLATFORM_STATUS_URL` | optional, defaults to the `dashboard-platform-status` function | new, optional |
| `LIVE_CATALOG_URL` | optional, defaults to the `dashboard-public-catalog` function | new, optional |
| `BLOG_INDEX_URL` | optional, defaults to the public article index of the blog on the same host; `off` never asks | new, optional |
| `CLICKS_INGEST_SECRET` | secret of the `site-clicks-ingest` function (`SITE_CLICKS_SECRET` there). It carries the usage statistics, the abuse reports and the migration requests, and the key of the `kh_consent` cookie is derived from it: without it no privacy choice can be saved and everything optional stays off | needed in production |
| `CLICKS_INGEST_URL` | optional, defaults to the `site-clicks-ingest` function | new, optional |

Build time: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` keep their names and
default to the production values, so the production build sets neither. Every other variable of
the Next.js unit is unused.

## Update from a GitHub release

Each release that Release Please publishes gets a static build attached by GitHub Actions
(`artifacts.yml`). The server only downloads it: no compiler, no checkout, no token (public
repository). No timer is enabled: each release is installed by hand, one service at a time
(replace `vX.Y.Z` with the tag):

```sh
install -d -m 0700 /root/kh-release && cd /root/kh-release
raw=https://raw.githubusercontent.com/KmerHosting/website/vX.Y.Z/deploy
curl -fsSLo release-deploy.sh "$raw/release-deploy.sh" && chmod 0700 release-deploy.sh
curl -fsSLO "$raw/kmerhosting.com.release.env"
./release-deploy.sh /root/kh-release/kmerhosting.com.release.env vX.Y.Z
```

The script checks the SHA-256 of the download, unpacks the release and points the `current` symlink at it, restarts `kmerhosting.com.service` and checks
`http://127.0.0.1:25555/api/health`; a release whose health check fails is switched back at once. Then run the checks
of `.github/smoke-checks.txt` (or the Smoke workflow). It keeps the last three releases in
`/var/lib/kmerhosting.com/releases`.

## Rollback

```sh
ls /var/lib/kmerhosting.com/releases                      # pick the previous tag
ln -sfn /var/lib/kmerhosting.com/releases/<previous-tag> /var/lib/kmerhosting.com/current
systemctl restart kmerhosting.com && curl -fsS http://127.0.0.1:25555/api/health
```

## Automatic updates (optional)

```sh
cd /var/lib/kmerhosting.com/current    # holds deploy/
install -d -m 0755 /etc/kmerhosting
install -m 0755 deploy/release-deploy.sh /usr/local/sbin/kh-release-deploy
install -m 0644 deploy/kmerhosting.com.release.env /etc/kmerhosting/
install -m 0644 deploy/systemd/kmerhosting.com-release-deploy.service deploy/systemd/kmerhosting.com-release-deploy.timer /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now kmerhosting.com-release-deploy.timer
systemctl start kmerhosting.com-release-deploy && journalctl -u kmerhosting.com-release-deploy -n 20 --no-pager
```

Check the paths in `/etc/kmerhosting/kmerhosting.com.release.env` against the server first. To retry a release
that failed here, add `KH_FORCE=1` in front of the command. To pause updates:
`systemctl disable --now kmerhosting.com-release-deploy.timer`.

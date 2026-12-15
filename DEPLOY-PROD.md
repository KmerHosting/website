# Production cutover: kmerhosting.com

Moves `kmerhosting.com` from the Next.js server to the Rust server with no downtime. The Rust
server starts next to the running site, nginx switches to it only after the health checks pass,
and the Next.js server keeps running so one nginx reload rolls back.

Supabase is not changed. Run everything as root on the production server.

## What changes

| | Next.js (now) | Rust (during cutover) |
| --- | --- | --- |
| Unit | `kmerhosting.com.service` | `kmerhosting.com-rust.service` |
| Port | `127.0.0.1:5555` | `127.0.0.1:25555` |
| Code | `/opt/kmerhosting.com` | `/opt/kmerhosting.com-rust` |
| Release | `.next` | `/var/lib/kmerhosting.com-rust/current` (binary and `web/dist`) |
| Health | | `GET /api/health` |

## Environment

The server reads only these variables. None is secret.

| Variable | Value | New? |
| --- | --- | --- |
| `HOST`, `PORT` | `127.0.0.1`, `25555` (later `5555`) | same names |
| `WEB_DIST` | path of the built pages | new |
| `RUST_LOG` | `info` | new |
| `PLATFORM_STATUS_URL` | optional, defaults to the `dashboard-platform-status` function | new, optional |
| `LIVE_CATALOG_URL` | optional, defaults to the `dashboard-public-catalog` function | new, optional |

Build time: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` keep their names and
default to the production values, so the production build sets neither. Every other variable of
the Next.js unit is unused.

## 1. Build next to production

The commands use `kmerhosting`, the account of the Next.js unit. Check it first and replace it
everywhere below (and in the unit) if it differs:

```sh
systemctl show kmerhosting.com.service -p User -p Group
```

```sh
git clone https://github.com/KmerHosting/website-rust /opt/kmerhosting.com-rust
chown -R kmerhosting:kmerhosting /opt/kmerhosting.com-rust
cd /opt/kmerhosting.com-rust
sha=$(git rev-parse --short=12 HEAD)
runuser -u kmerhosting -- bash -lc 'cd web && bun install --frozen-lockfile && bun run build'
runuser -u kmerhosting -- bash -lc 'cd server && cargo build --release --locked'
install -d /var/lib/kmerhosting.com-rust/releases/$sha/bin
install -m 0755 server/target/release/kmerhosting-website /var/lib/kmerhosting.com-rust/releases/$sha/bin/
install -d /var/lib/kmerhosting.com-rust/releases/$sha/web
cp -a web/dist /var/lib/kmerhosting.com-rust/releases/$sha/web/dist
ln -sfn /var/lib/kmerhosting.com-rust/releases/$sha /var/lib/kmerhosting.com-rust/current
```

The build needs Rust 1.85+ and Bun 1.4+ and reaches Supabase for the live catalog.

## 2. Start it on port 25555

```sh
sed -e 's#/var/lib/kmerhosting.com/current#/var/lib/kmerhosting.com-rust/current#g' \
    -e 's#Environment=PORT=5555#Environment=PORT=25555#' \
    -e 's#ReadOnlyPaths=/var/lib/kmerhosting.com#ReadOnlyPaths=/var/lib/kmerhosting.com-rust#' \
    -e 's#Description=.*#Description=kmerhosting.com website (Rust, cutover)#' \
    deploy/systemd/kmerhosting.com.service > /etc/systemd/system/kmerhosting.com-rust.service
systemctl daemon-reload && systemctl enable --now kmerhosting.com-rust
```

## 3. Health checks (all must pass)

```sh
curl -fsS http://127.0.0.1:25555/api/health
for p in / /en /fr /en/pricing /robots.txt /sitemap.xml /llms.txt; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:25555$p)" "$p"
done                                   # 200 or 30x for every line
curl -fsS http://127.0.0.1:25555/api/live-catalog | head -c 300   # live prices read
journalctl -u kmerhosting.com-rust -n 50 --no-pager                 # no ERROR
```

## 4. Switch nginx

```sh
site=$(grep -rl 'proxy_pass http://127.0.0.1:5555' /etc/nginx/sites-enabled/ | head -n1); echo "$site"
cp -a "$(readlink -f "$site")" /root/kmerhosting.com.nginx.before-rust
sed -i 's#proxy_pass http://127.0.0.1:5555#proxy_pass http://127.0.0.1:25555#g' "$(readlink -f "$site")"
nginx -t && systemctl reload nginx
curl -fsS https://kmerhosting.com/api/health
```

Then open the site in a browser (a few languages, pricing, a product page, the waitlist form) and
watch `journalctl -fu kmerhosting.com-rust` for 15 minutes.

## Rollback (seconds)

```sh
cp -a /root/kmerhosting.com.nginx.before-rust "$(readlink -f "$site")"
nginx -t && systemctl reload nginx
```

The Next.js unit never stopped, so it answers at once.

## 5. Finish (after 48 hours without problems)

Stop the old server and move the Rust server to the usual name, port and auto-deploy layout of
[deploy/](deploy/) (a restart of a few seconds):

```sh
systemctl disable --now kmerhosting.com.service           # Next.js
cp -a /etc/systemd/system/kmerhosting.com.service /root/kmerhosting.com.service.next   # to restart it later if needed
mv /opt/kmerhosting.com /opt/kmerhosting.com-next && mv /opt/kmerhosting.com-rust /opt/kmerhosting.com
install -m 0644 deploy/systemd/kmerhosting.com.service deploy/systemd/kmerhosting.com-auto-deploy.service /etc/systemd/system/
install -m 0755 deploy/kmerhosting.com-deploy /usr/local/sbin/kmerhosting.com-deploy
systemctl daemon-reload && systemctl start kmerhosting.com-auto-deploy.service   # builds into /var/lib/kmerhosting.com, starts on 5555
curl -fsS http://127.0.0.1:5555/api/health
sed -i 's#proxy_pass http://127.0.0.1:25555#proxy_pass http://127.0.0.1:5555#g' "$(readlink -f "$site")"
nginx -t && systemctl reload nginx && systemctl disable --now kmerhosting.com-rust
```

Releases then deploy as before: the "Deploy website release" workflow (manual until you add the
`release: published` trigger back, see the comment in `.github/workflows/deploy.yml`).

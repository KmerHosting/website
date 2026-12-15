# Production cutover: kmerhosting.com

> **New server from zero:** follow `NEW-SERVER.md` in the private `KmerHosting/kmerhosting-supabase`
> (what runs where, ports, DNS, values to copy, final checks). This file covers the switch on the
> current server.

Moves `kmerhosting.com` from the Next.js server to the Rust server with no downtime. The Rust
server starts next to the running site, nginx switches to it only after the health checks pass,
and the Next.js server keeps running so one nginx reload rolls back.

Supabase is not changed. Run everything as root on the production server.

## What changes

| | Next.js (now) | Rust (during cutover) |
| --- | --- | --- |
| Unit | `kmerhosting.com.service` | `kmerhosting.com-rust.service` |
| Port | `127.0.0.1:5555` | `127.0.0.1:25555` |
| Code | `/opt/kmerhosting.com` | none on the server (a GitHub release, or a build from host77) |
| Release | `.next` | `/var/lib/kmerhosting.com-rust/current` → `releases/<tag>` (binary and `web/dist`) |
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

## 1. Get the build

Production has no compiler and needs none.

**From a GitHub release** (static binary and the prerendered pages, built with the production
defaults):

```sh
cd "$(mktemp -d)"
base=https://github.com/KmerHosting/website-rust/releases/latest/download   # or .../releases/download/<tag>
curl -fsSLO "$base/kmerhosting-website-x86_64-linux.tar.gz" && curl -fsSLO "$base/kmerhosting-website-x86_64-linux.tar.gz.sha256"
sha256sum -c kmerhosting-website-x86_64-linux.tar.gz.sha256
tag=$(tar -xzOf kmerhosting-website-x86_64-linux.tar.gz ./VERSION); rel=/var/lib/kmerhosting.com-rust/releases/$tag
install -d "$rel" && tar -xzf kmerhosting-website-x86_64-linux.tar.gz -C "$rel" && chmod -R a+rX "$rel"
ln -sfn "$rel" /var/lib/kmerhosting.com-rust/current
echo "$tag" > /var/lib/kmerhosting.com-rust/releases/.deployed-tag
```

**Or from the build host** (host77), if no release is published yet:

```sh
# On host77:
git clone https://github.com/KmerHosting/website-rust && cd website-rust
(cd web && bun install --frozen-lockfile && bun run build)       # reaches Supabase for the live catalog
(cd server && cargo build --release --locked)
sha=$(git rev-parse --short=12 HEAD); stage=$(mktemp -d)/$sha
install -D -m 0755 server/target/release/kmerhosting-website "$stage/bin/kmerhosting-website"
install -d "$stage/web" && cp -a web/dist "$stage/web/dist" && cp -a deploy "$stage/"
scp -r "$stage" root@PRODUCTION:/var/lib/kmerhosting.com-rust/releases/
# On production:
ln -sfn /var/lib/kmerhosting.com-rust/releases/<sha> /var/lib/kmerhosting.com-rust/current
```

A glibc build from host77 runs on production when host77's Ubuntu is not newer
(`ldd --version | head -n1` on both). The release build is static and runs anywhere.

## 2. Start it on port 25555

The Rust service reuses the account of the Next.js unit (on production: `kh-website`).

```sh
svc_user=$(systemctl show -p User --value kmerhosting.com.service); echo "${svc_user:?the old unit has no User=}"
svc_group=$(systemctl show -p Group --value kmerhosting.com.service); svc_group=${svc_group:-$svc_user}
sed -e 's#/var/lib/kmerhosting.com/current#/var/lib/kmerhosting.com-rust/current#g' \
    -e 's#Environment=PORT=5555#Environment=PORT=25555#' \
    -e 's#ReadOnlyPaths=/var/lib/kmerhosting.com#ReadOnlyPaths=/var/lib/kmerhosting.com-rust#' \
    -e "s#^User=.*#User=$svc_user#" -e "s#^Group=.*#Group=$svc_group#" \
    -e 's#Description=.*#Description=kmerhosting.com website (Rust, cutover)#' \
    /var/lib/kmerhosting.com-rust/current/deploy/systemd/kmerhosting.com.service > /etc/systemd/system/kmerhosting.com-rust.service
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
site=$(grep -Rl 'proxy_pass http://127.0.0.1:5555' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ | head -n1); echo "$site"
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

Stop the Next.js server and give its unit name and port to the Rust server (a restart of a few
seconds). The release folder stays where it is.

```sh
systemctl disable --now kmerhosting.com.service           # Next.js, frees port 5555
cp -a /etc/systemd/system/kmerhosting.com.service /root/kmerhosting.com.service.next   # to restart it later if needed
sed -e 's#Environment=PORT=25555#Environment=PORT=5555#' -e 's# (Rust, cutover)##' \
    /etc/systemd/system/kmerhosting.com-rust.service > /etc/systemd/system/kmerhosting.com.service
systemctl daemon-reload && systemctl enable --now kmerhosting.com.service
curl -fsS http://127.0.0.1:5555/api/health
site=$(grep -Rl 'proxy_pass http://127.0.0.1:25555' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ | head -n1)
sed -i 's#proxy_pass http://127.0.0.1:25555#proxy_pass http://127.0.0.1:5555#g' "$(readlink -f "$site")"
nginx -t && systemctl reload nginx && systemctl disable --now kmerhosting.com-rust
mv /opt/kmerhosting.com /opt/kmerhosting.com-next          # the Next.js checkout, kept aside
```

## Updates from GitHub releases (after the finish)

Each release that Release Please publishes gets a static build attached by GitHub Actions
(`artifacts.yml`). The server only downloads it: no compiler, no checkout, no token (public
repository). The timer checks every five minutes; a release whose health check fails is switched
back at once and not retried.

```sh
cd /var/lib/kmerhosting.com-rust/current                         # the unpacked release (or a checkout) that holds deploy/
install -d -m 0755 /etc/kmerhosting
install -m 0755 deploy/release-deploy.sh /usr/local/sbin/kh-release-deploy
install -m 0644 deploy/kmerhosting.com.release.env /etc/kmerhosting/
install -m 0644 deploy/systemd/kmerhosting.com-release-deploy.service deploy/systemd/kmerhosting.com-release-deploy.timer /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now kmerhosting.com-release-deploy.timer
systemctl start kmerhosting.com-release-deploy && journalctl -u kmerhosting.com-release-deploy -n 20 --no-pager
```

Check the paths in `/etc/kmerhosting/kmerhosting.com.release.env` against the server first. To install a
given release by hand: `kh-release-deploy /etc/kmerhosting/kmerhosting.com.release.env v1.2.3`; to retry a
release that failed here: add `KH_FORCE=1` in front. To pause updates:
`systemctl disable --now kmerhosting.com-release-deploy.timer`.

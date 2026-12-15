#!/usr/bin/env bash
# Builds the commit checked out in /opt/kmerhosting.com into its own release directory, switches
# /var/lib/kmerhosting.com/current to it and restarts the server. The running site keeps serving
# the previous release until the switch, so a build never takes it down; a failed build changes
# nothing. Run by kmerhosting.com-auto-deploy.service.
set -Eeuo pipefail

repo=/opt/kmerhosting.com
state=/var/lib/kmerhosting.com
user="${KH_BUILD_USER:-kmerhosting}"
releases="$state/releases"
cd "$repo"

sha="$(git rev-parse HEAD)"
release="$releases/$sha"
echo "Building $sha"

install -d -o "$user" -g "$user" "$state" "$releases" "$state/cargo-target"
if [ -e "$release" ]; then
  git worktree remove --force "$release" 2>/dev/null || rm -rf "$release"
fi
git worktree prune
git worktree add --detach "$release" "$sha"
chown -R "$user:$user" "$release"

as_user() { runuser -u "$user" -- env HOME="$(getent passwd "$user" | cut -d: -f6)" PATH="$PATH" "$@"; }

# Server: one shared target directory keeps the dependencies compiled between releases.
as_user bash -c "cd '$release/server' && CARGO_TARGET_DIR='$state/cargo-target' cargo build --release --locked"
install -d -o "$user" -g "$user" "$release/bin"
install -o "$user" -g "$user" -m 755 "$state/cargo-target/release/kmerhosting-website" "$release/bin/"

# Website: browser bundle, renderer and every page with the live catalog.
as_user bash -c "cd '$release/web' && bun install --frozen-lockfile && bun run build"
test -f "$release/web/dist/_pages/en/index.html"

# Switch in one rename, then restart.
ln -sfn "$release" "$state/current.next"
mv -T "$state/current.next" "$state/current"
systemctl daemon-reload
systemctl restart kmerhosting.com.service

for attempt in $(seq 1 60); do
  if curl -fsS --max-time 2 http://127.0.0.1:5555/api/health >/dev/null; then
    echo "$sha" > "$state/deployed-sha"
    echo "Deployed $sha (health check passed on attempt $attempt)"
    break
  fi
  sleep 1
done
if [ "$(cat "$state/deployed-sha" 2>/dev/null)" != "$sha" ]; then
  echo "kmerhosting.com did not become healthy on $sha" >&2
  exit 1
fi

# Keep the three newest releases.
current="$(readlink -f "$state/current")"
# Release directories are commit ids, so ls is safe here.
# shellcheck disable=SC2012
ls -1dt "$releases"/*/ 2>/dev/null | tail -n +4 | while read -r old; do
  old="${old%/}"
  [ "$(readlink -f "$old")" = "$current" ] && continue
  git worktree remove --force "$old" 2>/dev/null || rm -rf "$old"
done
git worktree prune

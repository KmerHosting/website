#!/usr/bin/env python3
"""Tells Bing, Yandex and the other IndexNow search engines which public pages are new, changed or
removed.

Reads the public sitemaps and compares each page date with the last run. Google does not use
IndexNow: it reads the same dates in the sitemaps.

- One state file per host, replaced in one step, written only for what was accepted.
- A host whose sitemap cannot be read or is empty is left alone until the next run.
- A sitemap that suddenly lists far fewer pages removes nothing.
- A page that left the sitemaps is announced only after it answered 404 or 410 on two runs.
- The first run of a host records what exists and announces nothing.

    indexnow.py [--dry-run]
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime
from html import unescape
from pathlib import Path

KEY = "6852945ef6ce8786b8b47d3bfcc71900"
STATE = Path(os.environ.get("INDEXNOW_STATE", "/var/lib/kmerhosting-indexnow/pages.json"))
SITEMAPS = {
    "kmerhosting.com": ["https://kmerhosting.com/sitemap.xml", "https://kmerhosting.com/docs/sitemap.xml", "https://kmerhosting.com/blog/sitemap.xml"],
    "lxc.kmerhosting.com": ["https://lxc.kmerhosting.com/sitemap.xml"],
}
AGENT = {"User-Agent": "indexnow-sender/1.0"}
# A sitemap holding less than this share of the pages of the last run is not trusted for removals.
KEPT_SHARE = 0.9
CONFIRMATIONS = 2
# Missing pages asked for in one run, so that the check stays light.
CHECKS = 50


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=20) as answer:
        return answer.read().decode()


def status_of(url):
    """The status of the address itself, redirects not followed; None when there is no answer."""
    request = urllib.request.Request(url, headers=AGENT, method="HEAD")
    try:
        with urllib.request.build_opener(NoRedirect).open(request, timeout=20) as answer:
            return answer.status
    except urllib.error.HTTPError as error:
        return error.code
    except OSError:
        return None


def instant(text):
    """The same moment written two ways is not a change."""
    try:
        return datetime.fromisoformat(text.replace("Z", "+00:00")).isoformat()
    except ValueError:
        return text


def pages(xml, host):
    found = {}
    for block in re.findall(r"<url>(.*?)</url>", xml, re.S):
        loc = re.search(r"<loc>(.*?)</loc>", block, re.S)
        date = re.search(r"<lastmod>(.*?)</lastmod>", block, re.S)
        url = unescape(loc.group(1).strip()) if loc else ""
        if url == f"https://{host}" or url.startswith(f"https://{host}/"):
            found[url] = instant(date.group(1).strip()) if date else ""
    return found


def send(host, urls):
    body = json.dumps({"host": host, "key": KEY, "keyLocation": f"https://{host}/{KEY}.txt", "urlList": urls}).encode()
    request = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={**AGENT, "Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(request, timeout=30) as answer:
        return answer.status


def state_file(host):
    return STATE.with_name(f"{STATE.stem}-{host}.json")


def load(host):
    """The state of a host, taken over from the single file of the earlier version the first time."""
    file = state_file(host)
    if file.exists():
        return json.loads(file.read_text())
    old = json.loads(STATE.read_text()) if STATE.exists() else {}
    known = {url: instant(date) for url, date in old.items() if url == f"https://{host}" or url.startswith(f"https://{host}/")}
    return {"pages": known, "missing": {}, "counts": {}} if known else None


def save(host, state):
    file = state_file(host)
    file.parent.mkdir(parents=True, exist_ok=True)
    part = file.with_suffix(".part")
    with part.open("w") as out:
        json.dump(state, out)
        out.flush()
        os.fsync(out.fileno())
    part.replace(file)


def run(host, sitemaps, dry):
    now, counts = {}, {}
    for sitemap in sitemaps:
        found = pages(read(sitemap), host)
        if not found:
            raise ValueError(f"{sitemap} lists no page")
        counts[sitemap] = len(found)
        now.update(found)
    state = load(host)
    if state is None:
        print(f"{host}: first run, {len(now)} pages recorded, nothing to send")
        if not dry:
            save(host, {"pages": now, "missing": {}, "counts": counts})
        return
    known, missing = state["pages"], state["missing"]
    changed = [url for url, date in now.items() if known.get(url) != date]
    shrunk = [name for name, count in counts.items() if count < KEPT_SHARE * state["counts"].get(name, 0)]
    gone = [] if shrunk else [url for url in known if url not in now]
    removed, pending = [], {}
    # Pages already seen missing are asked for first, so that many removals do not block each other.
    gone.sort(key=lambda url: -missing.get(url, 0))
    for position, url in enumerate(gone):
        seen = missing.get(url, 0)
        if position < CHECKS:
            seen = seen + 1 if status_of(url) in (404, 410) else 0
        if seen >= CONFIRMATIONS:
            removed.append(url)
        elif seen:
            pending[url] = seen
    for name in shrunk:
        print(f"{host}: {name} lists far fewer pages than before, no removal", file=sys.stderr)
    urls = changed + removed
    print(f"{host}: {len(now)} pages, {len(changed)} new or changed, {len(removed)} removed, {len(pending)} to confirm")
    if dry:
        for url in urls:
            print(f"  {'removed' if url in removed else 'changed'} {url}")
        return
    if urls:
        if read(f"https://{host}/{KEY}.txt").strip() != KEY:
            raise ValueError("the key file is missing")
        for start in range(0, len(urls), 10000):
            status = send(host, urls[start:start + 10000])
        print(f"{host}: {len(urls)} addresses sent (HTTP {status})")
    known.update(now)
    for url in removed:
        del known[url]
    # While a sitemap is short, its earlier count stays the reference.
    for name in shrunk:
        counts[name] = state["counts"][name]
    save(host, {"pages": known, "missing": pending, "counts": counts})


def main():
    dry = "--dry-run" in sys.argv[1:]
    failed = False
    for host, sitemaps in SITEMAPS.items():
        try:
            run(host, sitemaps, dry)
        except (OSError, ValueError, KeyError, urllib.error.URLError) as error:
            failed = True
            print(f"{host}: not sent, {error}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

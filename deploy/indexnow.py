#!/usr/bin/env python3
"""Tells Bing, Yandex and the other IndexNow search engines which public pages are new or changed.

Reads the public sitemaps, compares each page date with the last run and sends only the pages that
are new or have a new date. Google does not use IndexNow: it reads the same dates in the sitemaps.

    indexnow.py [--dry-run]
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from html import unescape
from pathlib import Path

KEY = "6852945ef6ce8786b8b47d3bfcc71900"
STATE = Path(os.environ.get("INDEXNOW_STATE", "/var/lib/kmerhosting-indexnow/pages.json"))
SITEMAPS = {
    "kmerhosting.com": ["https://kmerhosting.com/sitemap.xml", "https://kmerhosting.com/docs/sitemap.xml"],
    "lxc.kmerhosting.com": ["https://lxc.kmerhosting.com/sitemap.xml"],
    "blog.kmerhosting.com": ["https://blog.kmerhosting.com/sitemap.xml"],
}
AGENT = {"User-Agent": "indexnow-sender/1.0"}


def read(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=20) as answer:
        return answer.read().decode()


def pages(xml, host):
    found = {}
    for block in re.findall(r"<url>(.*?)</url>", xml, re.S):
        loc = re.search(r"<loc>(.*?)</loc>", block, re.S)
        date = re.search(r"<lastmod>(.*?)</lastmod>", block, re.S)
        url = unescape(loc.group(1).strip()) if loc else ""
        if url == f"https://{host}" or url.startswith(f"https://{host}/"):
            found[url] = date.group(1).strip() if date else ""
    return found


def send(host, urls):
    body = json.dumps({"host": host, "key": KEY, "keyLocation": f"https://{host}/{KEY}.txt", "urlList": urls}).encode()
    request = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={**AGENT, "Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(request, timeout=30) as answer:
        return answer.status


def main():
    dry = "--dry-run" in sys.argv[1:]
    known = json.loads(STATE.read_text()) if STATE.exists() else {}
    failed = False
    for host, sitemaps in SITEMAPS.items():
        try:
            now = {}
            for sitemap in sitemaps:
                now.update(pages(read(sitemap), host))
            changed = [url for url, date in now.items() if known.get(url) != date]
            if dry or not changed:
                print(f"{host}: {len(now)} pages, {len(changed)} new or changed")
                continue
            if read(f"https://{host}/{KEY}.txt").strip() != KEY:
                raise ValueError("the key file is missing")
            for start in range(0, len(changed), 10000):
                status = send(host, changed[start:start + 10000])
            known.update({url: now[url] for url in changed})
            print(f"{host}: {len(changed)} pages sent (HTTP {status})")
        except (OSError, ValueError, urllib.error.URLError) as error:
            failed = True
            print(f"{host}: not sent, {error}", file=sys.stderr)
    if not dry:
        STATE.parent.mkdir(parents=True, exist_ok=True)
        part = STATE.with_suffix(".part")
        part.write_text(json.dumps(known))
        part.replace(STATE)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

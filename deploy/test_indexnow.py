"""python3 -m unittest discover -s deploy. Nothing leaves the machine."""
import contextlib
import io
import tempfile
import unittest
from pathlib import Path

import indexnow

HOST = "example.org"
MAP = f"https://{HOST}/sitemap.xml"


class IndexNow(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.listed, self.statuses, self.sent, self.refused = {}, {}, [], False
        indexnow.STATE = Path(folder.name) / "pages.json"
        indexnow.read = self.read
        indexnow.status_of = lambda url: self.statuses.get(url, 200)
        indexnow.send = self.send

    def read(self, url):
        if url != MAP:
            return indexnow.KEY
        return "".join(f"<url><loc>{loc}</loc><lastmod>{date}</lastmod></url>" for loc, date in self.listed.items())

    def send(self, host, urls):
        if self.refused:
            raise OSError("refused")
        self.sent.extend(urls)
        return 200

    def run_once(self, dry=False):
        self.sent = []
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            indexnow.run(HOST, [MAP], dry)
        return self.sent

    def start(self, count=20):
        self.listed = {f"https://{HOST}/p{n}": "2027-01-01T10:00:00.000Z" for n in range(count)}
        self.assertEqual(self.run_once(), [])

    def test_only_changed_pages(self):
        self.start()
        self.listed[f"https://{HOST}/p1"] = "2027-01-01T10:00:00Z"
        self.assertEqual(self.run_once(), [])
        self.listed[f"https://{HOST}/p1"] = "2027-01-02T10:00:00Z"
        self.assertEqual(self.run_once(dry=True), [])
        self.assertEqual(self.run_once(), [f"https://{HOST}/p1"])
        self.assertEqual(self.run_once(), [])

    def test_refused_send_is_tried_again(self):
        self.start()
        self.listed[f"https://{HOST}/new"] = "2027-01-02T10:00:00Z"
        self.refused = True
        with self.assertRaises(OSError):
            self.run_once()
        self.refused = False
        self.assertEqual(self.run_once(), [f"https://{HOST}/new"])

    def test_removal_needs_two_confirmations(self):
        self.start()
        url = f"https://{HOST}/p0"
        del self.listed[url]
        self.assertEqual(self.run_once(), [])
        self.statuses[url] = 404
        self.assertEqual(self.run_once(), [])
        self.assertEqual(self.run_once(), [url])
        self.assertEqual(self.run_once(), [])

    def test_empty_or_shrunken_sitemap_removes_nothing(self):
        self.start()
        full = dict(self.listed)
        self.listed = {}
        with self.assertRaises(ValueError):
            self.run_once()
        self.listed = dict(list(full.items())[:5])
        self.statuses = {url: 404 for url in full}
        self.assertEqual(self.run_once(), [])
        self.assertEqual(self.run_once(), [])


if __name__ == "__main__":
    unittest.main()

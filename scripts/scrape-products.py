#!/usr/bin/env python3
"""Extract readable product content from the legacy WordPress site.

The legacy pages are Elementor-built, so we pull the rendered HTML, isolate the
page body and flatten it to text with tables preserved as pipe-delimited rows.
Output lands in scripts/.scrape/<page-id>.txt for manual curation.
"""

import os
import re
import sys
import subprocess
from html.parser import HTMLParser

PAGES = {
    "single-pass-honing-tools": 375,
    "finish-super-finish-stones": 340,
    "cbn-diamond-wheels": 197,
    "mounted-point-wheels": 292,
    "grinding-wheels": 350,
    "cutting-wheels": 242,
    "dcd-wheels": 253,
    "non-woven-wheels": 358,
    "flap-disc-wheels": 271,
    "velcro-psa-disc": 309,
    "diamond-cutters": 331,
    "polishing-stick": 367,
    "segment-abrasives": 940,
}

BASE = "https://www.excelabrasive.com/?page_id="
OUT = os.path.join(os.path.dirname(__file__), ".scrape")


class Extract(HTMLParser):
    BLOCK = {
        "p", "div", "section", "br", "h1", "h2", "h3", "h4", "h5", "h6",
        "li", "ul", "ol", "tr", "table", "figure", "header", "footer",
    }
    SKIP = {"script", "style", "noscript", "nav", "form", "svg"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip_depth = 0
        self.in_table = False
        self.in_row = False

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip_depth += 1
            return
        if self.skip_depth:
            return
        if tag == "table":
            self.in_table = True
        if tag == "tr":
            self.in_row = True
            self.parts.append("\n| ")
        if tag in {"td", "th"} and self.in_row:
            self.parts.append(" ")
        if tag in self.BLOCK:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in self.SKIP:
            self.skip_depth = max(0, self.skip_depth - 1)
            return
        if self.skip_depth:
            return
        if tag in {"td", "th"} and self.in_row:
            self.parts.append(" |")
        if tag == "tr":
            self.in_row = False
        if tag == "table":
            self.in_table = False
        if tag in {"h1", "h2", "h3", "h4"}:
            self.parts.append("\n")

    def handle_data(self, data):
        if self.skip_depth:
            return
        text = re.sub(r"\s+", " ", data)
        if text.strip():
            self.parts.append(text)

    def text(self):
        raw = "".join(self.parts)
        raw = re.sub(r"[ \t]+", " ", raw)
        raw = re.sub(r"\n{3,}", "\n\n", raw)
        return "\n".join(line.strip() for line in raw.splitlines() if line.strip())


def fetch(url: str) -> str:
    # curl rather than urllib: the host's chain is missing an intermediate that
    # the system trust store does not carry, while curl resolves it fine.
    out = subprocess.run(
        ["curl", "-sSL", "--max-time", "45", "-A", "Mozilla/5.0 pitch-rebuild", url],
        capture_output=True,
        check=True,
    )
    return out.stdout.decode("utf-8", "replace")


def body(html: str) -> str:
    # The page body sits between the page-title hero and the footer widgets.
    start = html.find("elementor-widget-theme-post-content")
    if start == -1:
        start = html.find("<main")
    end = html.find("elementor-location-footer", start)
    if end == -1:
        end = len(html)
    return html[start:end] if start != -1 else html


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]
    for slug, pid in PAGES.items():
        if only and slug not in only:
            continue
        url = f"{BASE}{pid}"
        try:
            html = fetch(url)
        except Exception as exc:  # network hiccup should not stop the batch
            print(f"FAIL {slug}: {exc}")
            continue
        parser = Extract()
        parser.feed(body(html))
        text = parser.text()
        path = os.path.join(OUT, f"{slug}.txt")
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
        print(f"{slug}: {len(text)} chars -> {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

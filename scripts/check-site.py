from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

PAGES = ("index.html", "about.html", "services.html", "contact.html")
ROOT = Path(__file__).resolve().parent.parent


class SitePage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.h1_count = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "h1":
            self.h1_count += 1
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        self.links.extend(attrs[key] for key in ("href", "src") if attrs.get(key))


def parse(path):
    page = SitePage()
    page.feed(path.read_text(encoding="utf-8"))
    return page


for filename in PAGES:
    source = ROOT / filename
    page = parse(source)
    assert page.h1_count == 1, f"{filename}: expected one main heading"
    for url in page.links:
        link = urlsplit(url)
        if link.scheme or link.netloc:
            continue
        local_path = unquote(link.path)
        target = ROOT / local_path.lstrip("/") if local_path.startswith("/") else source.parent / local_path
        if not local_path:
            target = source
        elif target.is_dir():
            target /= "index.html"
        assert target.is_file(), f"{filename}: missing local target {url}"
        if link.fragment and target.suffix == ".html":
            assert unquote(link.fragment) in parse(target).ids, f"{filename}: missing anchor {url}"
    print(f"Checked {filename}")

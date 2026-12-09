#!/usr/bin/env python3
"""ANINUEZ SEO validation: static pages, metadata, schema, sitemap, links.
Run: python3 tools/validate_seo.py   (exit 1 on any failure)"""
import json, pathlib, re, subprocess, sys, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://aninuez.vercel.app/"
fails, passes = [], []
def check(name, ok, detail=""):
    (passes if ok else fails).append(name + (f" ({detail})" if detail and not ok else ""))

# JS syntax
for f in sorted((ROOT/"js").glob("*.js")):
    r = subprocess.run(["node","--check",str(f)],capture_output=True,text=True)
    check(f"node --check {f.name}", r.returncode==0, r.stderr[:200])

guides = sorted((ROOT/"guides").glob("*/index.html"))
cats = sorted((ROOT/"category").glob("*/index.html"))
check("guide pages exist (>=30)", len(guides)>=30, str(len(guides)))
check("6 category pages exist", len(cats)==6, str(len(cats)))

titles, descs, canonicals = {}, {}, {}
class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.title=""; self.in_t=False; self.meta={}; self.canon=None; self.links=[]; self.h1=0; self.ld=[]
        self._ld=False; self._buf=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="title": self.in_t=True
        if tag=="h1": self.h1+=1
        if tag=="meta":
            k=a.get("name") or a.get("property")
            if k: self.meta[k]=a.get("content","")
        if tag=="link" and a.get("rel")=="canonical": self.canon=a.get("href")
        if tag=="a" and a.get("href"): self.links.append(a["href"])
        if tag=="script" and a.get("type")=="application/ld+json": self._ld=True; self._buf=""
    def handle_endtag(self,tag):
        if tag=="title": self.in_t=False
        if tag=="script" and self._ld: self.ld.append(self._buf); self._ld=False
    def handle_data(self,d):
        if self.in_t: self.title+=d
        if self._ld: self._buf+=d

all_pages = guides+cats
for f in all_pages:
    rel = f.relative_to(ROOT).as_posix()  # guides/<slug>/index.html
    slug = f.parent.name; kind = rel.split("/")[0]
    expect = f"{SITE}{kind}/{slug}/"
    p=P(); p.feed(f.read_text())
    check(f"{rel} canonical", p.canon==expect, f"{p.canon} != {expect}")
    check(f"{rel} one H1", p.h1==1, str(p.h1))
    check(f"{rel} no noindex", "noindex" not in p.meta.get("robots",""))
    check(f"{rel} og+twitter", all(k in p.meta for k in ("og:title","og:description","og:image","twitter:card")))
    for raw in p.ld:
        try: json.loads(raw)
        except Exception as e: check(f"{rel} JSON-LD parses", False, str(e))
    check(f"{rel} JSON-LD present", len(p.ld)>=2, str(len(p.ld)))
    titles.setdefault(p.title,[]).append(rel)
    descs.setdefault(p.meta.get("description",""),[]).append(rel)
    canonicals.setdefault(p.canon,[]).append(rel)
    # internal links resolve (relative, ignoring anchors/external/query-only legacy)
    for href in p.links:
        if href.startswith(("http","mailto:","#")): continue
        target = href.split("#")[0].split("?")[0]
        if not target: continue
        resolved = (f.parent/target).resolve()
        ok = resolved.exists() or (resolved/"index.html").exists() if not target.endswith(".html") else resolved.exists()
        check(f"{rel} link {href}", ok)

check("unique titles", all(len(v)==1 for v in titles.values()),
      str({k:v for k,v in titles.items() if len(v)>1}))
check("unique meta descriptions", all(len(v)==1 for v in descs.values()),
      str({k:v for k,v in descs.items() if len(v)>1}))
check("unique canonicals", all(len(v)==1 for v in canonicals.values()))

# sitemap
tree = ET.parse(ROOT/"sitemap.xml"); ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
locs=[e.text for e in tree.getroot().findall(".//s:loc",ns)]
check("sitemap valid XML + expected URLs", len(locs)==len(guides)+len(cats)+7, str(len(locs)))  # home + 6 static incl. dmca.html
check("sitemap no duplicates", len(set(locs))==len(locs))
check("sitemap excludes search/404/admin/legacy",
      not any(x in u for u in locs for x in ("search","404","admin","article.html","category.html")))
check("sitemap includes all guides", all(f"{SITE}guides/{g.parent.name}/" in locs for g in guides))
check("sitemap includes all categories", all(f"{SITE}category/{c.parent.name}/" in locs for c in cats))
for u in locs:
    path = u.replace(SITE,"") or "index.html"
    local = ROOT/path
    ok = local.exists() or (local/"index.html").exists()
    check(f"sitemap target exists {u}", ok)

# GSC verification meta intact + robots
check("GSC verification meta intact", "google-site-verification" in (ROOT/"index.html").read_text())
check("robots disallows admin + sitemap line",
      "Disallow: /admin.html" in (ROOT/"robots.txt").read_text() and "sitemap.xml" in (ROOT/"robots.txt").read_text())
check("search noindex", "noindex" in (ROOT/"search.html").read_text())

# local server smoke test
import threading, http.server, functools
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
srv = http.server.ThreadingHTTPServer(("127.0.0.1",0), handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
port = srv.server_address[1]
for path in ["/","/guides/manhwa-solo-leveling-beginner-guide/","/category/manhwa/",
             "/article.html?id=manhwa-solo-leveling-beginner-guide","/category.html?cat=bookmarks",
             "/sitemap.xml","/robots.txt","/feed.xml","/search.html"]:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}{path}",timeout=5) as r:
            check(f"local 200 {path}", r.status==200)
    except Exception as e:
        check(f"local 200 {path}", False, str(e))
srv.shutdown()

print(f"PASS {len(passes)}  FAIL {len(fails)}")
for f in fails: print("FAIL:",f)
sys.exit(1 if fails else 0)

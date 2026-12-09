#!/usr/bin/env python3
"""ANINUEZ static prerender build (no new dependencies).

Reads the article dataset from js/data.js (source of truth, via Node),
then generates:
  guides/<slug>/index.html     - one static page per built-in article
  category/<slug>/index.html   - one static page per category
  sitemap.xml                  - regenerated from the same data
  feed.xml                     - RSS with canonical /guides/ URLs
  https://aninuez.vercel.app/images/<slug>.webp           - WebP variant per article cover (JPG kept)
and updates PRERENDERED_IDS in js/data.js so js/app.js links/redirects
old article.html?id= / category.html?cat= URLs to the static pages.

Run after editing js/data.js:  python3 tools/build_prerender.py
Supabase/admin-only articles are NOT prerendered; they keep rendering
through article.html?id= until added to js/data.js and rebuilt.
"""
import html, json, pathlib, re, subprocess, sys
from email.utils import format_datetime
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://aninuez.vercel.app/"
LASTMOD = "2026-12-09"  # real publish/build date of built-in guides; update only on real content change

CATEGORY_INTRO = {
 "anime": ("Anime Guides & Watch Orders",
   "Beginner watch guides, chronological watch orders, and demographic explainers for Japanese animated series.",
   "New to anime, or returning after a break and unsure where a long-running series actually starts? ANINUEZ anime guides are written to remove that guesswork. Each guide explains the premise without spoiling the twists, lays out the correct season and film order, and flags optional OVAs and recap movies so you never watch the wrong thing first. Our coverage spans dark survival epics like Attack on Titan, rule-based battle series like Jujutsu Kaisen, quiet fantasy like Frieren, and long-running adventures like One Piece, plus explainers that decode labels such as shonen, shojo, seinen, and josei. Every guide is evergreen and spoiler-conscious: no invented release dates, no rumor clickbait, just a clear route into the series and honest guidance on who it is for."),
 "manga": ("Manga Reading Guides",
   "Reading orders, format explainers, and entry points for acclaimed Japanese manga series.",
   "Manga is where most famous anime begin, and reading the original often means getting the complete story first, at your own pace. ANINUEZ manga guides explain where to start, how volumes and arcs are structured, and when the manga is the better experience than its adaptation. We cover landmark seinen like Berserk and Monster, modern hits like Chainsaw Man, and the worldbuilding of One Piece, alongside practical explainers on reading direction, page formats, and collected editions. If you have only ever watched anime, these guides show you how to cross over to the page without confusion—and which completed series are worth your shelf space."),
 "manhwa": ("Manhwa & Webtoon Guides",
   "Korean webtoon primers, progression-fantasy explainers, and manhwa-versus-manga comparisons.",
   "Korean manhwa—especially full-color vertical-scroll webtoons—has become one of the fastest-growing corners of comics, led by progression fantasy like Solo Leveling and meta-storytelling like Omniscient Reader's Viewpoint. ANINUEZ manhwa guides explain how Gates, Hunter ranks, scenarios, and Constellations actually work, how the webtoon relates to its source novel and anime adaptation, and which completed series you can binge with a definite ending. We also compare manhwa with manga and manhua formats so new readers understand reading direction, color, and pacing differences before they start. Start with a flagship primer, then follow the related recommendations into the wider webtoon library."),
 "manhua": ("Manhua & Cultivation Guides",
   "Chinese comic guides covering cultivation systems, wuxia versus xianxia, and long-running fantasy series.",
   "Manhua, Chinese comics, is the home of cultivation fantasy: martial artists refining body and spirit through ranked realms on the road to immortality. ANINUEZ manhua guides decode that vocabulary—wuxia, xianxia, and xuanhuan explained in plain language—so series like Martial Peak, Tales of Demons and Gods, and Soul Land become approachable instead of overwhelming. We explain how realm systems, sects, and reincarnation premises work, where each long-running series begins, and how manhua relates to the webnovels and donghua adaptations built from the same stories. If Chinese fantasy has always looked impenetrable from outside, these primers are your entry point."),
 "donghua": ("Donghua Watch Guides",
   "Introductions to 2D and 3D Chinese animation and accessible starting points for newcomers.",
   "Donghua—Chinese animation—ranges from hand-drawn 2D series to fully 3D-rendered cultivation epics, and its best titles are still underexplored by global audiences. ANINUEZ donghua guides introduce standout series such as the time-photo mystery Link Click and the fantasy romance Heaven Official's Blessing, explain the 2D-versus-3D production split, and untangle cross-media watch orders when a story exists as a novel, manhua, and donghua at once. Each guide is written for viewers arriving from anime who want to know what feels familiar, what is genuinely different, and where to begin without prior knowledge of Chinese source material."),
 "webnovel": ("Webnovel Reading Guides",
   "Guides to serialized web fiction, world systems, and how web serials become comics and anime.",
   "Many of today's biggest manhwa, manhua, and donghua began as serialized webnovels, published chapter by chapter online before print editions and adaptations followed. ANINUEZ webnovel guides explain that pipeline—how web serials become light novels, comics, and anime—and help you decide when the original novel is worth reading over its adaptation. We cover landmark series such as Lord of the Mysteries, The Beginning After The End, and the novel behind Omniscient Reader's Viewpoint, with honest guidance on length, pacing, and where beginners should start. If you want the deepest version of a story you already love, begin here."),
}

def load_data():
    js = ("global.window=global;require('fs');"
          "eval(require('fs').readFileSync(process.argv[1],'utf8'));"
          "console.log(JSON.stringify(global.ISSU_DATA))")
    out = subprocess.run(["node","-e",js,str(ROOT/"js/data.js")],capture_output=True,text=True)
    if out.returncode: sys.exit("data.js load failed: "+out.stderr)
    return json.loads(out.stdout)

def esc(s): return html.escape(str(s),quote=True)

# Tag taxonomy (9 Dec 2026 audit): intent + topic tags are fixed vocabularies;
# any other tag is a series/franchise tag. Related ranking: same series tag,
# then shared intent/topic tags, then same category, then original order.
INTENT_TAGS = {"Beginner Guide","Watch Order","Reading Guide","Comparison",
               "Recommendations","Explainer","Worldbuilding"}
TOPIC_TAGS = {"Action","Dark Fantasy","Fantasy","Mystery","Thriller",
              "Progression Fantasy","Cultivation","Xianxia","Xuanhuan","Wuxia",
              "Reincarnation","Supernatural","Adventure","Shonen","Seinen",
              "Shojo","Josei","Completed","Ongoing","2D Animation",
              "3D Animation","Light Novel","Web Novel"}

def related_articles(a, articles, limit=3):
    a_tags = set(a.get("tags", []))
    a_series = a_tags - INTENT_TAGS - TOPIC_TAGS
    def rank(x):
        x_tags = set(x.get("tags", []))
        return (bool(a_series & (x_tags - INTENT_TAGS - TOPIC_TAGS)),
                len(a_tags & x_tags & (INTENT_TAGS | TOPIC_TAGS)),
                x["category"] == a["category"])
    others = [x for x in articles if x["id"] != a["id"]]
    return sorted(others, key=rank, reverse=True)[:limit]

def rich(s, prefix):
    """Escape text, then expand [[guide-id|anchor]] contextual internal links."""
    return re.sub(r"\[\[([a-z0-9-]+)\|([^\]]+)\]\]",
                  lambda m: f'<a href="{prefix}guides/{m.group(1)}/">{m.group(2)}</a>', esc(s))

def img_size(rel):
    try:
        from PIL import Image
        with Image.open(ROOT/rel) as im: return im.size
    except Exception:
        return (709,1000)

def make_webp(rel):
    src = ROOT/rel
    if not src.exists() or src.suffix.lower() not in (".jpg",".jpeg",".png"): return None
    dst = src.with_suffix(".webp")
    try:
        from PIL import Image
        with Image.open(src) as im:
            im.convert("RGB").save(dst,"WEBP",quality=80,method=4)
        return dst.name
    except Exception:
        return None

def header(prefix, active=""):
    nav = "".join(
        f'<a class="nav-link{" is-active" if active==slug else ""}" data-nav="{slug}" href="{prefix}category/{slug}/">{name}</a>'
        for slug,name in [("anime","Anime"),("manga","Manga"),("manhwa","Manhwa"),("manhua","Manhua"),("donghua","Donghua"),("webnovel","Webnovel")])
    return f"""<header class="site-header"><div class="container header-inner">
<a class="brand-logo" href="{prefix}index.html" aria-label="ANINUEZ home"><img class="brand-mark-img" src="{prefix}https://aninuez.vercel.app/images/logo-mark.png" alt="" aria-hidden="true" width="73" height="46"><span class="brand-text"><span class="brand-title">ANINUEZ</span><span class="brand-sub">News</span></span></a>
<nav class="primary-nav" aria-label="Primary categories">{nav}<a class="nav-link" data-nav="schedule" href="{prefix}schedule.html">Schedule</a></nav>
<div class="header-actions"><a class="btn-secondary" href="{prefix}search.html">Search</a><a class="btn-secondary" href="{prefix}category.html?cat=bookmarks">Saved</a></div>
</div></header>"""

def footer(prefix):
    links = "".join(f'<li><a href="{prefix}category/{s}/">{n}</a></li>' for s,n in
        [("anime","Anime"),("manga","Manga"),("manhwa","Manhwa"),("manhua","Manhua"),("donghua","Donghua"),("webnovel","Webnovel")])
    return f"""<footer class="site-footer"><div class="container"><div class="footer-grid">
<div><a class="brand-logo" href="{prefix}index.html"><img class="brand-mark-img" src="{prefix}https://aninuez.vercel.app/images/logo-mark.png" alt="" aria-hidden="true" width="73" height="46"><span class="brand-text"><span class="brand-title">ANINUEZ</span><span class="brand-sub">News</span></span></a>
<p style="margin-top:12px;max-width:42ch;">Independent editorial guides covering Anime, Manga, Manhwa, Manhua, Donghua, and Webnovels worldwide.</p>
<p class="mono-time" style="margin-top:10px;max-width:46ch;line-height:1.5;">Editorial Note: Articles are evergreen editorial guides. Live trending data comes from public APIs (Jikan/AniList); always verify release news from official sources.</p>
<div class="footer-social" aria-label="Social links"><a class="social-link-pill" href="https://www.youtube.com/@ISSUSENPAI-k6d" target="_blank" rel="noopener noreferrer">YouTube</a><a class="social-link-pill" href="https://t.me/carryanime20" target="_blank" rel="noopener noreferrer">Telegram</a></div></div>
<div><h3 class="footer-heading">Coverage</h3><ul class="footer-links">{links}</ul></div>
<div><h3 class="footer-heading">Publication</h3><ul class="footer-links">
<li><a href="{prefix}schedule.html">Weekly Schedule</a></li><li><a href="{prefix}search.html">Search Archive</a></li>
<li><a href="{prefix}about.html">About Us</a></li><li><a href="{prefix}contact.html">Contact Desk</a></li>
<li><a href="{prefix}feed.xml">RSS Feed</a></li><li><a href="{prefix}privacy.html">Privacy Policy</a></li>
<li><a href="{prefix}terms.html">Terms of Use</a></li><li><a href="{prefix}dmca.html">Copyright / DMCA</a></li><li><a href="{prefix}about.html#editorial-policy">Editorial Policy</a></li></ul></div></div>
<div class="footer-bottom"><span>&copy; 2026 ANINUEZ. All rights reserved.</span><span>Built with clean static HTML, CSS &amp; vanilla JS.</span></div>
</div></footer>"""

def mobile_nav(prefix, active=""):
    items=[("home","Home",prefix+"index.html"),("browse","Browse",prefix+"category/anime/"),
           ("schedule","Schedule",prefix+"schedule.html"),("search","Search",prefix+"search.html")]
    links="".join(f'<a class="bottom-nav-item{" is-active" if active==k else ""}" data-nav="{k}" href="{u}"><span>{n}</span></a>' for k,n,u in items)
    return f'<nav class="mobile-bottom-nav" aria-label="Mobile quick navigation">{links}</nav>'

THEME_JS = """<script>(function(){try{var t=localStorage.getItem("issu_senpai_theme");if(t)document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>"""

def page_head(title, desc, canonical, og_image, prefix, og_type="website", jsonld=(), extra_meta=""):
    scripts = "".join(f'<script type="application/ld+json">{json.dumps(x,ensure_ascii=False)}</script>' for x in jsonld)
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="dark"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0A0A0F">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="ANINUEZ">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canonical}"><meta property="og:image" content="{og_image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{og_image}">{extra_meta}
<link rel="icon" type="image/png" href="{prefix}https://aninuez.vercel.app/images/favicon.png">
<link rel="apple-touch-icon" href="{prefix}https://aninuez.vercel.app/images/apple-touch-icon.png"><link rel="manifest" href="{prefix}site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="ANINUEZ RSS Feed" href="{SITE}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alata&family=Instrument+Sans:wght@400;500;600;700&family=Source+Code+Pro:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{prefix}css/styles.css">{scripts}{THEME_JS}
</head>"""

def card(a, prefix, cats):
    w,h = img_size(a["image"]) if a.get("image") else (709,1000)
    webp = pathlib.Path(a["image"]).with_suffix(".webp").name if a.get("image") else None
    img = ""
    if a.get("image"):
        src = prefix + a["image"]
        img = (f'<picture><source srcset="{prefix}https://aninuez.vercel.app/images/{webp}" type="image/webp">'
               f'<img class="visual-cover-img" src="{src}" alt="{esc(a["title"])} cover art" width="{w}" height="{h}" loading="lazy" decoding="async"></picture>') if webp else \
              f'<img class="visual-cover-img" src="{src}" alt="{esc(a["title"])} cover art" width="{w}" height="{h}" loading="lazy" decoding="async">'
    return f"""<article class="article-card"><a href="{prefix}guides/{a['id']}/" class="card-visual" style="background:{esc(a.get('gradient',''))};">{img}
<div class="visual-scrim" aria-hidden="true"></div><div class="visual-grid-overlay" aria-hidden="true"></div>
<div class="visual-top-meta"><span class="cat-badge" data-cat="{a['category']}">{esc(cats[a['category']]['name'])}</span><span class="visual-code">{esc(a.get('visualLabel',''))}</span></div></a>
<div class="card-body"><h3 class="card-title"><a href="{prefix}guides/{a['id']}/">{esc(a['title'])}</a></h3>
<p class="card-excerpt">{esc(a['excerpt'])}</p>
<div class="card-footer"><span>By <strong>{esc(a['author'])}</strong></span></div></div></article>"""

def main():
    data = load_data()
    cats, articles = data["CATEGORIES"], data["ARTICLES"]
    prefix = "../../"
    for a in articles:
        if a.get("image"): make_webp(a["image"])

    # --- article pages ---
    for a in articles:
        cat = cats[a["category"]]
        url = f"{SITE}guides/{a['id']}/"
        cat_url = f"{SITE}category/{a['category']}/"
        abs_img = SITE + a["image"] if a.get("image") else SITE+"https://aninuez.vercel.app/images/og-share.jpg"
        w,h = img_size(a["image"]) if a.get("image") else (1200,630)
        webp = pathlib.Path(a["image"]).with_suffix(".webp").name if a.get("image") else None
        hero = ""
        if a.get("image"):
            inner = f'<img class="visual-cover-img" src="{prefix}{a["image"]}" alt="{esc(a["title"])} cover art" width="{w}" height="{h}" fetchpriority="high" decoding="async">'
            hero = f'<picture><source srcset="{prefix}https://aninuez.vercel.app/images/{webp}" type="image/webp">{inner}</picture>' if webp else inner
        body_html, first = [], True
        for para in a["body"]:
            if para.startswith("## "):
                body_html.append(f"<h2>{esc(para[3:])}</h2>")
            else:
                body_html.append(f'<p class="{"article-lead" if first else ""}">{rich(para,prefix)}</p>'); first=False
        related = related_articles(a, articles)
        # Tag pills are non-clickable labels until genuine tag pages exist.
        tags = "".join(f'<span class="tag-pill">{esc(t)}</span>' for t in a.get("tags",[]))
        date_disp = datetime.fromisoformat(a["publishedAt"].replace("Z","+00:00")).strftime("%d %B %Y")
        jsonld = [
          {"@context":"https://schema.org","@type":"Article","headline":a["title"],"description":a["excerpt"],
           "image":abs_img,"datePublished":a["publishedAt"],"dateModified":a["publishedAt"],
           "author":{"@type":"Organization","name":a["author"]},
           "publisher":{"@type":"NewsMediaOrganization","name":"ANINUEZ","url":SITE,
                        "logo":{"@type":"ImageObject","url":SITE+"https://aninuez.vercel.app/images/logo-mark.png"}},
           "mainEntityOfPage":{"@type":"WebPage","@id":url}},
          {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
            {"@type":"ListItem","position":1,"name":"Home","item":SITE},
            {"@type":"ListItem","position":2,"name":cat["name"],"item":cat_url},
            {"@type":"ListItem","position":3,"name":a["title"],"item":url}]}]
        extra = (f'<meta property="og:image:width" content="{w}"><meta property="og:image:height" content="{h}">'
                 f'<meta property="og:image:alt" content="{esc(a["title"])} cover art">'
                 f'<meta property="article:published_time" content="{esc(a["publishedAt"])}">'
                 f'<meta property="article:modified_time" content="{esc(a["publishedAt"])}">'
                 f'<meta property="article:section" content="{esc(cat["name"])}">')
        doc = page_head(a["title"]+" | ANINUEZ", a["excerpt"], url, abs_img, prefix, "article", jsonld, extra)
        doc += f"""<body data-page="article"><a class="skip-link" href="#main-content">Skip to main content</a>
{header(prefix, a['category'])}
<main id="main-content" class="container page-main"><div class="article-shell"><article>
<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">
<li><a href="{prefix}index.html">Home</a></li>
<li><a href="{prefix}category/{a['category']}/">{esc(cat['name'])}</a></li>
<li aria-current="page"><span>{esc(a['title'])}</span></li></ol></nav>
<header class="article-header"><div class="hero-kicker">
<a class="cat-badge" data-cat="{a['category']}" href="{prefix}category/{a['category']}/">{esc(cat['name'])}</a>
<span class="status-pill">{esc(a.get('status',''))}</span></div>
<h1 class="article-headline">{esc(a['title'])}</h1>
<div class="article-byline"><div class="byline-meta"><span>By <strong>{esc(a['author'])}</strong></span>
<time class="mono-time" datetime="{esc(a['publishedAt'])}">{date_disp}</time></div>
<button type="button" class="btn-secondary" data-bookmark-id="{a['id']}" aria-pressed="false"><span>Bookmark Story</span></button></div></header>
<figure class="article-hero-figure"><div class="article-hero-visual" style="background:{esc(a.get('gradient',''))};">{hero}
<div class="visual-scrim" aria-hidden="true"></div><div class="visual-grid-overlay" aria-hidden="true"></div>
<div class="visual-top-meta"><span class="visual-code">{esc(a.get('visualLabel',''))}</span><span class="visual-code">{esc(cat['name'].upper())} DESK</span></div>
<div class="visual-monogram" aria-hidden="true">ANINUEZ NEWS</div></div>
<figcaption class="article-hero-caption">Cover art &copy; respective owners. Image via public sources for editorial identification.</figcaption></figure>
<div id="article-body-content" class="article-prose">{''.join(body_html)}</div>
<section class="sources-box" aria-labelledby="sources-heading"><h2 id="sources-heading">Sources &amp; Verification</h2><ul>
<li>Evergreen editorial reference prepared by <strong>{esc(a['author'])}</strong> using official published series catalogs, volume/episode structures, and creator credits.</li>
<li>Live popularity and seasonal airing charts across ANINUEZ come from public read-only APIs (<a href="https://jikan.moe/" target="_blank" rel="noopener noreferrer">Jikan / MyAnimeList</a> and <a href="https://anilist.co/" target="_blank" rel="noopener noreferrer">AniList GraphQL</a>).</li>
<li>Always verify official release dates, episode counts, and licensing announcements directly from official publishers, studios, and streaming platforms.</li></ul>
<div class="sources-links"><a href="{prefix}about.html#sources-credits">Sources &amp; Credits Policy</a><a href="{prefix}contact.html">Report a Correction</a></div></section>
<aside class="author-box" aria-label="Editorial team information"><div class="author-avatar" aria-hidden="true">AN</div>
<div class="author-box-body"><div class="author-box-head"><strong>{esc(a['author'])}</strong><span class="mono-time">ANINUEZ Editorial Team</span></div>
<p>Compiled by the ANINUEZ {esc(cat['name'])} editorial desk. We write spoiler-conscious beginner guides, watch/read orders, and format explainers without unverified rumor clickbait.</p>
<a class="section-link" href="{prefix}about.html">About our team &amp; Editorial Policy &rarr;</a></div></aside>
<div class="share-bar"><strong>Share this story</strong><div class="share-buttons">
<button type="button" class="btn-primary" data-copy-link>Copy Link</button>
<a class="btn-secondary" target="_blank" rel="noopener noreferrer" href="https://twitter.com/intent/tweet?text={esc(a['title'])}&amp;url={url}">Share on X</a>
<a class="btn-secondary" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text={esc(a['title'])}%20{url}">WhatsApp</a>
<a class="btn-secondary" target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url={url}&amp;text={esc(a['title'])}">Telegram</a></div></div>
<div class="tag-list" aria-label="Article tags">{tags}</div>
</article>
<section class="related-section" aria-labelledby="related-heading">
<div class="section-header"><h2 id="related-heading" class="section-title">Related Stories</h2></div>
<div class="article-grid three-col">{''.join(card(x,prefix,cats) for x in related)}</div></section>
</div></main>
{footer(prefix)}
{mobile_nav(prefix)}
<script>(function(){{var KEY="issu_senpai_bookmarks",id={json.dumps(a['id'])};
function get(){{try{{return JSON.parse(localStorage.getItem(KEY))||[]}}catch(e){{return[]}}}}
var btn=document.querySelector("[data-bookmark-id]");
function paint(){{var on=get().indexOf(id)!==-1;btn.setAttribute("aria-pressed",on?"true":"false");btn.querySelector("span").textContent=on?"Bookmarked":"Bookmark Story";}}
btn.addEventListener("click",function(){{var ids=get(),i=ids.indexOf(id);if(i===-1)ids.push(id);else ids.splice(i,1);try{{localStorage.setItem(KEY,JSON.stringify(ids))}}catch(e){{}}paint();}});paint();
var cp=document.querySelector("[data-copy-link]");
cp.addEventListener("click",function(){{function done(){{cp.textContent="Link Copied";}}function fail(){{cp.textContent="Copy failed - copy the URL manually";}}if(navigator.clipboard&&navigator.clipboard.writeText){{navigator.clipboard.writeText(location.href).then(done).catch(fail);}}else{{fail();}}}});}})();</script>
</body></html>"""
        out = ROOT/"guides"/a["id"]/"index.html"; out.parent.mkdir(parents=True,exist_ok=True); out.write_text(doc)

    # --- category pages ---
    for slug in data["CATEGORY_ORDER"]:
        cat = cats[slug]; title, desc, intro = CATEGORY_INTRO[slug]
        items = sorted([a for a in articles if a["category"]==slug], key=lambda x:-x["popularity"])
        url = f"{SITE}category/{slug}/"
        jsonld = [
          {"@context":"https://schema.org","@type":"CollectionPage","name":title+" | ANINUEZ","description":desc,"url":url,
           "isPartOf":{"@type":"WebSite","name":"ANINUEZ","url":SITE}},
          {"@context":"https://schema.org","@type":"ItemList","itemListElement":[
            {"@type":"ListItem","position":i+1,"name":a["title"],"url":f"{SITE}guides/{a['id']}/"} for i,a in enumerate(items)]},
          {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
            {"@type":"ListItem","position":1,"name":"Home","item":SITE},
            {"@type":"ListItem","position":2,"name":cat["name"],"item":url}]}]
        others = "".join(f'<a class="format-rail-chip" href="{prefix}category/{s}/" data-cat="{s}"><span class="cat-badge" data-cat="{s}">{esc(cats[s]["name"])}</span></a>'
                         for s in data["CATEGORY_ORDER"] if s!=slug)
        doc = page_head(title+" | ANINUEZ", desc, url, SITE+"https://aninuez.vercel.app/images/og-share.jpg", prefix, "website", jsonld)
        doc += f"""<body data-page="category"><a class="skip-link" href="#main-content">Skip to main content</a>
{header(prefix, slug)}
<main id="main-content" class="container page-main">
<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">
<li><a href="{prefix}index.html">Home</a></li>
<li aria-current="page"><span>{esc(cat['name'])}</span></li></ol></nav>
<section class="category-hero"><span class="cat-badge" data-cat="{slug}">{esc(cat['name'])}</span>
<h1>{esc(title)}</h1><p>{esc(intro)}</p>
<p class="mono-time">{len(items)} guides</p></section>
<div class="article-grid three-col">{''.join(card(a,prefix,cats) for a in items)}</div>
<section class="related-section" aria-labelledby="more-formats"><div class="section-header">
<h2 id="more-formats" class="section-title">Explore Other Formats</h2></div>
<div class="format-rail">{others}</div></section>
</main>
{footer(prefix)}
{mobile_nav(prefix,"browse")}
</body></html>"""
        out = ROOT/"category"/slug/"index.html"; out.parent.mkdir(parents=True,exist_ok=True); out.write_text(doc)

    # --- sitemap ---
    urls = [(SITE,LASTMOD)] + [(f"{SITE}category/{s}/",LASTMOD) for s in data["CATEGORY_ORDER"]] + \
           [(f"{SITE}{p}",LASTMOD) for p in ("schedule.html","about.html","contact.html","privacy.html","terms.html","dmca.html")] + \
           [(f"{SITE}guides/{a['id']}/", a["publishedAt"][:10]) for a in articles]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u,lm in urls: sm.append(f"  <url><loc>{u}</loc><lastmod>{lm}</lastmod></url>")
    sm.append("</urlset>")
    (ROOT/"sitemap.xml").write_text("\n".join(sm)+"\n")

    # --- RSS feed with canonical guide URLs ---
    items = []
    for a in sorted(articles, key=lambda x:x["publishedAt"], reverse=True):
        dt = datetime.fromisoformat(a["publishedAt"].replace("Z","+00:00"))
        link = f"{SITE}guides/{a['id']}/"
        items.append(f"""    <item><title>{esc(a['title'])}</title><link>{link}</link>
      <guid isPermaLink="true">{link}</guid><category>{esc(cats[a['category']]['name'])}</category>
      <description>{esc(a['excerpt'])}</description><pubDate>{format_datetime(dt)}</pubDate></item>""")
    feed = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>ANINUEZ — Editorial Guides &amp; Explainers</title><link>{SITE}</link>
<description>Evergreen beginner guides, watch/read order explainers, ranked lists, and format breakdowns across Anime, Manga, Manhwa, Manhua, Donghua, and Webnovels.</description>
<language>en-us</language><lastBuildDate>{format_datetime(datetime(2026,12,9,tzinfo=timezone.utc))}</lastBuildDate>
<atom:link href="{SITE}feed.xml" rel="self" type="application/rss+xml" />
{chr(10).join(items)}
</channel></rss>
"""
    (ROOT/"feed.xml").write_text(feed)

    # --- PRERENDERED_IDS in data.js ---
    p = ROOT/"js/data.js"; s = p.read_text()
    ids = json.dumps([a["id"] for a in articles])
    s2 = re.sub(r"const PRERENDERED_IDS = \[.*?\];", f"const PRERENDERED_IDS = {ids};", s, count=1, flags=re.S)
    assert s2 != s or ids in s
    p.write_text(s2)
    print(f"guides={len(articles)} categories={len(data['CATEGORY_ORDER'])} sitemap_urls={len(urls)}")

if __name__ == "__main__":
    main()

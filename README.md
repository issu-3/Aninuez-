# ANINUEZ

A static, zero-build editorial news site covering **Anime, Manga, Manhwa, Manhua, Donghua, and Webnovels** built strictly with plain HTML, CSS, and vanilla JavaScript.

## Features

- **Dark & Light Themes**: Deep obsidian `#0A0A0F` dark mode with `#E50914` red accents by default, plus a persistent light theme toggle stored in `localStorage`.
- **6 Core Categories**: Dedicated browsable sections for Anime, Manga, Manhwa, Manhua, Donghua, and Webnovel (`category.html?cat=...`) with filter chips (`All`, `Latest`, `Popular`, `Ongoing`, `Completed`, `Saved`), sorting (`Newest`, `Oldest`, `Most Popular`), and incremental `Load More` pagination.
- **Full-Text Client Search**: Searches across article titles, excerpts, tags, and categories (`search.html?q=...`) with live category filter counts and empty states.
- **Live Trending Enrichment**: Progressively queries the public **Jikan v4** (`https://api.jikan.moe/v4/top/anime`) and **AniList GraphQL** (`https://graphql.anilist.co`) endpoints to enrich the Trending Now sidebar, silently falling back to curated local rankings if offline or rate-limited.
- **Reader Experience**: Reading progress indicator bar, social share buttons (X, Facebook, WhatsApp, Copy Link with toast notification), local bookmarks (`localStorage`), weekly release schedule (`schedule.html`), validated newsletter signup, and local contact form handling.
- **SEO & Accessibility**: Unique per-page metadata, Open Graph + Twitter cards, canonical URLs, `WebSite` + `NewsMediaOrganization` + `Article` JSON-LD structured data, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, semantic landmarks, keyboard navigation, and mobile bottom navigation.

## File Structure

```text
issu-senpai-news/
├── index.html          # Homepage: breaking ticker, hero story, latest grid, trending, schedule, newsletter
├── category.html       # Category hub with filters, sort dropdown, bookmarks view, Load More
├── article.html        # Full article reader with progress bar, share actions, tags, related stories
├── search.html         # Search results page with category count chips
├── schedule.html       # Full weekly release schedule grouped by day with category filter
├── about.html          # Editorial mission and coverage scope
├── contact.html        # Validated contact form (stored locally in browser)
├── privacy.html        # Privacy policy
├── terms.html          # Terms of use
├── 404.html            # Custom 404 page
├── css/
│   └── styles.css      # Theme tokens, responsive 1280px layout, cards, mobile bottom nav
├── js/
│   ├── data.js         # 26 editorial articles across 6 categories, breaking news, weekly schedule
│   ├── live.js         # Optional Jikan & AniList trending API enrichment with safe fallback
│   └── app.js          # Routing, rendering, search, filters, sorting, pagination, bookmarks, theme, forms
├── favicon.svg         # Vector brand icon
├── site.webmanifest    # PWA manifest metadata
├── robots.txt          # Search crawler rules & sitemap pointer
├── sitemap.xml         # Sitemap listing all public pages and category hubs
└── README.md           # Documentation and deployment instructions
```

## Run Locally

Because everything is plain HTML, CSS, and JavaScript, any static HTTP server works without installing packages or running a build step:

```bash
cd issu-senpai-news
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Free Hosting on Vercel

1. Push the `issu-senpai-news` folder (or your repository containing it) to GitHub, GitLab, or Bitbucket.
2. Sign in to [Vercel](https://vercel.com) (free Hobby tier) and click **Add New Project**.
3. Import your repository.
4. Set **Framework Preset** to `Other` (no build command, no output override if `issu-senpai-news` is the repo root; or set **Root Directory** to `issu-senpai-news`).
5. Click **Deploy**. Your static site will be served globally over HTTPS at `https://<your-project>.vercel.app/`.
6. If using a custom domain or different `.vercel.app` subdomain, update the canonical URLs in the HTML `<head>` tags, `robots.txt`, and `sitemap.xml` to match your live domain.

## Google Search Console Setup

1. Open [Google Search Console](https://search.google.com/search-console) and click **Add property** -> **URL prefix** (e.g., `https://aninuez.vercel.app/`).
2. Verify ownership using the **HTML tag** meta verification method (add the `<meta name="google-site-verification" ...>` tag to `index.html`) or via DNS TXT record if using a custom domain.
3. Once verified, go to **Sitemaps** in the left navigation, enter `sitemap.xml`, and click **Submit**.
4. Use **URL Inspection** to test live indexing of `/` and key category URLs. Note that crawling and indexing timing is entirely Google's decision and may take anywhere from a few days to several weeks for new domains.

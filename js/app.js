/**
 * ANINUEZ — Core Application Logic (Vanilla JS)
 * Handles routing, theme, search, filter, sort, pagination, bookmarks,
 * newsletter, social share, reading progress, schedule, contact form, & live enrichment.
 */
(function (global) {
  "use strict";

  const STORAGE_KEYS = {
    theme: "issu_senpai_theme",
    bookmarks: "issu_senpai_bookmarks",
    newsletter: "issu_senpai_newsletter",
    contacts: "issu_senpai_contact_messages",
    adminArticles: "aninuez_admin_articles"
  };

  const PAGE_SIZE = 6;
  function isPrerendered(id) {
    return Array.isArray(DATA.PRERENDERED_IDS) && DATA.PRERENDERED_IDS.indexOf(id) !== -1;
  }
  function guideUrl(id) {
    return isPrerendered(id) ? "guides/" + encodeURIComponent(id) + "/" : "article.html?id=" + encodeURIComponent(id);
  }
  function categoryUrl(slug) {
    return DATA.CATEGORIES[slug] ? "category/" + encodeURIComponent(slug) + "/" : "category.html?cat=" + encodeURIComponent(slug);
  }

  const DATA = global.ISSU_DATA || {
    SITE_URL: "https://aninuez.vercel.app/",
    CATEGORIES: {},
    CATEGORY_ORDER: [],
    BREAKING_ITEMS: [],
    ARTICLES: [],
    SCHEDULE_DATA: []
  };

  /**
   * Normalize a custom admin article and merge aninuez_admin_articles (custom first)
   * into DATA.ARTICLES on load. Guarded with try/catch for storage safety.
   */
  function normalizeAdminArticle(item) {
    if (!item || typeof item !== "object" || !item.id || !item.title) return null;
    const category = DATA.CATEGORIES[item.category] ? item.category : "anime";
    const catInfo = DATA.CATEGORIES[category] || {};
    const publishedDate = item.publishedAt ? new Date(item.publishedAt) : new Date();
    const publishedAt = Number.isNaN(publishedDate.getTime())
      ? new Date().toISOString()
      : publishedDate.toISOString();
    const computedHours = Math.max(0, (Date.now() - new Date(publishedAt).getTime()) / 3600000);
    const body = Array.isArray(item.body)
      ? item.body.map(String).filter(Boolean)
      : String(item.body || "")
          .split(/\n+/)
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);
    const tags = Array.isArray(item.tags)
      ? item.tags.map(String).filter(Boolean)
      : String(item.tags || "")
          .split(",")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);

    const popularity =
      typeof item.popularity === "number"
        ? item.popularity
        : Number.isFinite(Number(item.popularity))
          ? Number(item.popularity)
          : 850;
    const trendingScore =
      typeof item.trendingScore === "number"
        ? item.trendingScore
        : Number.isFinite(Number(item.trendingScore))
          ? Number(item.trendingScore)
          : popularity;
    const normalizedStatus =
      item.status === "draft"
        ? "draft"
        : item.status === "completed"
          ? "completed"
          : item.status === "published"
            ? "published"
            : "ongoing";
    const dbStatus =
      item.dbStatus === "draft" || item.publishStatus === "draft" || normalizedStatus === "draft"
        ? "draft"
        : item.dbStatus === "published" || item.publishStatus === "published" || item.publishStatus === "scheduled"
          ? "published"
          : "";

    return {
      id: String(item.id),
      title: String(item.title),
      category: category,
      featured: Boolean(item.featured),
      excerpt: String(item.excerpt || ""),
      body: body.length ? body : [String(item.excerpt || item.title)],
      author: String(item.author || "ANINUEZ Editorial"),
      offsetHours: typeof item.offsetHours === "number" ? item.offsetHours : computedHours,
      publishedAt: publishedAt,
      tags: tags,
      popularity: popularity,
      trendingScore: trendingScore,
      status: normalizedStatus,
      dbStatus: dbStatus,
      publishStatus: item.publishStatus ? String(item.publishStatus) : "",
      gradient:
        item.gradient ||
        catInfo.gradient ||
        "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)",
      visualLabel: String(item.visualLabel || "EDITORIAL GUIDE"),
      image: item.image ? String(item.image) : ""
    };
  }

  function isArticlePubliclyVisible(article) {
    if (!article) return false;
    if (
      article.status === "draft" ||
      article.dbStatus === "draft" ||
      article.publishStatus === "draft"
    ) {
      return false;
    }
    if (article.publishedAt) {
      const ts = new Date(article.publishedAt).getTime();
      if (!Number.isNaN(ts) && ts > Date.now()) {
        return false;
      }
    }
    return true;
  }

  function mergeArticlesById(primaryList, secondaryList) {
    const seen = Object.create(null);
    const merged = [];
    primaryList.concat(secondaryList).forEach(function (article) {
      if (!article || !article.id || seen[article.id]) return;
      seen[article.id] = true;
      merged.push(article);
    });
    return merged;
  }

  function mergeAdminArticles() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.adminArticles);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return;

      const hiddenIds = Object.create(null);
      const visibleCustom = [];
      parsed.forEach(function (item) {
        const norm = normalizeAdminArticle(item);
        if (!norm) return;
        if (!isArticlePubliclyVisible(norm)) {
          hiddenIds[norm.id] = true;
          return;
        }
        visibleCustom.push(norm);
      });

      const baseList = DATA.ARTICLES.filter(function (a) {
        return !hiddenIds[a.id];
      });
      if (visibleCustom.length === 0 && baseList.length === DATA.ARTICLES.length) return;

      DATA.ARTICLES = mergeArticlesById(visibleCustom, baseList);
    } catch (_err) {
      // Ignore invalid JSON or restricted storage environments
    }
  }

  function mergeSupabaseArticles(remoteArticles) {
    if (!Array.isArray(remoteArticles) || remoteArticles.length === 0) return false;
    const hiddenIds = Object.create(null);
    const visibleRemote = [];
    remoteArticles.forEach(function (item) {
      const norm = normalizeAdminArticle(item);
      if (!norm) return;
      if (!isArticlePubliclyVisible(norm)) {
        hiddenIds[norm.id] = true;
        return;
      }
      visibleRemote.push(norm);
    });
    const baseList = DATA.ARTICLES.filter(function (a) {
      return !hiddenIds[a.id];
    });
    if (visibleRemote.length === 0 && baseList.length === DATA.ARTICLES.length) return false;
    DATA.ARTICLES = mergeArticlesById(visibleRemote, baseList);
    return true;
  }

  mergeAdminArticles();

  const state = {
    categorySlug: "all",
    activeFilter: "all",
    activeSort: "newest",
    visibleCount: PAGE_SIZE,
    searchQuery: "",
    searchCat: "all",
    scheduleDay: "Monday",
    schedulePageCat: "all"
  };

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getQueryParam(name) {
    const params = new URLSearchParams(global.location.search);
    return (params.get(name) || "").trim();
  }

  function formatRelativeTime(isoString) {
    const date = new Date(isoString);
    const diffMs = Date.now() - date.getTime();
    if (Number.isNaN(diffMs)) return "Recently";
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return diffMin + "m ago";
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return diffHours + "h ago";
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return diffDays + "d ago";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatFullDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function showToast(message) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      document.body.appendChild(region);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3000);
  }

  function getCategoryLabel(slug) {
    return (DATA.CATEGORIES[slug] && DATA.CATEGORIES[slug].name) || slug.toUpperCase();
  }

  function getArticleImageSrc(article) {
    if (article && article.image) return String(article.image);
    return "";
  }

  function getAbsoluteImageUrl(src) {
    const value = String(src || "").trim();
    if (!value) return DATA.SITE_URL + "favicon.svg";
    if (/^(https?:|data:)/i.test(value)) return value;
    return DATA.SITE_URL.replace(/\/$/, "") + "/" + value.replace(/^\.\//, "").replace(/^\//, "");
  }

  function renderCoverImageTag(src, altText, isHero) {
    if (!src) return "";
    const lazyAttr = isHero ? ' fetchpriority="high"' : ' loading="lazy"';
    return (
      '<img class="visual-cover-img" src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(altText) +
      '"' +
      lazyAttr +
      ' decoding="async" onerror="this.style.display=\'none\'">'
    );
  }

  /* --------------------------------------------------------------------------
     Theme Persistence (Dark / Light)
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", normalized === "light" ? "#F5F5F9" : "#0A0A0F");
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, normalized);
    } catch (_err) {
      // Ignore storage quota / privacy mode errors
    }

    const toggles = document.querySelectorAll("[data-theme-toggle]");
    toggles.forEach(function (btn) {
      const nextLabel = normalized === "dark" ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
      const labelSpan = btn.querySelector("[data-theme-label]");
      if (labelSpan) {
        labelSpan.textContent = normalized === "dark" ? "Light" : "Dark";
      }
      const icon = btn.querySelector("[data-theme-icon]");
      if (icon) {
        icon.innerHTML =
          normalized === "dark"
            ? '<path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.41 1.41M7.05 16.95l-1.41 1.41m12.72 0-1.41-1.41M7.05 7.05 5.64 5.64M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
            : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      }
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
    } catch (_err) {
      saved = "dark";
    }
    applyTheme(saved);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggleTheme);
    });
  }

  /* --------------------------------------------------------------------------
     Bookmarks (localStorage + Drawer + Filter)
     -------------------------------------------------------------------------- */
  function getBookmarks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookmarks);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveBookmarks(ids) {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(ids));
    } catch (_err) {
      // Ignore storage failures
    }
  }

  function isBookmarked(articleId) {
    return getBookmarks().indexOf(articleId) !== -1;
  }

  function updateBookmarkUI() {
    const ids = getBookmarks();
    document.querySelectorAll("[data-bookmark-count]").forEach(function (el) {
      el.textContent = String(ids.length);
    });

    document.querySelectorAll("[data-bookmark-id]").forEach(function (btn) {
      const id = btn.getAttribute("data-bookmark-id");
      const saved = ids.indexOf(id) !== -1;
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-label", saved ? "Remove bookmark" : "Bookmark story");
      btn.setAttribute("title", saved ? "Saved to bookmarks" : "Save to bookmarks");
    });

    renderBookmarksDrawer();
  }

  function toggleBookmark(articleId) {
    const ids = getBookmarks();
    const index = ids.indexOf(articleId);
    if (index === -1) {
      ids.unshift(articleId);
      saveBookmarks(ids);
      showToast("Saved to bookmarks");
    } else {
      ids.splice(index, 1);
      saveBookmarks(ids);
      showToast("Removed from bookmarks");
    }
    updateBookmarkUI();

    if (document.body.getAttribute("data-page") === "category" && state.activeFilter === "bookmarks") {
      renderCategoryResults();
    }
  }

  function renderBookmarksDrawer() {
    const listEl = document.getElementById("bookmarks-drawer-list");
    if (!listEl) return;
    const ids = getBookmarks();
    if (ids.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state"><p>No bookmarked stories yet.</p><p class="mono-time">Tap the bookmark icon on any story to save it for later.</p></div>';
      return;
    }

    const items = ids
      .map(function (id) {
        return DATA.ARTICLES.find(function (a) {
          return a.id === id;
        });
      })
      .filter(Boolean);

    listEl.innerHTML = items
      .map(function (article) {
        const url = guideUrl(article.id);
        const imgHtml = renderCoverImageTag(getArticleImageSrc(article), article.title, false);
        return (
          '<div class="bookmark-row">' +
          '  <a href="' + url + '" class="bookmark-thumb" style="background:' + escapeHtml(article.gradient || "") + ';">' +
          imgHtml +
          "  </a>" +
          '  <div class="bookmark-info">' +
          '    <span class="cat-badge" data-cat="' + escapeHtml(article.category) + '">' + escapeHtml(getCategoryLabel(article.category)) + "</span>" +
          '    <h3 class="trending-title" style="margin-top:6px;"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
          '    <span class="mono-time">' + escapeHtml(formatRelativeTime(article.publishedAt)) + "</span>" +
          "  </div>" +
          '  <button type="button" class="icon-btn" data-remove-bookmark="' + escapeHtml(article.id) + '" aria-label="Remove bookmark">&times;</button>' +
          "</div>"
        );
      })
      .join("");

    listEl.querySelectorAll("[data-remove-bookmark]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggleBookmark(btn.getAttribute("data-remove-bookmark"));
      });
    });
  }

  function openBookmarksDrawer() {
    const backdrop = document.getElementById("bookmarks-backdrop");
    if (!backdrop) return;
    renderBookmarksDrawer();
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    const closeBtn = backdrop.querySelector("[data-close-bookmarks]");
    if (closeBtn) closeBtn.focus();
  }

  function closeBookmarksDrawer() {
    const backdrop = document.getElementById("bookmarks-backdrop");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  function initBookmarks() {
    document.querySelectorAll("[data-open-bookmarks]").forEach(function (btn) {
      btn.addEventListener("click", openBookmarksDrawer);
    });
    document.querySelectorAll("[data-close-bookmarks]").forEach(function (btn) {
      btn.addEventListener("click", closeBookmarksDrawer);
    });
    const backdrop = document.getElementById("bookmarks-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) closeBookmarksDrawer();
      });
    }
    document.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-bookmark-id]");
      if (!btn) return;
      event.preventDefault();
      toggleBookmark(btn.getAttribute("data-bookmark-id"));
    });
    updateBookmarkUI();
  }

  /* --------------------------------------------------------------------------
     Search, Filter, Sort & Pagination Helpers
     -------------------------------------------------------------------------- */
  function searchArticles(query, categorySlug) {
    const q = String(query || "").trim().toLowerCase();
    const cat = categorySlug && categorySlug !== "all" ? categorySlug.toLowerCase() : null;

    return DATA.ARTICLES.filter(function (article) {
      if (cat && article.category !== cat) return false;
      if (!q) return true;
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        getCategoryLabel(article.category),
        article.author,
        (article.tags || []).join(" ")
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function filterArticles(articles, filterKey, categorySlug) {
    const list = articles.filter(function (article) {
      if (categorySlug && categorySlug !== "all" && categorySlug !== "bookmarks") {
        return article.category === categorySlug;
      }
      return true;
    });

    if (filterKey === "bookmarks" || categorySlug === "bookmarks") {
      const savedIds = getBookmarks();
      return list.filter(function (a) {
        return savedIds.indexOf(a.id) !== -1;
      });
    }
    if (filterKey === "ongoing") {
      return list.filter(function (a) {
        return a.status === "ongoing";
      });
    }
    if (filterKey === "completed") {
      return list.filter(function (a) {
        return a.status === "completed";
      });
    }
    if (filterKey === "popular") {
      return list.filter(function (a) {
        return a.popularity >= 750;
      });
    }
    if (filterKey === "latest") {
      return list.filter(function (a) {
        return a.offsetHours <= 24;
      });
    }
    return list;
  }

  function sortArticles(articles, sortKey) {
    const copy = articles.slice();
    if (sortKey === "oldest") {
      return copy.sort(function (a, b) {
        return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
      });
    }
    if (sortKey === "popular") {
      return copy.sort(function (a, b) {
        return b.popularity - a.popularity;
      });
    }
    return copy.sort(function (a, b) {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }

  /* --------------------------------------------------------------------------
     Card & Visual Rendering
     -------------------------------------------------------------------------- */
  function renderArticleCard(article) {
    const saved = isBookmarked(article.id);
    const catName = getCategoryLabel(article.category);
    const url = guideUrl(article.id);
    const imgHtml = renderCoverImageTag(getArticleImageSrc(article), article.title, false);

    return (
      '<article class="article-card">' +
      '  <a href="' + url + '" class="card-visual" style="background:' + escapeHtml(article.gradient || "") + ';">' +
      imgHtml +
      '    <div class="visual-scrim" aria-hidden="true"></div>' +
      '    <div class="visual-grid-overlay" aria-hidden="true"></div>' +
      '    <div class="visual-top-meta">' +
      '      <span class="cat-badge" data-cat="' + escapeHtml(article.category) + '">' + escapeHtml(catName) + "</span>" +
      '      <span class="visual-code">' + escapeHtml(article.visualLabel || catName) + "</span>" +
      "    </div>" +
      '    <div class="card-visual-bottom">' +
      '      <span class="status-pill">' + escapeHtml(article.status) + "</span>" +
      '      <span class="mono-time visual-time-label">' + escapeHtml(formatRelativeTime(article.publishedAt)) + "</span>" +
      "    </div>" +
      "  </a>" +
      '  <div class="card-body">' +
      '    <h3 class="card-title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
      '    <p class="card-excerpt">' + escapeHtml(article.excerpt) + "</p>" +
      '    <div class="card-footer">' +
      '      <span>By <strong>' + escapeHtml(article.author) + "</strong></span>" +
      '      <button type="button" class="bookmark-btn' + (saved ? " is-saved" : "") + '" data-bookmark-id="' + escapeHtml(article.id) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + (saved ? "Remove bookmark" : "Bookmark story") + '">' +
      '        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21V4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      "</article>"
    );
  }

  /* --------------------------------------------------------------------------
     Shared Header, Ticker, Nav Highlighting, Mobile Menu, Back-to-Top
     -------------------------------------------------------------------------- */
  function renderBreakingTicker() {
    const track = document.getElementById("breaking-ticker-track");
    if (!track || !DATA.BREAKING_ITEMS.length) return;
    const html = DATA.BREAKING_ITEMS.map(function (item) {
      return (
        '<a class="ticker-item" href="' + guideUrl(item.id) + '">' +
        '  <span class="ticker-cat">' + escapeHtml(item.label) + "</span>" +
        "  <span>" + escapeHtml(item.text) + "</span>" +
        "</a>"
      );
    }).join("");
    track.innerHTML = html + html;
  }

  function highlightActiveNav() {
    const page = document.body.getAttribute("data-page") || "";
    const cat = getQueryParam("cat").toLowerCase();

    document.querySelectorAll("[data-nav]").forEach(function (link) {
      const target = link.getAttribute("data-nav");
      let active = false;
      if (page === "home" && target === "home") active = true;
      if (page === "schedule" && target === "schedule") active = true;
      if (page === "search" && target === "search") active = true;
      if (page === "category") {
        if (target === cat) active = true;
        if (target === "browse") active = true;
      }
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function initHeaderSearchAndMenu() {
    document.querySelectorAll("[data-search-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const input = form.querySelector('input[type="search"], input[name="q"]');
        const q = input ? input.value.trim() : "";
        global.location.href = "search.html" + (q ? "?q=" + encodeURIComponent(q) : "");
      });
    });

    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", function () {
        const open = drawer.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (drawer && drawer.classList.contains("is-open")) {
          drawer.classList.remove("is-open");
          if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
        }
        closeBookmarksDrawer();
      }
    });
  }

  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    global.addEventListener(
      "scroll",
      function () {
        btn.classList.toggle("is-visible", global.scrollY > 320);
      },
      { passive: true }
    );
    btn.addEventListener("click", function () {
      global.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* --------------------------------------------------------------------------
     Newsletter Signup
     -------------------------------------------------------------------------- */
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function handleNewsletterSubmit(form) {
    const input = form.querySelector('input[type="email"]');
    const feedback = form.querySelector("[data-newsletter-feedback]");
    const email = input ? input.value.trim() : "";

    if (!validateEmail(email)) {
      if (feedback) {
        feedback.textContent = "Please enter a valid email address.";
        feedback.className = "form-feedback is-error";
      }
      if (input) input.focus();
      return;
    }

    try {
      localStorage.setItem(
        STORAGE_KEYS.newsletter,
        JSON.stringify({ email: email, savedAt: new Date().toISOString() })
      );
    } catch (_err) {
      // Ignore storage error
    }

    if (feedback) {
      feedback.textContent =
        "Newsletter launching soon — " +
        email +
        " is saved on this device only until launch (no mailing list submission was sent).";
      feedback.className = "form-feedback is-success";
    }
    showToast("Saved on this device until newsletter launch");
    form.reset();
  }

  function initNewsletter() {
    const form = document.getElementById("newsletter-form");
    if (!form) return;
    const feedback = form.querySelector("[data-newsletter-feedback]");
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEYS.newsletter);
      if (savedRaw && feedback) {
        const parsed = JSON.parse(savedRaw);
        if (parsed && parsed.email) {
          feedback.textContent =
            "Newsletter launching soon — " +
            parsed.email +
            " is saved on this device only until launch.";
          feedback.className = "form-feedback is-success";
        }
      }
    } catch (_err) {
      // Ignore
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      handleNewsletterSubmit(form);
    });
  }

  /* --------------------------------------------------------------------------
     Homepage (index.html)
     -------------------------------------------------------------------------- */
  function renderHeroStory() {
    const container = document.getElementById("hero-featured");
    if (!container) return;
    const hero =
      DATA.ARTICLES.find(function (a) {
        return a.featured;
      }) || DATA.ARTICLES[0];
    if (!hero) return;

    const url = guideUrl(hero.id);
    const catName = getCategoryLabel(hero.category);
    const imgHtml = renderCoverImageTag(getArticleImageSrc(hero), hero.title, true);

    container.innerHTML =
      '<article class="hero-card">' +
      '  <a href="' + url + '" class="hero-visual" style="background:' + escapeHtml(hero.gradient || "") + ';">' +
      imgHtml +
      '    <div class="visual-scrim" aria-hidden="true"></div>' +
      '    <div class="visual-grid-overlay" aria-hidden="true"></div>' +
      '    <div class="visual-top-meta">' +
      '      <span class="cat-badge" data-cat="' + escapeHtml(hero.category) + '">' + escapeHtml(catName) + "</span>" +
      '      <span class="visual-code">' + escapeHtml(hero.visualLabel || "FEATURED") + "</span>" +
      "    </div>" +
      '    <div class="visual-monogram" aria-hidden="true">ANINUEZ // ' + escapeHtml(catName.toUpperCase()) + "</div>" +
      "  </a>" +
      '  <div class="hero-content">' +
      '    <div class="hero-kicker">' +
      '      <span class="featured-flag">Featured Guide</span>' +
      '      <span class="mono-time">' + escapeHtml(formatRelativeTime(hero.publishedAt)) + "</span>" +
      "    </div>" +
      '    <h1 class="hero-title"><a href="' + url + '">' + escapeHtml(hero.title) + "</a></h1>" +
      '    <p class="hero-excerpt">' + escapeHtml(hero.excerpt) + "</p>" +
      '    <div class="hero-footer">' +
      '      <span class="mono-time">By ' + escapeHtml(hero.author) + " • " + escapeHtml(hero.status.toUpperCase()) + "</span>" +
      '      <a class="btn-primary" href="' + url + '">Read Full Guide</a>' +
      "    </div>" +
      "  </div>" +
      "</article>";
  }

  function renderFormatRails() {
    const rail = document.getElementById("home-format-rail");
    if (!rail || !DATA.CATEGORY_ORDER.length) return;

    rail.innerHTML = DATA.CATEGORY_ORDER.map(function (slug) {
      const cat = DATA.CATEGORIES[slug];
      if (!cat) return "";
      const count = DATA.ARTICLES.filter(function (a) {
        return a.category === slug;
      }).length;
      return (
        '<a class="format-rail-chip" href="' +
        categoryUrl(slug) +
        '" data-cat="' +
        escapeHtml(slug) +
        '">' +
        '  <span class="cat-badge" data-cat="' +
        escapeHtml(slug) +
        '">' +
        escapeHtml(cat.name) +
        "</span>" +
        '  <span class="mono-time">' +
        count +
        (count === 1 ? " guide" : " guides") +
        "</span>" +
        "</a>"
      );
    }).join("");
  }

  function renderEditorsPicks() {
    const grid = document.getElementById("editors-picks-grid");
    if (!grid) return;
    const hero =
      DATA.ARTICLES.find(function (a) {
        return a.featured;
      }) || DATA.ARTICLES[0];
    const heroId = hero ? hero.id : "";

    const pickIds = Array.isArray(DATA.EDITOR_PICK_IDS) ? DATA.EDITOR_PICK_IDS : [];
    const picks = pickIds
      .map(function (id) {
        return DATA.ARTICLES.find(function (a) {
          return a.id === id && a.id !== heroId;
        });
      })
      .filter(Boolean)
      .slice(0, 4);

    if (picks.length < 4) {
      DATA.ARTICLES.forEach(function (article) {
        if (picks.length < 4 && article.id !== heroId && picks.indexOf(article) === -1) {
          picks.push(article);
        }
      });
    }

    grid.innerHTML = picks.map(renderArticleCard).join("");
    updateBookmarkUI();
  }

  function renderLatestUpdates() {
    const grid = document.getElementById("latest-grid");
    if (!grid) return;
    const latest = sortArticles(DATA.ARTICLES, "newest").slice(0, 8);
    grid.innerHTML = latest.map(renderArticleCard).join("");
    updateBookmarkUI();
  }

  function renderTrendingItem(item, idx) {
    const href = item.href || guideUrl(item.id);
    const metaText = item.meta || item.popularity + " pts";
    const catGradient =
      item.gradient ||
      (DATA.CATEGORIES[item.category] && DATA.CATEGORIES[item.category].gradient) ||
      "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)";
    const imgHtml = renderCoverImageTag(item.image || "", item.title, false);

    return (
      '<li class="trending-item">' +
      '  <span class="trending-rank">' + (idx + 1) + "</span>" +
      '  <a class="trending-thumb" href="' + escapeHtml(href) + '" style="background:' + escapeHtml(catGradient) + ';">' +
      imgHtml +
      "  </a>" +
      '  <div class="trending-body">' +
      '    <h3 class="trending-title"><a href="' + escapeHtml(href) + '">' + escapeHtml(item.title) + "</a></h3>" +
      '    <div class="trending-meta">' +
      '      <span class="cat-badge" data-cat="' + escapeHtml(item.category) + '">' + escapeHtml(getCategoryLabel(item.category)) + "</span>" +
      "      <span>" + escapeHtml(metaText) + "</span>" +
      "    </div>" +
      "  </div>" +
      "</li>"
    );
  }

  async function renderTrendingSidebar() {
    const listEl = document.getElementById("trending-list");
    const badgeEl = document.getElementById("trending-source-badge");
    if (!listEl) return;

    // Immediate local render so sidebar is never blank
    const initial = sortArticles(DATA.ARTICLES, "popular").slice(0, 5);
    listEl.innerHTML = initial.map(renderTrendingItem).join("");

    if (!global.ISSU_LIVE || typeof global.ISSU_LIVE.fetchLiveTrending !== "function") return;
    const enriched = await global.ISSU_LIVE.fetchLiveTrending(DATA.ARTICLES);
    if (!enriched || !Array.isArray(enriched.items) || enriched.items.length === 0) return;

    if (badgeEl) {
      badgeEl.textContent = enriched.sourceLabel;
      badgeEl.classList.toggle("is-live", Boolean(enriched.isLive));
    }

    listEl.innerHTML = enriched.items.map(renderTrendingItem).join("");
  }

  function renderScheduleCards(items) {
    return items
      .map(function (entry) {
        return (
          '<article class="schedule-card">' +
          '  <div class="schedule-card-top">' +
          '    <span class="cat-badge" data-cat="' + escapeHtml(entry.category) + '">' + escapeHtml(getCategoryLabel(entry.category)) + "</span>" +
          '    <span class="mono-time">' + escapeHtml(entry.time) + "</span>" +
          "  </div>" +
          '  <h3 class="schedule-title"><a href="search.html?q=' + encodeURIComponent(entry.title) + '">' + escapeHtml(entry.title) + "</a></h3>" +
          '  <p class="schedule-ep">' + escapeHtml(entry.episode) + "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function initHomeSchedule() {
    const tabsEl = document.getElementById("home-schedule-tabs");
    const gridEl = document.getElementById("home-schedule-grid");
    if (!tabsEl || !gridEl || !DATA.SCHEDULE_DATA.length) return;

    const dayIndex = new Date().getDay();
    const mapDay = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    state.scheduleDay = mapDay[dayIndex] || "Monday";

    function paint() {
      tabsEl.innerHTML = DATA.SCHEDULE_DATA.map(function (dayObj) {
        const active = dayObj.day === state.scheduleDay;
        return (
          '<button type="button" class="filter-chip' + (active ? " is-active" : "") + '" data-schedule-day="' + escapeHtml(dayObj.day) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
          escapeHtml(dayObj.day) +
          "</button>"
        );
      }).join("");

      const selected =
        DATA.SCHEDULE_DATA.find(function (d) {
          return d.day === state.scheduleDay;
        }) || DATA.SCHEDULE_DATA[0];

      gridEl.innerHTML = renderScheduleCards(selected.items);

      tabsEl.querySelectorAll("[data-schedule-day]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.scheduleDay = btn.getAttribute("data-schedule-day");
          paint();
        });
      });
    }

    paint();
  }

  /* --------------------------------------------------------------------------
     Category Page (category.html?cat=...)
     -------------------------------------------------------------------------- */
  function renderCategoryResults() {
    const grid = document.getElementById("category-grid");
    const countEl = document.getElementById("category-result-count");
    const loadMoreBtn = document.getElementById("load-more-btn");
    if (!grid) return;

    const filtered = filterArticles(DATA.ARTICLES, state.activeFilter, state.categorySlug);
    const sorted = sortArticles(filtered, state.activeSort);
    const slice = sorted.slice(0, state.visibleCount);

    if (countEl) {
      countEl.textContent = sorted.length + (sorted.length === 1 ? " guide" : " guides");
    }

    if (slice.length === 0) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
        "  <h2>No stories match this filter</h2>" +
        "  <p>Try switching back to All or exploring another category.</p>" +
        '  <button type="button" class="btn-secondary" id="reset-category-filters">Reset Filters</button>' +
        "</div>";
      if (loadMoreBtn) loadMoreBtn.hidden = true;
      const resetBtn = document.getElementById("reset-category-filters");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          state.activeFilter = "all";
          state.visibleCount = PAGE_SIZE;
          syncCategoryChips();
          renderCategoryResults();
        });
      }
      return;
    }

    grid.innerHTML = slice.map(renderArticleCard).join("");
    updateBookmarkUI();

    if (loadMoreBtn) {
      const hasMore = slice.length < sorted.length;
      loadMoreBtn.hidden = !hasMore;
      loadMoreBtn.textContent = "Load More (" + (sorted.length - slice.length) + " remaining)";
    }
  }

  function loadMore() {
    state.visibleCount += PAGE_SIZE;
    renderCategoryResults();
  }

  function syncCategoryChips() {
    document.querySelectorAll("[data-cat-filter]").forEach(function (chip) {
      const key = chip.getAttribute("data-cat-filter");
      const active = key === state.activeFilter;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function initCategoryPage() {
    const catParam = getQueryParam("cat").toLowerCase();
    if (DATA.CATEGORIES[catParam]) {
      global.location.replace(categoryUrl(catParam));
      return;
    }
    const validCat = DATA.CATEGORIES[catParam] ? catParam : catParam === "bookmarks" ? "bookmarks" : "all";
    state.categorySlug = validCat;
    if (validCat === "bookmarks") {
      state.activeFilter = "bookmarks";
    }

    const titleEl = document.getElementById("category-title");
    const descEl = document.getElementById("category-description");
    if (validCat === "bookmarks") {
      if (titleEl) titleEl.textContent = "Saved Stories";
      if (descEl) descEl.textContent = "Your locally bookmarked stories across Anime, Manga, Manhwa, Manhua, Donghua, and Webnovels.";
      document.title = "Saved Bookmarks | ANINUEZ";
    } else if (DATA.CATEGORIES[validCat]) {
      const catInfo = DATA.CATEGORIES[validCat];
      if (titleEl) titleEl.textContent = catInfo.name + " Guides & Explainers";
      if (descEl) descEl.textContent = catInfo.description;
      document.title = catInfo.name + " Guides | ANINUEZ";
    } else {
      if (titleEl) titleEl.textContent = "All Editorial Guides";
      if (descEl) descEl.textContent = "Complete evergreen guide library across Anime, Manga, Manhwa, Manhua, Donghua, and Webnovels.";
      document.title = "Browse All Guides | ANINUEZ";
    }

    // Per-category canonical + meta so each ?cat= URL is a distinct indexable page
    const catCanonical = document.querySelector('link[rel="canonical"]');
    const catMetaDesc = document.querySelector('meta[name="description"]');
    if (DATA.CATEGORIES[validCat]) {
      const catUrl = DATA.SITE_URL + "category/" + encodeURIComponent(validCat) + "/";
      if (catCanonical) catCanonical.setAttribute("href", catUrl);
      if (catMetaDesc) catMetaDesc.setAttribute("content", DATA.CATEGORIES[validCat].description);
      setMetaTag("property", "og:title", DATA.CATEGORIES[validCat].name + " Guides | ANINUEZ");
      setMetaTag("property", "og:description", DATA.CATEGORIES[validCat].description);
      setMetaTag("property", "og:url", catUrl);
    } else {
      // all/bookmarks views duplicate homepage or are personal: keep out of index
      setMetaTag("name", "robots", "noindex,follow");
      if (catCanonical) catCanonical.setAttribute("href", DATA.SITE_URL);
    }

    document.querySelectorAll("[data-cat-filter]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.activeFilter = chip.getAttribute("data-cat-filter");
        state.visibleCount = PAGE_SIZE;
        syncCategoryChips();
        renderCategoryResults();
      });
    });

    const sortSelect = document.getElementById("category-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.activeSort = sortSelect.value;
        state.visibleCount = PAGE_SIZE;
        renderCategoryResults();
      });
    }

    const loadMoreBtn = document.getElementById("load-more-btn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", loadMore);
    }

    syncCategoryChips();
    renderCategoryResults();
  }

  /* --------------------------------------------------------------------------
     Article Page (article.html?id=...)
     -------------------------------------------------------------------------- */
  function copyShareLink(url) {
    const targetUrl = url || global.location.href;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard
        .writeText(targetUrl)
        .then(function () {
          showToast("Article link copied to clipboard");
        })
        .catch(function () {
          fallbackCopyText(targetUrl);
        });
    } else {
      fallbackCopyText(targetUrl);
    }
  }

  function fallbackCopyText(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("Article link copied to clipboard");
    } catch (_err) {
      showToast("Copy unavailable in this browser");
    }
    area.remove();
  }

  function shareArticle(platform, article) {
    const pageUrl = global.location.href;
    const text = article.title + " — ANINUEZ";
    if (platform === "copy") {
      copyShareLink(pageUrl);
      return;
    }
    let shareUrl = "";
    if (platform === "x") {
      shareUrl = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(pageUrl);
    } else if (platform === "facebook") {
      shareUrl = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(pageUrl);
    } else if (platform === "whatsapp") {
      shareUrl = "https://api.whatsapp.com/send?text=" + encodeURIComponent(text + " " + pageUrl);
    }
    if (shareUrl) {
      global.open(shareUrl, "_blank", "noopener,noreferrer");
    }
  }

  function setMetaTag(attrName, attrValue, content) {
    let tag = document.querySelector('meta[' + attrName + '="' + attrValue + '"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attrName, attrValue);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  }

  function injectArticleJsonLd(article, absImageUrl) {
    const existing = document.getElementById("article-jsonld");
    if (existing) existing.remove();
    const existingBreadcrumb = document.getElementById("breadcrumb-jsonld");
    if (existingBreadcrumb) existingBreadcrumb.remove();

    const articleUrl = DATA.SITE_URL + guideUrl(article.id);
    const catName = getCategoryLabel(article.category);
    const catUrl = DATA.SITE_URL + "category/" + encodeURIComponent(article.category) + "/";

    const script = document.createElement("script");
    script.id = "article-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.excerpt,
      image: absImageUrl,
      datePublished: article.publishedAt,
      dateModified: article.publishedAt,
      author: {
        "@type": "Organization",
        name: article.author
      },
      publisher: {
        "@type": "NewsMediaOrganization",
        name: "ANINUEZ",
        url: DATA.SITE_URL
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": articleUrl
      }
    });
    document.head.appendChild(script);

    const breadcrumbScript = document.createElement("script");
    breadcrumbScript.id = "breadcrumb-jsonld";
    breadcrumbScript.type = "application/ld+json";
    breadcrumbScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: DATA.SITE_URL
        },
        {
          "@type": "ListItem",
          position: 2,
          name: catName,
          item: catUrl
        },
        {
          "@type": "ListItem",
          position: 3,
          name: article.title,
          item: articleUrl
        }
      ]
    });
    document.head.appendChild(breadcrumbScript);
  }

  let readingProgressScrollHandler = null;
  let supabaseSyncPending = false;

  function initReadingProgress() {
    const bar = document.getElementById("reading-progress-bar");
    const target = document.getElementById("article-body-content");
    if (readingProgressScrollHandler) {
      global.removeEventListener("scroll", readingProgressScrollHandler);
      readingProgressScrollHandler = null;
    }
    if (!bar || !target) return;

    function updateProgress() {
      const rect = target.getBoundingClientRect();
      const total = target.offsetHeight - global.innerHeight * 0.45;
      const progressed = Math.max(0, -rect.top + global.innerHeight * 0.2);
      const pct = total > 0 ? Math.min(100, Math.round((progressed / total) * 100)) : 100;
      bar.style.width = pct + "%";
    }

    readingProgressScrollHandler = updateProgress;
    global.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  function initArticlePage() {
    const id = getQueryParam("id");
    if (id && isPrerendered(id)) {
      global.location.replace(guideUrl(id));
      return;
    }
    const article =
      DATA.ARTICLES.find(function (a) {
        return a.id === id;
      }) || (id ? null : DATA.ARTICLES[0]);

    const shell = document.getElementById("article-shell");
    if (!shell) return;

    if (!article) {
      if (id && supabaseSyncPending) {
        shell.innerHTML =
          '<div class="empty-state">' +
          "  <h1>Loading story...</h1>" +
          "  <p>Checking the ANINUEZ archive for this guide.</p>" +
          "</div>";
        return;
      }
      document.title = "Story Not Found | ANINUEZ";
      setMetaTag("name", "robots", "noindex,follow");
      shell.innerHTML =
        '<div class="empty-state">' +
        "  <h1>Story not found</h1>" +
        "  <p>The requested article could not be located in our archive.</p>" +
        '  <a class="btn-primary" href="index.html">Back to Home</a>' +
        "</div>";
      return;
    }

    const catName = getCategoryLabel(article.category);
    const articleUrl = DATA.SITE_URL + guideUrl(article.id);
    const imgSrc = getArticleImageSrc(article);
    const absImageUrl = getAbsoluteImageUrl(imgSrc || ("https://aninuez.vercel.app/images/" + encodeURIComponent(article.id) + ".jpg"));

    document.title = article.title + " | ANINUEZ";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", article.excerpt);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", articleUrl);

    setMetaTag("property", "og:title", article.title + " | ANINUEZ");
    setMetaTag("property", "og:description", article.excerpt);
    setMetaTag("property", "og:url", articleUrl);
    setMetaTag("property", "og:image", absImageUrl);
    setMetaTag("name", "twitter:title", article.title + " | ANINUEZ");
    setMetaTag("name", "twitter:description", article.excerpt);
    setMetaTag("name", "twitter:image", absImageUrl);

    injectArticleJsonLd(article, absImageUrl);

    const saved = isBookmarked(article.id);
    const heroImgHtml = renderCoverImageTag(imgSrc, article.title, true);
    const paragraphsHtml = article.body
      .map(function (para, idx) {
        if (para.indexOf("## ") === 0) return "<h2>" + escapeHtml(para.slice(3)) + "</h2>";
        var richPara = escapeHtml(para).replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, function (m, id, text) {
          return '<a href="' + guideUrl(id) + '">' + text + "</a>";
        });
        return '<p class="' + (idx === 0 ? "article-lead" : "") + '">' + richPara + "</p>";
      })
      .join("");

    // Tag pills are non-clickable labels until genuine tag pages exist.
    const tagsHtml = (article.tags || [])
      .map(function (tag) {
        return '<span class="tag-pill">' + escapeHtml(tag) + "</span>";
      })
      .join("");

    // Related ranking: same series tag, then shared intent/topic tags,
    // then same category, then original order (stable fallback).
    const INTENT_TAGS = ["Beginner Guide", "Watch Order", "Reading Guide", "Comparison", "Recommendations", "Explainer", "Worldbuilding"];
    const TOPIC_TAGS = ["Action", "Dark Fantasy", "Fantasy", "Mystery", "Thriller", "Progression Fantasy", "Cultivation", "Xianxia", "Xuanhuan", "Wuxia", "Reincarnation", "Supernatural", "Adventure", "Shonen", "Seinen", "Shojo", "Josei", "Completed", "Ongoing", "2D Animation", "3D Animation", "Light Novel", "Web Novel"];
    const isSeriesTag = function (t) {
      return INTENT_TAGS.indexOf(t) === -1 && TOPIC_TAGS.indexOf(t) === -1;
    };
    const articleTags = article.tags || [];
    const articleSeries = articleTags.filter(isSeriesTag);
    const relatedRank = function (a) {
      const tags = a.tags || [];
      const sameSeries = tags.some(function (t) {
        return isSeriesTag(t) && articleSeries.indexOf(t) !== -1;
      }) ? 1 : 0;
      const shared = tags.filter(function (t) {
        return !isSeriesTag(t) && articleTags.indexOf(t) !== -1;
      }).length;
      const sameCategory = a.category === article.category ? 1 : 0;
      return [sameSeries, shared, sameCategory];
    };
    const related = DATA.ARTICLES.filter(function (a) {
      return a.id !== article.id;
    })
      .map(function (a, idx) { return { a: a, idx: idx, rank: relatedRank(a) }; })
      .sort(function (x, y) {
        for (let i = 0; i < 3; i++) {
          if (y.rank[i] !== x.rank[i]) return y.rank[i] - x.rank[i];
        }
        return x.idx - y.idx;
      })
      .slice(0, 3)
      .map(function (x) { return x.a; });

    shell.innerHTML =
      '<article>' +
      '  <nav class="breadcrumb" aria-label="Breadcrumb">' +
      '    <ol class="breadcrumb-list">' +
      '      <li><a href="index.html">Home</a></li>' +
      '      <li><a href="' + categoryUrl(article.category) + '">' + escapeHtml(catName) + "</a></li>" +
      '      <li aria-current="page"><span>' + escapeHtml(article.title) + "</span></li>" +
      "    </ol>" +
      "  </nav>" +
      '  <header class="article-header">' +
      '    <div class="hero-kicker">' +
      '      <a class="cat-badge" data-cat="' + escapeHtml(article.category) + '" href="' + categoryUrl(article.category) + '">' + escapeHtml(catName) + "</a>" +
      '      <span class="status-pill">' + escapeHtml(article.status) + "</span>" +
      "    </div>" +
      '    <h1 class="article-headline">' + escapeHtml(article.title) + "</h1>" +
      '    <div class="article-byline">' +
      '      <div class="byline-meta">' +
      "        <span>By <strong>" + escapeHtml(article.author) + "</strong></span>" +
      '        <time class="mono-time" datetime="' + escapeHtml(article.publishedAt) + '">' + escapeHtml(formatFullDate(article.publishedAt)) + " (" + escapeHtml(formatRelativeTime(article.publishedAt)) + ")</time>" +
      "      </div>" +
      '      <button type="button" class="btn-secondary" data-bookmark-id="' + escapeHtml(article.id) + '" aria-pressed="' + (saved ? "true" : "false") + '">' +
      "        <span>" + (saved ? "Bookmarked" : "Bookmark Story") + "</span>" +
      "      </button>" +
      "    </div>" +
      "  </header>" +
      '  <figure class="article-hero-figure">' +
      '    <div class="article-hero-visual" style="background:' + escapeHtml(article.gradient || "") + ';">' +
      heroImgHtml +
      '      <div class="visual-scrim" aria-hidden="true"></div>' +
      '      <div class="visual-grid-overlay" aria-hidden="true"></div>' +
      '      <div class="visual-top-meta">' +
      '        <span class="visual-code">' + escapeHtml(article.visualLabel || catName) + "</span>" +
      '        <span class="visual-code">' + escapeHtml(catName.toUpperCase()) + " DESK</span>" +
      "      </div>" +
      '      <div class="visual-monogram" aria-hidden="true">ANINUEZ NEWS</div>' +
      "    </div>" +
      '    <figcaption class="article-hero-caption">Cover art &copy; respective owners. Image via public sources for editorial identification.</figcaption>' +
      "  </figure>" +
      '  <div id="article-body-content" class="article-prose">' + paragraphsHtml + "</div>" +
      '  <section class="sources-box" aria-labelledby="sources-heading">' +
      '    <h2 id="sources-heading">Sources &amp; Verification</h2>' +
      "    <ul>" +
      "      <li>Evergreen editorial reference prepared by <strong>" + escapeHtml(article.author) + "</strong> using official published series catalogs, volume/episode structures, and creator credits.</li>" +
      "      <li>Live popularity and seasonal airing charts across ANINUEZ come from public read-only APIs (<a href=\"https://jikan.moe/\" target=\"_blank\" rel=\"noopener noreferrer\">Jikan / MyAnimeList</a> and <a href=\"https://anilist.co/\" target=\"_blank\" rel=\"noopener noreferrer\">AniList GraphQL</a>).</li>" +
      "      <li>Always verify official release dates, episode counts, and licensing announcements directly from official publishers, studios, and streaming platforms.</li>" +
      "    </ul>" +
      '    <div class="sources-links">' +
      '      <a href="about.html#sources-credits">Sources &amp; Credits Policy</a>' +
      '      <a href="contact.html">Report a Correction</a>' +
      "    </div>" +
      "  </section>" +
      '  <aside class="author-box" aria-label="Editorial team information">' +
      '    <div class="author-avatar" aria-hidden="true">AN</div>' +
      '    <div class="author-box-body">' +
      '      <div class="author-box-head">' +
      "        <strong>" + escapeHtml(article.author) + "</strong>" +
      '        <span class="mono-time">ANINUEZ Editorial Team</span>' +
      "      </div>" +
      "      <p>Compiled by the ANINUEZ " + escapeHtml(catName) + " editorial desk. We write spoiler-conscious beginner guides, watch/read orders, and format explainers without unverified rumor clickbait.</p>" +
      '      <a class="section-link" href="about.html">About our team &amp; Editorial Policy &rarr;</a>' +
      "    </div>" +
      "  </aside>" +
      '  <div class="share-bar">' +
      '    <strong>Share this story</strong>' +
      '    <div class="share-buttons">' +
      '      <button type="button" class="btn-secondary" data-share="x">X / Twitter</button>' +
      '      <button type="button" class="btn-secondary" data-share="facebook">Facebook</button>' +
      '      <button type="button" class="btn-secondary" data-share="whatsapp">WhatsApp</button>' +
      '      <button type="button" class="btn-primary" data-share="copy">Copy Link</button>' +
      "    </div>" +
      "  </div>" +
      '  <div class="tag-list" aria-label="Article tags">' + tagsHtml + "</div>" +
      "</article>" +
      '<section class="related-section" aria-labelledby="related-heading">' +
      '  <div class="section-header"><h2 id="related-heading" class="section-title">Related Stories</h2></div>' +
      '  <div class="article-grid three-col">' + related.map(renderArticleCard).join("") + "</div>" +
      "</section>";

    shell.querySelectorAll("[data-share]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        shareArticle(btn.getAttribute("data-share"), article);
      });
    });

    updateBookmarkUI();
    initReadingProgress();
  }

  /* --------------------------------------------------------------------------
     Search Page (search.html?q=...)
     -------------------------------------------------------------------------- */
  function renderSearchResults() {
    const resultsGrid = document.getElementById("search-results-grid");
    const countEl = document.getElementById("search-result-count");
    const chipsEl = document.getElementById("search-cat-chips");
    if (!resultsGrid) return;

    const allMatches = searchArticles(state.searchQuery, "all");
    const filteredMatches =
      state.searchCat === "all"
        ? allMatches
        : allMatches.filter(function (a) {
            return a.category === state.searchCat;
          });

    if (chipsEl) {
      const counts = { all: allMatches.length };
      DATA.CATEGORY_ORDER.forEach(function (slug) {
        counts[slug] = 0;
      });
      allMatches.forEach(function (a) {
        counts[a.category] = (counts[a.category] || 0) + 1;
      });

      const chipKeys = ["all"].concat(DATA.CATEGORY_ORDER);
      chipsEl.innerHTML = chipKeys
        .map(function (key) {
          const active = key === state.searchCat;
          const label = key === "all" ? "All" : getCategoryLabel(key);
          return (
            '<button type="button" class="filter-chip' + (active ? " is-active" : "") + '" data-search-cat="' + escapeHtml(key) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
            escapeHtml(label) +
            ' <span class="chip-count">(' + counts[key] + ")</span>" +
            "</button>"
          );
        })
        .join("");

      chipsEl.querySelectorAll("[data-search-cat]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.searchCat = btn.getAttribute("data-search-cat");
          renderSearchResults();
        });
      });
    }

    if (countEl) {
      const label = state.searchQuery ? ' for "' + state.searchQuery + '"' : " across all stories";
      countEl.textContent = filteredMatches.length + (filteredMatches.length === 1 ? " result" : " results") + label;
    }

    if (filteredMatches.length === 0) {
      resultsGrid.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
        "  <h2>No matching guides found</h2>" +
        '  <p>Try searching for another keyword like "Anime", "Solo Leveling", "Manhwa", or "Watch Order".</p>' +
        '  <button type="button" class="btn-secondary" id="clear-search-btn">Show All Guides</button>' +
        "</div>";
      const clearBtn = document.getElementById("clear-search-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          state.searchQuery = "";
          state.searchCat = "all";
          const input = document.getElementById("search-page-input");
          if (input) input.value = "";
          renderSearchResults();
        });
      }
      return;
    }

    resultsGrid.innerHTML = sortArticles(filteredMatches, "newest").map(renderArticleCard).join("");
    updateBookmarkUI();
  }

  function initSearchPage() {
    state.searchQuery = getQueryParam("q");
    const input = document.getElementById("search-page-input");
    const form = document.getElementById("search-page-form");
    if (input) input.value = state.searchQuery;

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        state.searchQuery = input ? input.value.trim() : "";
        const nextUrl = "search.html" + (state.searchQuery ? "?q=" + encodeURIComponent(state.searchQuery) : "");
        global.history.replaceState(null, "", nextUrl);
        renderSearchResults();
      });
    }

    renderSearchResults();
  }

  /* --------------------------------------------------------------------------
     Schedule Page (schedule.html)
     -------------------------------------------------------------------------- */
  function renderSchedulePage() {
    const container = document.getElementById("schedule-weekly-list");
    if (!container) return;

    const html = DATA.SCHEDULE_DATA.map(function (dayObj) {
      const items =
        state.schedulePageCat === "all"
          ? dayObj.items
          : dayObj.items.filter(function (item) {
              return item.category === state.schedulePageCat;
            });

      return (
        '<section class="schedule-day-group" aria-label="' + escapeHtml(dayObj.day) + ' sample schedule">' +
        '  <div class="schedule-day-heading">' +
        "    <h2>" + escapeHtml(dayObj.day) + "</h2>" +
        '    <span class="mono-time">' + items.length + (items.length === 1 ? " sample entry" : " sample entries") + "</span>" +
        "  </div>" +
        (items.length > 0
          ? '<div class="schedule-grid">' + renderScheduleCards(items) + "</div>"
          : '<p class="mono-time">No sample entries in this category for ' + escapeHtml(dayObj.day) + ".</p>") +
        "</section>"
      );
    }).join("");

    container.innerHTML = html;
  }

  function formatAiringTimestamp(epochSeconds) {
    if (!epochSeconds) return "Currently Releasing";
    const date = new Date(epochSeconds * 1000);
    if (Number.isNaN(date.getTime())) return "Currently Releasing";
    return date.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  async function renderLiveAiringSchedule() {
    const gridEl = document.getElementById("live-airing-grid");
    const badgeEl = document.getElementById("live-airing-badge");
    const statusEl = document.getElementById("live-airing-status");
    if (!gridEl) return;

    if (badgeEl) {
      badgeEl.textContent = "Loading • AniList";
      badgeEl.classList.remove("is-live");
    }
    if (statusEl) {
      statusEl.textContent = "Fetching real currently-airing anime from the AniList GraphQL public API (no API key)...";
    }
    gridEl.innerHTML = '<div class="live-airing-fallback"><p class="mono-time">Loading live seasonal airing data from AniList...</p></div>';

    if (!global.ISSU_LIVE || typeof global.ISSU_LIVE.fetchCurrentlyAiring !== "function") {
      if (badgeEl) badgeEl.textContent = "AniList Unavailable";
      if (statusEl) statusEl.textContent = "Source: AniList GraphQL Public API (unavailable).";
      gridEl.innerHTML =
        '<div class="live-airing-fallback">' +
        "  <p><strong>Live AniList feed is currently unavailable.</strong></p>" +
        "  <p>Please check official streaming platforms or browse the sample weekly planner below.</p>" +
        "</div>";
      return;
    }

    const result = await global.ISSU_LIVE.fetchCurrentlyAiring();
    if (!result || !result.isLive || !Array.isArray(result.items) || result.items.length === 0) {
      if (badgeEl) {
        badgeEl.textContent = "AniList Offline";
        badgeEl.classList.remove("is-live");
      }
      if (statusEl) {
        statusEl.textContent = "Source: AniList GraphQL Public API — could not load live data right now.";
      }
      gridEl.innerHTML =
        '<div class="live-airing-fallback">' +
        "  <p><strong>Unable to load live currently-airing anime from AniList right now.</strong></p>" +
        "  <p>The AniList public API may be unreachable or rate-limited in your network. You can retry below or browse the sample weekly watch &amp; read planner.</p>" +
        '  <button type="button" class="btn-secondary" id="retry-live-airing">Retry AniList Fetch</button>' +
        "</div>";
      const retryBtn = document.getElementById("retry-live-airing");
      if (retryBtn) {
        retryBtn.addEventListener("click", renderLiveAiringSchedule);
      }
      return;
    }

    if (badgeEl) {
      badgeEl.textContent = result.sourceLabel || "Live • AniList API";
      badgeEl.classList.add("is-live");
    }
    if (statusEl) {
      statusEl.textContent =
        "Source: AniList GraphQL Public API (live read-only query, times shown in your local browser timezone). Always verify official simulcast times with licensed platforms.";
    }

    gridEl.innerHTML = result.items
      .map(function (item) {
        const epBadge = item.nextEpisode ? "Ep " + item.nextEpisode : "Airing";
        const airLabel = item.airingAt
          ? "Next (" + epBadge + "): " + formatAiringTimestamp(item.airingAt)
          : (item.episodes ? item.episodes + " episodes • " : "") + "Currently Releasing";
        const genresText = item.genres && item.genres.length ? item.genres.join(" • ") : "Anime";
        return (
          '<article class="schedule-card live-airing-card">' +
          '  <div class="schedule-card-top">' +
          '    <span class="cat-badge" data-cat="anime">' + escapeHtml(item.format || "TV") + "</span>" +
          '    <span class="status-pill">' + escapeHtml(epBadge) + "</span>" +
          "  </div>" +
          '  <h3 class="schedule-title"><a href="' + escapeHtml(item.siteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.title) + "</a></h3>" +
          '  <p class="schedule-ep">' + escapeHtml(airLabel) + "</p>" +
          '  <p class="mono-time">' + escapeHtml(genresText) + " • Source: AniList</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function initSchedulePage() {
    const chips = document.querySelectorAll("[data-schedule-cat]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.schedulePageCat = chip.getAttribute("data-schedule-cat");
        chips.forEach(function (c) {
          const active = c.getAttribute("data-schedule-cat") === state.schedulePageCat;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderSchedulePage();
      });
    });
    renderSchedulePage();
    renderLiveAiringSchedule();
  }

  /* --------------------------------------------------------------------------
     Contact Form (contact.html)
     -------------------------------------------------------------------------- */
  function initContactPage() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("contact-feedback");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = (form.querySelector("#contact-name").value || "").trim();
      const email = (form.querySelector("#contact-email").value || "").trim();
      const topic = (form.querySelector("#contact-topic").value || "").trim();
      const message = (form.querySelector("#contact-message").value || "").trim();

      if (name.length < 2) {
        feedback.textContent = "Please enter your name (at least 2 characters).";
        feedback.className = "form-feedback is-error";
        return;
      }
      if (!validateEmail(email)) {
        feedback.textContent = "Please enter a valid email address.";
        feedback.className = "form-feedback is-error";
        return;
      }
      if (message.length < 10) {
        feedback.textContent = "Please include a message of at least 10 characters.";
        feedback.className = "form-feedback is-error";
        return;
      }

      try {
        const existingRaw = localStorage.getItem(STORAGE_KEYS.contacts);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        existing.push({
          name: name,
          email: email,
          topic: topic,
          message: message,
          submittedAt: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(existing));
      } catch (_err) {
        // Ignore storage restrictions
      }

      feedback.textContent = "Thank you, " + name + ". Your message has been recorded locally in your browser.";
      feedback.className = "form-feedback is-success";
      showToast("Message saved locally");
      form.reset();
    });
  }

  function rerenderCurrentPage() {
    updateBookmarkUI();
    const drawer = document.getElementById("bookmarks-drawer");
    if (drawer && !drawer.hidden) {
      renderBookmarksDrawer();
    }

    const page = document.body.getAttribute("data-page");
    if (page === "home") {
      renderHeroStory();
      renderFormatRails();
      renderEditorsPicks();
      renderLatestUpdates();
      renderTrendingSidebar();
    } else if (page === "category") {
      renderCategoryResults();
    } else if (page === "article") {
      initArticlePage();
    } else if (page === "search") {
      renderSearchResults();
    }
  }

  async function loadSupabaseArticles() {
    if (!global.ANINUEZ_DB || typeof global.ANINUEZ_DB.fetchPublishedArticles !== "function") {
      return;
    }
    const page = document.body.getAttribute("data-page");
    let mergedAny = false;
    try {
      const remoteArticles = await global.ANINUEZ_DB.fetchPublishedArticles();
      mergedAny = mergeSupabaseArticles(remoteArticles);
    } catch (_err) {
      // Silently keep built-in and local articles if fetch fails or table is missing
    } finally {
      supabaseSyncPending = false;
      if (mergedAny || page === "article") {
        rerenderCurrentPage();
      }
    }
  }

  /* --------------------------------------------------------------------------
     Bootstrap
     -------------------------------------------------------------------------- */
  function init() {
    const hasSupabase =
      Boolean(global.ANINUEZ_DB && typeof global.ANINUEZ_DB.fetchPublishedArticles === "function");
    supabaseSyncPending = hasSupabase;

    initTheme();
    initHeaderSearchAndMenu();
    highlightActiveNav();
    renderBreakingTicker();
    initBookmarks();
    initNewsletter();
    initBackToTop();

    const page = document.body.getAttribute("data-page");
    if (page === "home") {
      renderHeroStory();
      renderFormatRails();
      renderEditorsPicks();
      renderLatestUpdates();
      renderTrendingSidebar();
      initHomeSchedule();
    } else if (page === "category") {
      initCategoryPage();
    } else if (page === "article") {
      initArticlePage();
    } else if (page === "search") {
      initSearchPage();
    } else if (page === "schedule") {
      initSchedulePage();
    } else if (page === "contact") {
      initContactPage();
    }

    if (hasSupabase) {
      loadSupabaseArticles();
    }
  }

  global.ISSU_APP = {
    searchArticles: searchArticles,
    filterArticles: filterArticles,
    sortArticles: sortArticles,
    loadMore: loadMore,
    formatRelativeTime: formatRelativeTime,
    toggleBookmark: toggleBookmark,
    toggleTheme: toggleTheme,
    validateEmail: validateEmail,
    handleNewsletterSubmit: handleNewsletterSubmit,
    copyShareLink: copyShareLink,
    shareArticle: shareArticle
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);

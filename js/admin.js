/**
 * ANINUEZ — Local Admin Desk (Noindex, Device-Only Storage)
 * Auth via SHA-256 hash in localStorage (aninuez_admin_hash).
 * Custom articles persisted in localStorage (aninuez_admin_articles).
 */
(function (global) {
  "use strict";

  const KEYS = {
    theme: "issu_senpai_theme",
    bookmarks: "issu_senpai_bookmarks",
    newsletter: "issu_senpai_newsletter",
    adminHash: "aninuez_admin_hash",
    adminArticles: "aninuez_admin_articles",
    adminSession: "aninuez_admin_session",
    formDraft: "aninuez_admin_form_draft",
    activityLog: "aninuez_admin_activity"
  };

  const MAX_IMAGE_WARN_BYTES = 500 * 1024;
  const MAX_ACTIVITY_ITEMS = 20;
  const AUTOSAVE_DELAY_MS = 2000;
  const DATA = global.ISSU_DATA || {
    SITE_URL: "https://aninuez.vercel.app/",
    CATEGORIES: {},
    CATEGORY_ORDER: ["anime", "manga", "manhwa", "manhua", "donghua", "webnovel"],
    ARTICLES: []
  };

  const state = {
    authenticated: false,
    uploadedDataUrl: "",
    editingId: "",
    editingOrigin: "",
    searchQuery: "",
    filterCategory: "all",
    filterStatus: "all",
    filterOrigin: "all",
    sortBy: "newest",
    mediaSearch: "",
    autosaveTimer: null,
    draftRestoredOnce: false,
    sbSession: null,
    dbArticles: [],
    dbStatus: "idle",
    dbStatusText: "Checking...",
    dbError: "",
    syncStatusState: "idle",
    syncStatusText: ""
  };

  /* --------------------------------------------------------------------------
     Utilities & Pure-JS SHA-256 Fallback
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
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

  function setFeedback(el, message, isError) {
    if (!el) return;
    el.textContent = message || "";
    if (!message) {
      el.className = "form-feedback";
      return;
    }
    el.className = "form-feedback " + (isError ? "is-error" : "is-success");
  }

  function fallbackSha256Hex(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    const result = [];
    const words = [];
    const utf8 = unescape(encodeURIComponent(ascii));
    const asciiBitLength = utf8.length * 8;

    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    let msg = utf8 + "\x80";
    while ((msg.length * 8) % 512 !== 448) {
      msg += "\x00";
    }
    for (let i = 0; i < msg.length; i += 1) {
      words[i >> 2] |= msg.charCodeAt(i) << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength | 0;

    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i += 1) {
        if (i >= 16) {
          const w15 = w[i - 15];
          const w2 = w[i - 2];
          const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
          const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        const a = hash[0];
        const b = hash[1];
        const c = hash[2];
        const d = hash[3];
        const e = hash[4];
        const f = hash[5];
        const g = hash[6];
        const h = hash[7];
        const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + k[i] + w[i]) | 0;
        const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;

        hash[7] = g;
        hash[6] = f;
        hash[5] = e;
        hash[4] = (d + temp1) | 0;
        hash[3] = c;
        hash[2] = b;
        hash[1] = a;
        hash[0] = (temp1 + temp2) | 0;
      }
      for (let i = 0; i < 8; i += 1) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (let i = 0; i < 8; i += 1) {
      for (let j = 3; j >= 0; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result.push((b < 16 ? "0" : "") + b.toString(16));
      }
    }
    return result.join("");
  }

  async function sha256Hex(text) {
    const input = String(text || "");
    if (global.crypto && global.crypto.subtle && typeof global.TextEncoder === "function") {
      const encoded = new TextEncoder().encode(input);
      const buffer = await global.crypto.subtle.digest("SHA-256", encoded);
      return Array.from(new Uint8Array(buffer))
        .map(function (byte) {
          return byte.toString(16).padStart(2, "0");
        })
        .join("");
    }
    return fallbackSha256Hex(input);
  }

  /* --------------------------------------------------------------------------
     Theme Persistence
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", normalized === "light" ? "#F5F5F9" : "#0A0A0F");
    }
    try {
      localStorage.setItem(KEYS.theme, normalized);
    } catch (_err) {
      // Ignore storage error
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      const labelSpan = btn.querySelector("[data-theme-label]");
      if (labelSpan) labelSpan.textContent = normalized === "dark" ? "Light" : "Dark";
      const icon = btn.querySelector("[data-theme-icon]");
      if (icon) {
        icon.innerHTML =
          normalized === "dark"
            ? '<path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.41 1.41M7.05 16.95l-1.41 1.41m12.72 0-1.41-1.41M7.05 7.05 5.64 5.64M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
            : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      }
    });
  }

  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(KEYS.theme) || "dark";
    } catch (_err) {
      saved = "dark";
    }
    applyTheme(saved);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    });
  }

  /* --------------------------------------------------------------------------
     LocalStorage Helpers (Custom Articles, Bookmarks, Newsletter)
     -------------------------------------------------------------------------- */
  function readCustomArticles() {
    try {
      const raw = localStorage.getItem(KEYS.adminArticles);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function writeCustomArticles(list) {
    try {
      localStorage.setItem(KEYS.adminArticles, JSON.stringify(list));
      return true;
    } catch (err) {
      showToast("Storage error: " + (err && err.message ? err.message : "Could not save"));
      return false;
    }
  }

  function readBookmarksCount() {
    try {
      const raw = localStorage.getItem(KEYS.bookmarks);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch (_err) {
      return 0;
    }
  }

  function readNewsletterCount() {
    try {
      const raw = localStorage.getItem(KEYS.newsletter);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.length;
      if (parsed && parsed.email) return 1;
      return 0;
    } catch (_err) {
      return 0;
    }
  }

  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function formatShortDate(isoString) {
    if (!isoString) return "No date";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "No date";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatRelativeStamp(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMin < 1) return "just now";
    if (diffMin < 60) return diffMin + "m ago";
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return diffHours + "h ago";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function getArticlePublishState(article) {
    if (!article) return "published";
    if (
      article.dbStatus === "draft" ||
      article.publishStatus === "draft" ||
      article.status === "draft"
    ) {
      return "draft";
    }
    if (article.publishedAt) {
      const ts = new Date(article.publishedAt).getTime();
      if (!Number.isNaN(ts) && ts > Date.now()) {
        return "scheduled";
      }
    }
    if (article.publishStatus === "scheduled") {
      return "scheduled";
    }
    return "published";
  }

  function readActivityLog() {
    try {
      const raw = localStorage.getItem(KEYS.activityLog);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function logActivity(action, detail) {
    try {
      const current = readActivityLog();
      current.unshift({
        id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 6),
        action: String(action || "update"),
        detail: String(detail || ""),
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(KEYS.activityLog, JSON.stringify(current.slice(0, MAX_ACTIVITY_ITEMS)));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function getCategoryLabel(slug) {
    return (DATA.CATEGORIES[slug] && DATA.CATEGORIES[slug].name) || String(slug || "").toUpperCase();
  }

  function getDB() {
    return global.ANINUEZ_DB || null;
  }

  function refreshSbSession() {
    const db = getDB();
    state.sbSession = db && typeof db.getSession === "function" ? db.getSession() : null;
    return state.sbSession;
  }

  function isSupabaseSignedIn() {
    return Boolean(refreshSbSession());
  }

  function getSessionEmail(session) {
    if (!session) return "";
    if (session.user && session.user.email) return String(session.user.email);
    return "Authenticated Admin";
  }

  function getAllArticlesAnnotated() {
    const dbList = Array.isArray(state.dbArticles) ? state.dbArticles : [];
    const dbIds = Object.create(null);
    dbList.forEach(function (a) {
      if (a && a.id) dbIds[a.id] = true;
    });

    const dbRows = dbList.map(function (a) {
      return Object.assign({}, a, { _origin: "supabase" });
    });

    const custom = readCustomArticles();
    const customIds = Object.create(null);
    const customRows = [];
    custom.forEach(function (a) {
      if (!a || !a.id) return;
      customIds[a.id] = true;
      if (!dbIds[a.id]) {
        customRows.push(Object.assign({}, a, { _origin: "custom" }));
      }
    });

    const builtinRows = DATA.ARTICLES.filter(function (a) {
      return !dbIds[a.id] && !customIds[a.id];
    }).map(function (a) {
      return Object.assign({}, a, { _origin: "builtin" });
    });

    return dbRows.concat(customRows).concat(builtinRows);
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 56);
  }

  function generateUniqueSlug(category, title, existingCustom) {
    const baseSlug = slugify(category) + "-" + (slugify(title) || "guide");
    const taken = Object.create(null);
    DATA.ARTICLES.forEach(function (a) {
      taken[a.id] = true;
    });
    (existingCustom || []).forEach(function (a) {
      if (a && a.id) taken[a.id] = true;
    });
    (state.dbArticles || []).forEach(function (a) {
      if (a && a.id) taken[a.id] = true;
    });
    if (!taken[baseSlug]) return baseSlug;
    let counter = 2;
    while (taken[baseSlug + "-" + counter]) {
      counter += 1;
    }
    return baseSlug + "-" + counter;
  }

  /* --------------------------------------------------------------------------
     Authentication Gate
     -------------------------------------------------------------------------- */
  function getStoredAdminHash() {
    try {
      return localStorage.getItem(KEYS.adminHash) || "";
    } catch (_err) {
      return "";
    }
  }

  function renderAuthState() {
    const hash = getStoredAdminHash();
    const authView = document.getElementById("admin-auth-view");
    const workspaceView = document.getElementById("admin-workspace-view");
    const setupForm = document.getElementById("admin-setup-form");
    const loginForm = document.getElementById("admin-login-form");
    const authHeading = document.getElementById("auth-heading");
    const authSubtitle = document.getElementById("auth-subtitle");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const togglePwBtn = document.getElementById("admin-toggle-pw-btn");

    if (state.authenticated && hash) {
      authView.hidden = true;
      workspaceView.hidden = false;
      logoutBtn.hidden = false;
      togglePwBtn.hidden = false;
      refreshWorkspace();
      return;
    }

    authView.hidden = false;
    workspaceView.hidden = true;
    logoutBtn.hidden = true;
    togglePwBtn.hidden = true;

    if (!hash) {
      authHeading.textContent = "First-Time Admin Setup";
      authSubtitle.textContent =
        "Set a local admin password. Only its SHA-256 hash is stored in localStorage on this browser.";
      setupForm.hidden = false;
      loginForm.hidden = true;
    } else {
      authHeading.textContent = "Admin Login";
      authSubtitle.textContent = "Enter your local admin password to manage ANINUEZ articles.";
      setupForm.hidden = true;
      loginForm.hidden = false;
    }
  }

  function initAuth() {
    const storedHash = getStoredAdminHash();
    try {
      const sessionHash = sessionStorage.getItem(KEYS.adminSession) || "";
      if (storedHash && sessionHash && sessionHash === storedHash) {
        state.authenticated = true;
      }
    } catch (_err) {
      state.authenticated = false;
    }

    const setupForm = document.getElementById("admin-setup-form");
    const loginForm = document.getElementById("admin-login-form");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const togglePwBtn = document.getElementById("admin-toggle-pw-btn");
    const closePwBtn = document.getElementById("close-change-pw-btn");
    const pwSection = document.getElementById("change-password-section");
    const changePwForm = document.getElementById("change-password-form");

    setupForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const pw = document.getElementById("setup-password").value;
      const confirmPw = document.getElementById("setup-password-confirm").value;
      const feedback = document.getElementById("setup-feedback");

      if (pw.length < 6) {
        setFeedback(feedback, "Password must be at least 6 characters.", true);
        return;
      }
      if (pw !== confirmPw) {
        setFeedback(feedback, "Passwords do not match.", true);
        return;
      }

      const hash = await sha256Hex(pw);
      try {
        localStorage.setItem(KEYS.adminHash, hash);
        sessionStorage.setItem(KEYS.adminSession, hash);
      } catch (_err) {
        setFeedback(feedback, "Unable to save password hash to localStorage.", true);
        return;
      }

      setupForm.reset();
      setFeedback(feedback, "", false);
      state.authenticated = true;
      logActivity("login", "Local admin password created & unlocked");
      showToast("Admin password set");
      renderAuthState();
    });

    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const pw = document.getElementById("login-password").value;
      const feedback = document.getElementById("login-feedback");
      const stored = getStoredAdminHash();
      const enteredHash = await sha256Hex(pw);

      if (!stored || enteredHash !== stored) {
        setFeedback(feedback, "Incorrect password.", true);
        return;
      }

      try {
        sessionStorage.setItem(KEYS.adminSession, stored);
      } catch (_err) {
        // Session fallback still allows in-memory state
      }
      loginForm.reset();
      setFeedback(feedback, "", false);
      state.authenticated = true;
      logActivity("login", "Unlocked Admin Desk");
      showToast("Unlocked Admin Desk");
      renderAuthState();
    });

    logoutBtn.addEventListener("click", function () {
      state.authenticated = false;
      try {
        sessionStorage.removeItem(KEYS.adminSession);
      } catch (_err) {
        // Ignore
      }
      pwSection.hidden = true;
      showToast("Logged out");
      renderAuthState();
    });

    togglePwBtn.addEventListener("click", function () {
      pwSection.hidden = !pwSection.hidden;
    });

    closePwBtn.addEventListener("click", function () {
      pwSection.hidden = true;
    });

    changePwForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const currentPw = document.getElementById("current-password").value;
      const newPw = document.getElementById("new-password").value;
      const confirmPw = document.getElementById("confirm-new-password").value;
      const feedback = document.getElementById("change-pw-feedback");

      const stored = getStoredAdminHash();
      const currentHash = await sha256Hex(currentPw);
      if (currentHash !== stored) {
        setFeedback(feedback, "Current password is incorrect.", true);
        return;
      }
      if (newPw.length < 6) {
        setFeedback(feedback, "New password must be at least 6 characters.", true);
        return;
      }
      if (newPw !== confirmPw) {
        setFeedback(feedback, "New passwords do not match.", true);
        return;
      }

      const nextHash = await sha256Hex(newPw);
      try {
        localStorage.setItem(KEYS.adminHash, nextHash);
        sessionStorage.setItem(KEYS.adminSession, nextHash);
      } catch (_err) {
        setFeedback(feedback, "Could not update password in localStorage.", true);
        return;
      }

      changePwForm.reset();
      setFeedback(feedback, "Password updated successfully.", false);
      showToast("Admin password updated");
    });

    renderAuthState();
  }

  function setSyncStatus(syncState, message) {
    state.syncStatusState = syncState || "idle";
    state.syncStatusText = message || "";
    const pill = document.getElementById("supabase-sync-pill");
    const statusLine = document.getElementById("supabase-sync-status");
    const signedIn = isSupabaseSignedIn();

    if (pill) {
      pill.className = "admin-sync-pill";
      if (!signedIn) {
        pill.textContent = "Local Mode";
      } else if (syncState === "syncing") {
        pill.textContent = "Syncing...";
        pill.classList.add("is-syncing");
      } else if (syncState === "error") {
        pill.textContent = "Sync Error";
        pill.classList.add("is-error");
      } else if (syncState === "success") {
        pill.textContent = "Synced";
        pill.classList.add("is-success");
      } else {
        pill.textContent = "Cloud Active";
        pill.classList.add("is-connected");
      }
    }

    if (statusLine && message) {
      statusLine.textContent = message;
    }
  }

  function renderSupabaseAuthUI() {
    const session = refreshSbSession();
    const signedIn = Boolean(session);
    const email = getSessionEmail(session);

    const headerBadge = document.getElementById("admin-header-badge");
    const noticeEl = document.getElementById("admin-storage-notice");

    if (headerBadge) {
      headerBadge.textContent = signedIn ? "Cloud + Local Admin" : "Local Admin";
    }
    if (noticeEl) {
      noticeEl.classList.toggle("is-cloud", signedIn);
      noticeEl.innerHTML = signedIn
        ? "<span><strong>Cloud Sync Active (Supabase):</strong> Signed in as <strong>" +
          escapeHtml(email) +
          "</strong>. Adding, editing, or deleting articles writes directly to Supabase (<code>status: published</code>).</span>"
        : "<span><strong>Device-Only Storage (Local Mode):</strong> Not signed in to Supabase. Changes save to <code>localStorage</code> on this device only. Sign in to Supabase to publish directly to the cloud database.</span>";
    }

    // Gate Supabase card
    const gateForm = document.getElementById("gate-sb-login-form");
    const gateSignedIn = document.getElementById("gate-sb-signedin");
    const gateUserEmail = document.getElementById("gate-sb-user-email");
    const gatePill = document.getElementById("gate-sb-pill");

    if (gateForm && gateSignedIn) {
      gateForm.hidden = signedIn;
      gateSignedIn.hidden = !signedIn;
    }
    if (gateUserEmail) {
      gateUserEmail.textContent = email;
    }
    if (gatePill) {
      gatePill.className = "admin-sync-pill" + (signedIn ? " is-connected" : "");
      gatePill.textContent = signedIn ? "Signed In" : "Local Mode";
    }

    // Workspace Supabase section
    const wsForm = document.getElementById("supabase-login-form");
    const wsBar = document.getElementById("supabase-signedin-bar");
    const wsEmail = document.getElementById("supabase-user-email");
    const wsNote = document.getElementById("supabase-ws-note");

    if (wsForm && wsBar) {
      wsForm.hidden = signedIn;
      wsBar.hidden = !signedIn;
    }
    if (wsEmail) {
      wsEmail.textContent = email;
    }
    if (wsNote) {
      wsNote.textContent = signedIn
        ? "Supabase writes enabled — new/edited/deleted articles sync to public.articles (status: published)."
        : "Not signed in — custom articles save to localStorage on this device only.";
    }

    if (!signedIn) {
      setSyncStatus("idle", "LocalStorage mode active.");
    } else if (!state.syncStatusText || state.syncStatusState === "idle") {
      setSyncStatus("idle", "Ready to publish to public.articles (status: published).");
    } else {
      setSyncStatus(state.syncStatusState, state.syncStatusText);
    }

    // Update article editor defaults when not currently editing an article
    const editingInput = document.getElementById("editing-article-id");
    if (editingInput && !editingInput.value.trim()) {
      const modePill = document.getElementById("editor-mode-pill");
      const submitBtn = document.getElementById("article-submit-btn");
      if (modePill) {
        modePill.textContent = signedIn
          ? "Publishes to Supabase (status: published)"
          : "Creates a custom local guide";
      }
      if (submitBtn) {
        submitBtn.textContent = signedIn ? "Publish to Supabase" : "Save Article";
      }
    }
  }

  async function loadSupabaseArticles() {
    const db = getDB();
    if (!db || typeof db.fetchPublishedArticles !== "function") {
      state.dbStatus = "error";
      state.dbStatusText = "Client Missing";
      state.dbError = "js/supabase.js not loaded";
      state.dbArticles = [];
      renderDashboard();
      renderArticleManager();
      return;
    }

    state.dbStatus = "checking";
    state.dbStatusText = "Checking...";
    state.dbError = "";
    renderDashboard();

    try {
      const signedIn = isSupabaseSignedIn();
      const rows =
        signedIn && typeof db.fetchAllArticles === "function"
          ? await db.fetchAllArticles()
          : await db.fetchPublishedArticles();
      state.dbStatus = "connected";
      state.dbStatusText = "Connected";
      state.dbError = "";
      state.dbArticles = Array.isArray(rows) ? rows : [];
    } catch (err) {
      const msg = err && err.message ? err.message : "Connection failed";
      const lower = msg.toLowerCase();
      state.dbStatus = "error";
      state.dbStatusText =
        lower.indexOf("could not find") !== -1 ||
        lower.indexOf("does not exist") !== -1 ||
        lower.indexOf("404") !== -1 ||
        lower.indexOf("pgrst205") !== -1
          ? "Table Missing"
          : "Offline / Error";
      state.dbError = msg;
      state.dbArticles = [];
    }

    renderDashboard();
    renderArticleManager();
  }

  function initSupabaseAuth() {
    refreshSbSession();
    renderSupabaseAuthUI();

    async function handleSignIn(emailInputId, passwordInputId, feedbackId, formEl) {
      const db = getDB();
      const feedback = document.getElementById(feedbackId);
      if (!db || typeof db.signIn !== "function") {
        setFeedback(feedback, "Supabase client is not available.", true);
        return;
      }

      const email = document.getElementById(emailInputId).value.trim();
      const password = document.getElementById(passwordInputId).value;
      const submitBtn = formEl.querySelector('button[type="submit"]');

      if (!email || !password) {
        setFeedback(feedback, "Please enter your Supabase email and password.", true);
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      setFeedback(feedback, "Signing in to Supabase...", false);

      try {
        await db.signIn(email, password);
        formEl.reset();
        setFeedback(feedback, "Signed in to Supabase.", false);
        setSyncStatus("success", "Signed in and ready to sync.");
        logActivity("login", "Supabase Cloud sign-in (" + email + ")");
        renderSupabaseAuthUI();
        showToast("Signed in to Supabase");
        await loadSupabaseArticles();
      } catch (err) {
        setFeedback(feedback, err && err.message ? err.message : "Supabase sign-in failed.", true);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    async function handleSignOut() {
      const db = getDB();
      if (db && typeof db.signOut === "function") {
        await db.signOut();
      }
      state.sbSession = null;
      if (state.editingOrigin === "supabase") {
        resetArticleForm();
      }
      setSyncStatus("idle", "Signed out — localStorage mode active.");
      renderSupabaseAuthUI();
      renderDashboard();
      renderArticleManager();
      showToast("Signed out of Supabase");
    }

    const gateForm = document.getElementById("gate-sb-login-form");
    if (gateForm) {
      gateForm.addEventListener("submit", function (event) {
        event.preventDefault();
        handleSignIn("gate-sb-email", "gate-sb-password", "gate-sb-feedback", gateForm);
      });
    }

    const wsForm = document.getElementById("supabase-login-form");
    if (wsForm) {
      wsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        handleSignIn("supabase-email", "supabase-password", "supabase-login-feedback", wsForm);
      });
    }

    const gateLogoutBtn = document.getElementById("gate-sb-logout-btn");
    if (gateLogoutBtn) {
      gateLogoutBtn.addEventListener("click", handleSignOut);
    }

    const wsLogoutBtn = document.getElementById("supabase-logout-btn");
    if (wsLogoutBtn) {
      wsLogoutBtn.addEventListener("click", handleSignOut);
    }

    const refreshBtn = document.getElementById("supabase-refresh-btn");
    async function runRefreshDb(triggerBtn) {
      if (triggerBtn) triggerBtn.disabled = true;
      setSyncStatus("syncing", "Refreshing articles from Supabase...");
      await loadSupabaseArticles();
      if (state.dbStatus === "connected") {
        setSyncStatus("success", "Loaded " + state.dbArticles.length + " article(s) from Supabase.");
        showToast("Refreshed from Supabase");
      } else {
        setSyncStatus("error", state.dbError || "Could not refresh from Supabase.");
      }
      if (triggerBtn) triggerBtn.disabled = false;
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        runRefreshDb(refreshBtn);
      });
    }

    const dashRefreshBtn = document.getElementById("dashboard-refresh-db-btn");
    if (dashRefreshBtn) {
      dashRefreshBtn.addEventListener("click", function () {
        runRefreshDb(dashRefreshBtn);
      });
    }

    const quickNewBtn = document.getElementById("quick-new-article-btn");
    if (quickNewBtn) {
      quickNewBtn.addEventListener("click", function () {
        resetArticleForm();
        const section = document.getElementById("editor-section");
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        const titleInput = document.getElementById("article-title");
        if (titleInput) titleInput.focus();
      });
    }

    const clearActivityBtn = document.getElementById("clear-activity-log-btn");
    if (clearActivityBtn) {
      clearActivityBtn.addEventListener("click", function () {
        try {
          localStorage.removeItem(KEYS.activityLog);
        } catch (_err) {
          // Ignore
        }
        renderActivityLog();
        showToast("Activity log cleared");
      });
    }
  }

  /* --------------------------------------------------------------------------
     Dashboard Rendering (Stats, Category Bars, Recent 5, Activity Log)
     -------------------------------------------------------------------------- */
  function renderRecentArticles(all) {
    const container = document.getElementById("dashboard-recent-articles");
    if (!container) return;
    const recent = all
      .slice()
      .sort(function (a, b) {
        return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime();
      })
      .slice(0, 5);

    if (recent.length === 0) {
      container.innerHTML = '<p class="mono-time">No articles found.</p>';
      return;
    }

    container.innerHTML = recent
      .map(function (article) {
        const pubState = getArticlePublishState(article);
        return (
          '<button type="button" class="admin-recent-item" data-recent-edit-id="' +
          escapeHtml(article.id) +
          '" data-recent-edit-origin="' +
          escapeHtml(article._origin) +
          '">' +
          '  <span class="admin-recent-main">' +
          '    <span class="admin-recent-title">' +
          escapeHtml(article.title) +
          "</span>" +
          '    <span class="mono-time">' +
          escapeHtml(getCategoryLabel(article.category)) +
          " • " +
          escapeHtml(formatShortDate(article.publishedAt)) +
          " • " +
          escapeHtml(article._origin) +
          "</span>" +
          "  </span>" +
          '  <span class="admin-badge is-' +
          escapeHtml(pubState) +
          '">' +
          escapeHtml(pubState) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    container.querySelectorAll("[data-recent-edit-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openArticleInEditor(
          btn.getAttribute("data-recent-edit-id"),
          btn.getAttribute("data-recent-edit-origin")
        );
      });
    });
  }

  function renderActivityLog() {
    const container = document.getElementById("dashboard-activity-log");
    if (!container) return;
    const entries = readActivityLog();
    if (entries.length === 0) {
      container.innerHTML = '<p class="mono-time">No recent activity yet.</p>';
      return;
    }
    container.innerHTML = entries
      .map(function (entry) {
        const action = String(entry.action || "update");
        const badgeClass =
          action === "publish"
            ? "is-published"
            : action === "delete"
              ? "is-draft"
              : action === "duplicate"
                ? "is-featured"
                : "is-scheduled";
        return (
          '<div class="admin-activity-item">' +
          '  <div style="display:flex; align-items:center; gap:8px; min-width:0;">' +
          '    <span class="admin-badge ' +
          badgeClass +
          '">' +
          escapeHtml(action) +
          "</span>" +
          '    <span class="admin-activity-detail">' +
          escapeHtml(entry.detail) +
          "</span>" +
          "  </div>" +
          '  <span class="mono-time" style="white-space:nowrap;">' +
          escapeHtml(formatRelativeStamp(entry.timestamp)) +
          "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderDashboard() {
    const all = getAllArticlesAnnotated();
    const customCount = all.filter(function (a) {
      return a._origin === "custom";
    }).length;

    let publishedCount = 0;
    let draftCount = 0;
    let scheduledCount = 0;
    let featuredCount = 0;

    all.forEach(function (article) {
      const pubState = getArticlePublishState(article);
      if (pubState === "draft") draftCount += 1;
      else if (pubState === "scheduled") scheduledCount += 1;
      else publishedCount += 1;
      if (article.featured) featuredCount += 1;
    });

    document.getElementById("stat-total-articles").textContent = String(all.length);
    document.getElementById("stat-custom-articles").textContent = String(customCount);
    document.getElementById("stat-bookmarks").textContent = String(readBookmarksCount());
    document.getElementById("stat-newsletter").textContent = String(readNewsletterCount());

    const pubEl = document.getElementById("stat-published-articles");
    const draftEl = document.getElementById("stat-draft-articles");
    const schedEl = document.getElementById("stat-scheduled-articles");
    const featEl = document.getElementById("stat-featured-articles");
    if (pubEl) pubEl.textContent = String(publishedCount);
    if (draftEl) draftEl.textContent = String(draftCount);
    if (schedEl) schedEl.textContent = String(scheduledCount);
    if (featEl) featEl.textContent = String(featuredCount);

    const sbCountEl = document.getElementById("stat-sb-articles");
    const sbStatusEl = document.getElementById("stat-sb-status");
    const sbSubEl = document.getElementById("stat-sb-sub");
    const snapshotLabel = document.getElementById("dashboard-snapshot-label");
    const signedIn = isSupabaseSignedIn();

    if (sbCountEl) {
      sbCountEl.textContent =
        state.dbStatus === "connected" ? String(state.dbArticles.length) : "—";
    }
    if (sbStatusEl) {
      sbStatusEl.textContent = state.dbStatusText || "Checking...";
      sbStatusEl.style.color =
        state.dbStatus === "connected"
          ? "var(--success)"
          : state.dbStatus === "error"
            ? "#FF6B72"
            : "";
    }
    if (sbSubEl) {
      if (state.dbStatus === "connected") {
        sbSubEl.textContent = signedIn ? "Authenticated (Read + Write)" : "Public Read-Only";
      } else if (state.dbStatus === "error") {
        sbSubEl.textContent = state.dbError || "Unavailable";
      } else {
        sbSubEl.textContent = "Connecting to Supabase...";
      }
    }
    if (snapshotLabel) {
      snapshotLabel.textContent =
        state.dbStatus === "connected"
          ? "Live Supabase + Local Snapshot"
          : "Local Browser Snapshot";
    }

    const counts = Object.create(null);
    DATA.CATEGORY_ORDER.forEach(function (slug) {
      counts[slug] = 0;
    });
    all.forEach(function (article) {
      const cat = article.category || "anime";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const maxCount = Math.max(
      1,
      DATA.CATEGORY_ORDER.reduce(function (max, slug) {
        return Math.max(max, counts[slug] || 0);
      }, 0)
    );

    const catContainer = document.getElementById("admin-cat-counts");
    catContainer.innerHTML = DATA.CATEGORY_ORDER.map(function (slug) {
      const catInfo = DATA.CATEGORIES[slug] || {};
      const pct = Math.round(((counts[slug] || 0) / maxCount) * 100);
      const barColor = catInfo.accent || "var(--accent)";
      return (
        '<div class="admin-cat-pill">' +
        '  <div class="admin-cat-pill-top">' +
        '    <span class="cat-badge" data-cat="' + escapeHtml(slug) + '">' + escapeHtml(getCategoryLabel(slug)) + "</span>" +
        '    <span class="mono-time">' + counts[slug] + "</span>" +
        "  </div>" +
        '  <div class="admin-cat-bar-track" aria-hidden="true">' +
        '    <div class="admin-cat-bar-fill" style="width:' + pct + "%; background:" + escapeHtml(barColor) + ';"></div>' +
        "  </div>" +
        "</div>"
      );
    }).join("");

    renderRecentArticles(all);
    renderActivityLog();
  }

  /* --------------------------------------------------------------------------
     Live Preview, Counters, Read Time, SEO Preview & Autosave
     -------------------------------------------------------------------------- */
  function updateEditorLiveViews() {
    const title = (document.getElementById("article-title").value || "").trim();
    const category = document.getElementById("article-category").value || "anime";
    const publishStatus = document.getElementById("article-publish-status").value || "published";
    const seriesStatus = document.getElementById("article-status").value || "ongoing";
    const visualLabel =
      (document.getElementById("article-visual-label").value || "").trim() || "EDITORIAL GUIDE";
    const author =
      (document.getElementById("article-author").value || "").trim() ||
      "ANINUEZ " + getCategoryLabel(category) + " Desk";
    const tagsRaw = document.getElementById("article-tags").value || "";
    const dateValue = document.getElementById("article-date").value || getTodayDateString();
    const excerpt = (document.getElementById("article-excerpt").value || "").trim();
    const bodyRaw = document.getElementById("article-body").value || "";
    const featured = Boolean(document.getElementById("article-featured").checked);
    const urlInputVal = (document.getElementById("article-image-url").value || "").trim();
    const imageSrc = state.uploadedDataUrl || urlInputVal;
    const editingId = (document.getElementById("editing-article-id").value || "").trim();

    // Character & Word Counters
    const titleCounter = document.getElementById("title-char-counter");
    if (titleCounter) {
      const tLen = title.length;
      titleCounter.textContent =
        tLen + " / 60 chars" + (tLen > 60 ? " (long)" : tLen >= 30 ? " (optimal)" : "");
      titleCounter.className =
        "admin-counter" + (tLen > 60 ? " is-warn" : tLen >= 30 ? " is-good" : "");
    }

    const excerptCounter = document.getElementById("excerpt-char-counter");
    if (excerptCounter) {
      const eLen = excerpt.length;
      excerptCounter.textContent =
        eLen + " / 160 chars" + (eLen > 160 ? " (long)" : eLen >= 80 ? " (optimal)" : "");
      excerptCounter.className =
        "admin-counter" + (eLen > 160 ? " is-warn" : eLen >= 80 ? " is-good" : "");
    }

    const bodyCounter = document.getElementById("body-word-counter");
    if (bodyCounter) {
      const words = bodyRaw.trim() ? bodyRaw.trim().split(/\s+/).length : 0;
      const readMin = Math.max(1, Math.ceil(words / 200));
      const paras = bodyRaw
        .split(/\n+/)
        .map(function (p) {
          return p.trim();
        })
        .filter(Boolean).length;
      bodyCounter.textContent =
        words +
        (words === 1 ? " word" : " words") +
        " • " +
        readMin +
        " min read • " +
        paras +
        (paras === 1 ? " paragraph" : " paragraphs");
    }

    // Preview status pill
    const effectivePubState =
      publishStatus === "draft"
        ? "draft"
        : publishStatus === "scheduled" || dateValue > getTodayDateString()
          ? "scheduled"
          : "published";
    const pillEl = document.getElementById("preview-status-pill");
    if (pillEl) {
      pillEl.className = "admin-badge is-" + effectivePubState;
      pillEl.textContent =
        effectivePubState === "draft"
          ? "Draft"
          : effectivePubState === "scheduled"
            ? "Scheduled"
            : "Published";
    }

    // Live Card Preview
    const previewCard = document.getElementById("live-preview-card");
    if (previewCard) {
      const catInfo = DATA.CATEGORIES[category] || {};
      const catName = getCategoryLabel(category);
      const gradient =
        catInfo.gradient || "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)";
      const imgHtml = imageSrc
        ? '<img class="visual-cover-img" src="' +
          escapeHtml(imageSrc) +
          '" alt="' +
          escapeHtml(title || "Preview") +
          '" onerror="this.style.display=\'none\'">'
        : "";
      const tags = tagsRaw
        .split(",")
        .map(function (t) {
          return t.trim();
        })
        .filter(Boolean)
        .slice(0, 5);
      const tagsHtml = tags.length
        ? '<div class="admin-preview-tags">' +
          tags
            .map(function (t) {
              return '<span class="admin-preview-tag">' + escapeHtml(t) + "</span>";
            })
            .join("") +
          "</div>"
        : "";
      const displayDate = formatShortDate(dateValue + "T12:00:00");

      previewCard.innerHTML =
        '<article class="article-card">' +
        '  <div class="card-visual" style="background:' +
        escapeHtml(gradient) +
        ';">' +
        imgHtml +
        '    <div class="visual-scrim" aria-hidden="true"></div>' +
        '    <div class="visual-grid-overlay" aria-hidden="true"></div>' +
        '    <div class="visual-top-meta">' +
        '      <span class="cat-badge" data-cat="' +
        escapeHtml(category) +
        '">' +
        escapeHtml(catName) +
        "</span>" +
        '      <span class="visual-code">' +
        escapeHtml(visualLabel) +
        "</span>" +
        "    </div>" +
        '    <div class="card-visual-bottom">' +
        '      <span class="status-pill">' +
        escapeHtml(seriesStatus) +
        "</span>" +
        '      <span class="mono-time visual-time-label">' +
        escapeHtml(displayDate) +
        "</span>" +
        "    </div>" +
        "  </div>" +
        '  <div class="card-body">' +
        (featured
          ? '<div style="margin-bottom:6px;"><span class="admin-badge is-featured">★ Featured</span></div>'
          : "") +
        '    <h3 class="card-title">' +
        escapeHtml(title || "Your article title appears here...") +
        "</h3>" +
        '    <p class="card-excerpt">' +
        escapeHtml(excerpt || "Write a concise summary to preview how it appears on article cards.") +
        "</p>" +
        tagsHtml +
        '    <div class="card-footer" style="margin-top:10px;">' +
        "      <span>By <strong>" +
        escapeHtml(author) +
        "</strong></span>" +
        '      <span class="mono-time">' +
        escapeHtml(displayDate) +
        "</span>" +
        "    </div>" +
        "  </div>" +
        "</article>";
    }

    // SEO Search Snippet Preview
    const seoBox = document.getElementById("seo-preview-box");
    const seoHealth = document.getElementById("seo-health-pill");
    if (seoBox) {
      const slug =
        editingId ||
        slugify(category) + "-" + (slugify(title) || "your-article-slug");
      const siteBase = String(DATA.SITE_URL || "https://aninuez.vercel.app/").replace(/\/$/, "");
      const seoTitle = (title || "Untitled Guide") + " | ANINUEZ";
      const seoDesc =
        excerpt ||
        "Add an excerpt (120–160 characters recommended) to preview your Google search snippet.";
      const titleOk = title.length >= 20 && title.length <= 60;
      const descOk = excerpt.length >= 50 && excerpt.length <= 160;

      if (seoHealth) {
        seoHealth.textContent = titleOk && descOk ? "SEO Good" : "Check Lengths";
        seoHealth.style.color = titleOk && descOk ? "var(--success)" : "var(--warning)";
      }

      seoBox.innerHTML =
        '<div class="admin-seo-url">' +
        escapeHtml(siteBase + "/article.html?id=" + slug) +
        "</div>" +
        '<div class="admin-seo-title">' +
        escapeHtml(seoTitle) +
        "</div>" +
        '<div class="admin-seo-desc">' +
        escapeHtml(seoDesc) +
        "</div>" +
        '<div class="admin-seo-hints">' +
        '  <span style="color:' +
        (title.length > 60 ? "var(--warning)" : title.length >= 20 ? "var(--success)" : "var(--text-muted)") +
        ';">Title: ' +
        title.length +
        "/60 (aim 30–60)</span>" +
        '  <span style="color:' +
        (excerpt.length > 160 ? "var(--warning)" : excerpt.length >= 50 ? "var(--success)" : "var(--text-muted)") +
        ';">Desc: ' +
        excerpt.length +
        "/160 (aim 80–160)</span>" +
        "</div>";
    }

    // Sync media library selected state
    document.querySelectorAll(".admin-media-item").forEach(function (item) {
      item.classList.toggle("is-selected", item.getAttribute("data-media-src") === urlInputVal && !state.uploadedDataUrl);
    });
  }

  function clearFormDraft() {
    if (state.autosaveTimer) {
      clearTimeout(state.autosaveTimer);
      state.autosaveTimer = null;
    }
    try {
      localStorage.removeItem(KEYS.formDraft);
    } catch (_err) {
      // Ignore
    }
    const notice = document.getElementById("draft-restore-notice");
    if (notice) notice.hidden = true;
    const status = document.getElementById("autosave-status");
    if (status) status.textContent = "Autosave ready • Ctrl/Cmd+S to save";
  }

  function saveFormDraftNow() {
    const title = document.getElementById("article-title").value;
    const excerpt = document.getElementById("article-excerpt").value;
    const body = document.getElementById("article-body").value;
    const tags = document.getElementById("article-tags").value;
    const imageUrl = document.getElementById("article-image-url").value;

    // Only persist if user actually typed meaningful content
    if (!title.trim() && !excerpt.trim() && !body.trim() && !tags.trim() && !imageUrl.trim() && !state.uploadedDataUrl) {
      return;
    }

    const payload = {
      editingId: document.getElementById("editing-article-id").value || "",
      editingOrigin: state.editingOrigin || "",
      title: title,
      category: document.getElementById("article-category").value,
      publishStatus: document.getElementById("article-publish-status").value,
      status: document.getElementById("article-status").value,
      visualLabel: document.getElementById("article-visual-label").value,
      author: document.getElementById("article-author").value,
      tags: tags,
      date: document.getElementById("article-date").value,
      featured: Boolean(document.getElementById("article-featured").checked),
      popularity: document.getElementById("article-popularity").value,
      excerpt: excerpt,
      body: body,
      imageUrl: imageUrl,
      uploadedDataUrl: state.uploadedDataUrl.length < 250000 ? state.uploadedDataUrl : "",
      savedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(KEYS.formDraft, JSON.stringify(payload));
      const status = document.getElementById("autosave-status");
      if (status) {
        status.textContent = "Draft autosaved at " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      }
    } catch (_err) {
      try {
        payload.uploadedDataUrl = "";
        localStorage.setItem(KEYS.formDraft, JSON.stringify(payload));
      } catch (_err2) {
        // Ignore storage quota errors
      }
    }
  }

  function scheduleDraftAutosave() {
    if (state.autosaveTimer) {
      clearTimeout(state.autosaveTimer);
    }
    state.autosaveTimer = setTimeout(function () {
      saveFormDraftNow();
    }, AUTOSAVE_DELAY_MS);
  }

  function restoreFormDraftIfAny() {
    if (state.draftRestoredOnce) return;
    state.draftRestoredOnce = true;
    if (state.editingId) return;

    let draft = null;
    try {
      const raw = localStorage.getItem(KEYS.formDraft);
      if (!raw) return;
      draft = JSON.parse(raw);
    } catch (_err) {
      return;
    }

    if (!draft || typeof draft !== "object") return;
    if (!draft.title && !draft.excerpt && !draft.body) return;

    document.getElementById("editing-article-id").value = draft.editingId || "";
    state.editingId = draft.editingId || "";
    state.editingOrigin = draft.editingOrigin || "";
    document.getElementById("article-title").value = draft.title || "";
    if (draft.category && DATA.CATEGORIES[draft.category]) {
      document.getElementById("article-category").value = draft.category;
    }
    document.getElementById("article-publish-status").value =
      draft.publishStatus === "draft" || draft.publishStatus === "scheduled"
        ? draft.publishStatus
        : "published";
    document.getElementById("article-status").value =
      draft.status === "completed" ? "completed" : "ongoing";
    document.getElementById("article-visual-label").value = draft.visualLabel || "EDITORIAL GUIDE";
    document.getElementById("article-author").value = draft.author || "";
    document.getElementById("article-tags").value = draft.tags || "";
    document.getElementById("article-date").value = draft.date || getTodayDateString();
    document.getElementById("article-featured").checked = Boolean(draft.featured);
    document.getElementById("article-popularity").value =
      draft.popularity !== undefined && draft.popularity !== "" ? draft.popularity : "850";
    document.getElementById("article-excerpt").value = draft.excerpt || "";
    document.getElementById("article-body").value = draft.body || "";

    if (draft.uploadedDataUrl) {
      state.uploadedDataUrl = draft.uploadedDataUrl;
      document.getElementById("article-image-url").value = "";
      updateImagePreview(draft.uploadedDataUrl);
    } else {
      state.uploadedDataUrl = "";
      document.getElementById("article-image-url").value = draft.imageUrl || "";
      updateImagePreview(draft.imageUrl || "");
    }

    if (state.editingId) {
      document.getElementById("editor-heading").textContent = "Resume Editing Article";
      document.getElementById("editor-mode-pill").textContent = "Editing ID: " + state.editingId;
      document.getElementById("article-submit-btn").textContent = "Update Article";
      document.getElementById("article-cancel-edit-btn").hidden = false;
    }

    const notice = document.getElementById("draft-restore-notice");
    const noticeText = document.getElementById("draft-restore-text");
    if (notice && noticeText) {
      const when = draft.savedAt ? formatRelativeStamp(draft.savedAt) : "earlier";
      noticeText.textContent = "Restored unsaved editor draft (" + when + ").";
      notice.hidden = false;
    }

    updateEditorLiveViews();
  }

  /* --------------------------------------------------------------------------
     Article Form (Create / Edit / Duplicate Articles)
     -------------------------------------------------------------------------- */
  function updateImagePreview(src) {
    const box = document.getElementById("image-preview-box");
    const clearBtn = document.getElementById("clear-image-btn");
    const clean = String(src || "").trim();

    if (!clean) {
      box.innerHTML = '<span class="mono-time">No image selected (gradient fallback will be used)</span>';
      clearBtn.hidden = true;
      return;
    }

    clearBtn.hidden = false;
    box.innerHTML =
      '<img src="' +
      escapeHtml(clean) +
      '" alt="Cover preview" onerror="this.parentNode.innerHTML=\'<span class=&quot;admin-warning&quot;>Preview failed to load</span>\'">';
  }

  function resetArticleForm(options) {
    const opts = options || {};
    const form = document.getElementById("admin-article-form");
    const signedIn = isSupabaseSignedIn();
    form.reset();
    document.getElementById("editing-article-id").value = "";
    document.getElementById("article-visual-label").value = "EDITORIAL GUIDE";
    document.getElementById("article-publish-status").value = "published";
    document.getElementById("article-date").value = getTodayDateString();
    document.getElementById("article-featured").checked = false;
    document.getElementById("article-popularity").value = "850";
    document.getElementById("editor-heading").textContent = "Add New Article";
    document.getElementById("editor-mode-pill").textContent = signedIn
      ? "Publishes to Supabase (status: published)"
      : "Creates a custom local guide";
    document.getElementById("article-submit-btn").textContent = signedIn
      ? "Publish to Supabase"
      : "Save Article";
    document.getElementById("article-cancel-edit-btn").hidden = true;
    document.getElementById("image-size-warning").hidden = true;
    document.getElementById("image-size-warning").textContent = "";
    state.editingId = "";
    state.editingOrigin = "";
    state.uploadedDataUrl = "";
    if (!opts.keepDraft) {
      clearFormDraft();
    }
    updateImagePreview("");
    updateEditorLiveViews();
  }

  function fillFormFromArticle(article) {
    document.getElementById("article-title").value = article.title || "";
    document.getElementById("article-category").value = DATA.CATEGORIES[article.category]
      ? article.category
      : "anime";
    document.getElementById("article-publish-status").value = getArticlePublishState(article);
    document.getElementById("article-status").value =
      article.status === "completed" ? "completed" : "ongoing";
    document.getElementById("article-visual-label").value =
      article.visualLabel || "EDITORIAL GUIDE";
    document.getElementById("article-author").value = article.author || "";
    document.getElementById("article-featured").checked = Boolean(article.featured);
    document.getElementById("article-popularity").value = String(
      typeof article.popularity === "number" && Number.isFinite(article.popularity)
        ? article.popularity
        : 850
    );
    document.getElementById("article-excerpt").value = article.excerpt || "";
    document.getElementById("article-body").value = Array.isArray(article.body)
      ? article.body.join("\n\n")
      : String(article.body || "");
    document.getElementById("article-tags").value = Array.isArray(article.tags)
      ? article.tags.join(", ")
      : "";
    document.getElementById("article-date").value = article.publishedAt
      ? String(article.publishedAt).slice(0, 10)
      : getTodayDateString();

    document.getElementById("article-image-file").value = "";
    document.getElementById("image-size-warning").hidden = true;

    if (article.image && article.image.indexOf("data:") === 0) {
      state.uploadedDataUrl = article.image;
      document.getElementById("article-image-url").value = "";
      updateImagePreview(article.image);
    } else {
      state.uploadedDataUrl = "";
      document.getElementById("article-image-url").value = article.image || "";
      updateImagePreview(article.image || "");
    }
  }

  function populateEditForm(article, origin) {
    const isSupabase = origin === "supabase";
    state.editingId = article.id;
    state.editingOrigin = origin || "custom";

    document.getElementById("editing-article-id").value = article.id;
    fillFormFromArticle(article);

    document.getElementById("editor-heading").textContent = isSupabase
      ? "Edit Supabase Article"
      : origin === "builtin"
        ? "Update Built-in Article"
        : "Edit Custom Article";
    document.getElementById("editor-mode-pill").textContent =
      (isSupabase ? "Editing Supabase ID: " : "Editing ID: ") + article.id;
    document.getElementById("article-submit-btn").textContent =
      isSupabase || origin === "builtin" ? "Update Article" : "Save Changes";
    document.getElementById("article-cancel-edit-btn").hidden = false;
    setFeedback(document.getElementById("article-form-feedback"), "", false);
    updateEditorLiveViews();
    document.getElementById("editor-section").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function duplicateArticleIntoForm(article) {
    state.editingId = "";
    state.editingOrigin = "";
    document.getElementById("editing-article-id").value = "";
    fillFormFromArticle(article);
    document.getElementById("article-title").value = (article.title || "Untitled") + " (Copy)";
    document.getElementById("article-publish-status").value = "draft";
    document.getElementById("article-date").value = getTodayDateString();

    const signedIn = isSupabaseSignedIn();
    document.getElementById("editor-heading").textContent = "Add New Article (Duplicate)";
    document.getElementById("editor-mode-pill").textContent = "Creating new copy from " + article.id;
    document.getElementById("article-submit-btn").textContent = signedIn
      ? "Publish to Supabase"
      : "Save Article";
    document.getElementById("article-cancel-edit-btn").hidden = false;
    setFeedback(document.getElementById("article-form-feedback"), "Duplicated into editor as a new Draft. Edit and save when ready.", false);
    logActivity("duplicate", 'Duplicated "' + article.title + '" into editor');
    renderActivityLog();
    updateEditorLiveViews();
    scheduleDraftAutosave();
    showToast("Article duplicated into editor");
    document.getElementById("editor-section").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function findArticleByOrigin(id, origin) {
    if (origin === "supabase") {
      return state.dbArticles.find(function (a) {
        return a.id === id;
      }) || null;
    }
    if (origin === "builtin") {
      return DATA.ARTICLES.find(function (a) {
        return a.id === id;
      }) || null;
    }
    return readCustomArticles().find(function (a) {
      return a.id === id;
    }) || null;
  }

  function openArticleInEditor(id, origin) {
    const target = findArticleByOrigin(id, origin);
    if (target) populateEditForm(target, origin);
  }

  function initArticleForm() {
    const form = document.getElementById("admin-article-form");
    const urlInput = document.getElementById("article-image-url");
    const fileInput = document.getElementById("article-image-file");
    const clearImgBtn = document.getElementById("clear-image-btn");
    const cancelEditBtn = document.getElementById("article-cancel-edit-btn");
    const discardDraftBtn = document.getElementById("discard-draft-btn");
    const warningEl = document.getElementById("image-size-warning");
    const feedback = document.getElementById("article-form-feedback");
    const dateInput = document.getElementById("article-date");

    if (dateInput && !dateInput.value) {
      dateInput.value = getTodayDateString();
    }

    urlInput.addEventListener("input", function () {
      state.uploadedDataUrl = "";
      fileInput.value = "";
      warningEl.hidden = true;
      updateImagePreview(urlInput.value);
      updateEditorLiveViews();
      scheduleDraftAutosave();
    });

    fileInput.addEventListener("change", function () {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      if (file.size > MAX_IMAGE_WARN_BYTES) {
        const kb = Math.round(file.size / 1024);
        warningEl.textContent =
          "Warning: Image is " +
          kb +
          " KB (over 500 KB). Large data URLs may exceed browser localStorage limits; consider compressing or using an image URL.";
        warningEl.hidden = false;
      } else {
        warningEl.hidden = true;
        warningEl.textContent = "";
      }

      const reader = new FileReader();
      reader.onload = function () {
        state.uploadedDataUrl = String(reader.result || "");
        urlInput.value = "";
        updateImagePreview(state.uploadedDataUrl);
        updateEditorLiveViews();
        scheduleDraftAutosave();
      };
      reader.readAsDataURL(file);
    });

    clearImgBtn.addEventListener("click", function () {
      state.uploadedDataUrl = "";
      urlInput.value = "";
      fileInput.value = "";
      warningEl.hidden = true;
      updateImagePreview("");
      updateEditorLiveViews();
      scheduleDraftAutosave();
    });

    cancelEditBtn.addEventListener("click", function () {
      resetArticleForm();
      setFeedback(feedback, "", false);
    });

    if (discardDraftBtn) {
      discardDraftBtn.addEventListener("click", function () {
        resetArticleForm();
        setFeedback(feedback, "", false);
        showToast("Unsaved draft discarded");
      });
    }

    // Live updates & autosave on all form fields
    [
      "article-title",
      "article-category",
      "article-publish-status",
      "article-date",
      "article-status",
      "article-visual-label",
      "article-author",
      "article-tags",
      "article-featured",
      "article-popularity",
      "article-excerpt",
      "article-body"
    ].forEach(function (elId) {
      const el = document.getElementById(elId);
      if (!el) return;
      const evtName = el.tagName === "SELECT" || el.type === "checkbox" || el.type === "date" ? "change" : "input";
      el.addEventListener(evtName, function () {
        updateEditorLiveViews();
        scheduleDraftAutosave();
      });
      if (evtName !== "change") {
        el.addEventListener("change", function () {
          updateEditorLiveViews();
          scheduleDraftAutosave();
        });
      }
    });

    updateEditorLiveViews();

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const title = document.getElementById("article-title").value.trim();
      const category = document.getElementById("article-category").value;
      const publishStatus = document.getElementById("article-publish-status").value || "published";
      const status = document.getElementById("article-status").value === "completed" ? "completed" : "ongoing";
      const visualLabel =
        document.getElementById("article-visual-label").value.trim() || "EDITORIAL GUIDE";
      const author =
        document.getElementById("article-author").value.trim() ||
        "ANINUEZ " + getCategoryLabel(category) + " Desk";
      const featured = Boolean(document.getElementById("article-featured").checked);
      const popularityRaw = Number(document.getElementById("article-popularity").value);
      const popularity = Number.isFinite(popularityRaw) && popularityRaw >= 0 ? Math.round(popularityRaw) : 850;
      const excerpt = document.getElementById("article-excerpt").value.trim();
      const bodyRaw = document.getElementById("article-body").value;
      const tagsRaw = document.getElementById("article-tags").value;
      const editingId = document.getElementById("editing-article-id").value.trim();
      const dateValue = document.getElementById("article-date").value;
      const todayStr = getTodayDateString();

      if (title.length < 3) {
        setFeedback(feedback, "Please enter a title (at least 3 characters).", true);
        return;
      }
      if (!DATA.CATEGORIES[category]) {
        setFeedback(feedback, "Please select a valid category.", true);
        return;
      }
      if (publishStatus === "scheduled" && (!dateValue || dateValue <= todayStr)) {
        setFeedback(feedback, "Scheduled status requires a future Article Date (after today).", true);
        return;
      }
      if (excerpt.length < 10) {
        setFeedback(feedback, "Please enter an excerpt (at least 10 characters).", true);
        return;
      }

      const body = bodyRaw
        .split(/\n+/)
        .map(function (p) {
          return p.trim();
        })
        .filter(Boolean);
      if (body.length === 0) {
        setFeedback(feedback, "Please enter at least one body paragraph.", true);
        return;
      }

      let publishedAt;
      if (!dateValue || dateValue === todayStr) {
        publishedAt = new Date().toISOString();
      } else if (dateValue > todayStr) {
        publishedAt = new Date(dateValue + "T00:00:00").toISOString();
      } else {
        publishedAt = new Date(dateValue + "T12:00:00").toISOString();
      }

      const dbStatus = publishStatus === "draft" ? "draft" : "published";
      const effectivePubLabel =
        dbStatus === "draft"
          ? "draft"
          : new Date(publishedAt).getTime() > Date.now()
            ? "scheduled"
            : "published";

      const tags = tagsRaw
        .split(",")
        .map(function (t) {
          return t.trim();
        })
        .filter(Boolean);

      const image = state.uploadedDataUrl || urlInput.value.trim();
      const catInfo = DATA.CATEGORIES[category] || {};
      const customList = readCustomArticles();
      const db = getDB();
      const signedIn = isSupabaseSignedIn();
      const submitBtn = document.getElementById("article-submit-btn");

      if (signedIn && db && (!editingId || state.editingOrigin === "supabase" || state.editingOrigin === "builtin")) {
        if (submitBtn) submitBtn.disabled = true;
        setSyncStatus("syncing", editingId ? "Updating article in Supabase..." : "Saving article to Supabase...");
        setFeedback(feedback, "Syncing with Supabase...", false);

        try {
          if (editingId && state.editingOrigin === "builtin") {
            const inserted = await db.insertArticle({
              id: editingId, title: title, category: category, excerpt: excerpt,
              body: body, author: author, publishedAt: publishedAt, tags: tags,
              featured: featured, popularity: popularity, dbStatus: dbStatus,
              gradient: catInfo.gradient || "", visualLabel: visualLabel, image: image
            });
            if (inserted) state.dbArticles.unshift(inserted);
            logActivity("update", 'Updated built-in "' + title + '" in Supabase (' + effectivePubLabel + ")");
            resetArticleForm();
            setSyncStatus("success", "Updated built-in article \"" + editingId + "\" in Supabase (" + effectivePubLabel + ").");
            setFeedback(feedback, "Article updated for all visitors (" + effectivePubLabel + ").", false);
            showToast("Article updated");
          } else if (editingId) {
            const existingDb = state.dbArticles.find(function (a) {
              return a.id === editingId;
            });
            const updated = await db.updateArticle(editingId, {
              title: title,
              category: category,
              excerpt: excerpt,
              body: body,
              author: author,
              tags: tags,
              publishedAt: publishedAt,
              dbStatus: dbStatus,
              featured: featured,
              popularity: popularity,
              visualLabel: visualLabel,
              gradient: catInfo.gradient || (existingDb && existingDb.gradient) || "",
              image: image
            });
            if (updated) {
              state.dbArticles = state.dbArticles.map(function (a) {
                return a.id === editingId ? updated : a;
              });
            }
            logActivity("update", 'Updated "' + title + '" in Supabase (' + effectivePubLabel + ")");
            resetArticleForm();
            setSyncStatus("success", 'Updated "' + editingId + '" in Supabase (' + effectivePubLabel + ").");
            setFeedback(feedback, "Updated article in Supabase (" + effectivePubLabel + ").", false);
            showToast("Updated in Supabase");
          } else {
            const id = generateUniqueSlug(category, title, customList);
            const inserted = await db.insertArticle({
              id: id,
              title: title,
              category: category,
              excerpt: excerpt,
              body: body,
              author: author,
              publishedAt: publishedAt,
              tags: tags,
              featured: featured,
              popularity: popularity,
              dbStatus: dbStatus,
              gradient: catInfo.gradient || "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)",
              visualLabel: visualLabel,
              image: image
            });
            if (inserted) {
              state.dbArticles.unshift(inserted);
            }
            logActivity(
              dbStatus === "draft" ? "update" : "publish",
              (dbStatus === "draft" ? "Saved draft" : effectivePubLabel === "scheduled" ? "Scheduled" : "Published") +
                ' "' + title + '" in Supabase'
            );
            resetArticleForm();
            setSyncStatus("success", 'Saved "' + id + '" to Supabase (' + effectivePubLabel + ").");
            setFeedback(feedback, "Saved article (" + id + ") to Supabase (" + effectivePubLabel + ").", false);
            showToast(dbStatus === "draft" ? "Draft saved to Supabase" : "Published to Supabase");
          }
          state.dbStatus = "connected";
          state.dbStatusText = "Connected";
          refreshWorkspace();
        } catch (err) {
          const msg = err && err.message ? err.message : "Supabase write failed.";
          setSyncStatus("error", "Sync failed: " + msg);
          setFeedback(feedback, "Supabase sync failed: " + msg, true);
          renderSupabaseAuthUI();
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
        return;
      }

      if (editingId) {
        const idx = customList.findIndex(function (a) {
          return a.id === editingId;
        });
        if (idx === -1 && state.editingOrigin !== "builtin") {
          setFeedback(feedback, "Could not find custom article to update.", true);
          return;
        }
        if (idx === -1) {
          customList.unshift({
            id: editingId, title: title, category: category, excerpt: excerpt,
            body: body, author: author, publishedAt: publishedAt, tags: tags,
            featured: featured, popularity: popularity, trendingScore: popularity,
            status: status, dbStatus: dbStatus, publishStatus: effectivePubLabel,
            visualLabel: visualLabel, gradient: catInfo.gradient || "", image: image
          });
          if (!writeCustomArticles(customList)) return;
          logActivity("update", 'Updated built-in "' + title + '" locally (' + effectivePubLabel + ")");
          resetArticleForm();
          setFeedback(feedback, "Article updated on this device (" + effectivePubLabel + "). Sign in to Supabase to update for all visitors.", false);
          showToast("Article updated");
          refreshWorkspace();
          return;
        }
        const existing = customList[idx];
        customList[idx] = Object.assign({}, existing, {
          title: title,
          category: category,
          excerpt: excerpt,
          body: body,
          author: author,
          publishedAt: publishedAt,
          tags: tags,
          featured: featured,
          popularity: popularity,
          trendingScore: popularity,
          status: status,
          dbStatus: dbStatus,
          publishStatus: effectivePubLabel,
          visualLabel: visualLabel,
          gradient: catInfo.gradient || existing.gradient,
          image: image
        });
        if (!writeCustomArticles(customList)) return;
        logActivity("update", 'Updated local "' + title + '" (' + effectivePubLabel + ")");
        resetArticleForm();
        setFeedback(feedback, "Updated custom article on this device (" + effectivePubLabel + ").", false);
        showToast("Article updated");
      } else {
        const id = generateUniqueSlug(category, title, customList);
        const newArticle = {
          id: id,
          title: title,
          category: category,
          excerpt: excerpt,
          body: body,
          author: author,
          offsetHours: 0,
          publishedAt: publishedAt,
          tags: tags,
          featured: featured,
          popularity: popularity,
          trendingScore: popularity,
          status: status,
          dbStatus: dbStatus,
          publishStatus: effectivePubLabel,
          gradient: catInfo.gradient || "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)",
          visualLabel: visualLabel,
          image: image
        };
        customList.unshift(newArticle);
        if (!writeCustomArticles(customList)) return;
        logActivity(
          dbStatus === "draft" ? "update" : "publish",
          (dbStatus === "draft" ? "Saved local draft" : "Published locally") + ' "' + title + '"'
        );
        resetArticleForm();
        setFeedback(feedback, "Saved new article (" + id + ") on this device (" + effectivePubLabel + ").", false);
        showToast("Custom article saved");
      }

      refreshWorkspace();
    });
  }

  /* --------------------------------------------------------------------------
     Media Library (Site Images from Built-in Articles)
     -------------------------------------------------------------------------- */
  function getSiteMediaItems() {
    const seen = Object.create(null);
    const items = [];
    DATA.ARTICLES.forEach(function (article) {
      const src = article && article.image ? String(article.image).trim() : "";
      if (!src || seen[src]) return;
      seen[src] = true;
      items.push({
        src: src,
        title: article.title || src,
        category: article.category || "anime"
      });
    });
    return items;
  }

  function renderMediaLibrary() {
    const grid = document.getElementById("media-library-grid");
    const countEl = document.getElementById("media-library-count");
    if (!grid) return;

    const q = state.mediaSearch.trim().toLowerCase();
    const items = getSiteMediaItems().filter(function (item) {
      if (!q) return true;
      return (
        item.src.toLowerCase().indexOf(q) !== -1 ||
        item.title.toLowerCase().indexOf(q) !== -1 ||
        item.category.toLowerCase().indexOf(q) !== -1
      );
    });

    if (countEl) {
      countEl.textContent = items.length + (items.length === 1 ? " image" : " images");
    }

    if (items.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><p>No matching site images found.</p></div>';
      return;
    }

    const currentUrl = (document.getElementById("article-image-url").value || "").trim();

    grid.innerHTML = items
      .map(function (item) {
        const selected = !state.uploadedDataUrl && currentUrl === item.src;
        return (
          '<button type="button" class="admin-media-item' +
          (selected ? " is-selected" : "") +
          '" data-media-src="' +
          escapeHtml(item.src) +
          '" title="' +
          escapeHtml(item.title) +
          '">' +
          '  <div class="admin-media-thumb">' +
          '    <img src="' +
          escapeHtml(item.src) +
          '" alt="' +
          escapeHtml(item.title) +
          '" loading="lazy">' +
          "  </div>" +
          '  <span class="cat-badge" data-cat="' +
          escapeHtml(item.category) +
          '" style="align-self:flex-start;">' +
          escapeHtml(getCategoryLabel(item.category)) +
          "</span>" +
          '  <span class="admin-media-caption">' +
          escapeHtml(item.title) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    grid.querySelectorAll("[data-media-src]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const src = btn.getAttribute("data-media-src") || "";
        const urlInput = document.getElementById("article-image-url");
        const fileInput = document.getElementById("article-image-file");
        const warningEl = document.getElementById("image-size-warning");
        state.uploadedDataUrl = "";
        if (fileInput) fileInput.value = "";
        if (warningEl) warningEl.hidden = true;
        if (urlInput) urlInput.value = src;
        updateImagePreview(src);
        updateEditorLiveViews();
        scheduleDraftAutosave();
        showToast("Cover image set from Media Library");
      });
    });
  }

  function initMediaLibrary() {
    const searchInput = document.getElementById("media-library-search");
    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        state.mediaSearch = event.target.value;
        renderMediaLibrary();
      });
    }
    renderMediaLibrary();
  }

  /* --------------------------------------------------------------------------
     Article Manager List (Search, Filter, Sort, Duplicate, Quick Publish, Delete)
     -------------------------------------------------------------------------- */
  function renderArticleManager() {
    const listEl = document.getElementById("admin-article-list");
    const countEl = document.getElementById("admin-list-count");
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = getAllArticlesAnnotated().filter(function (article) {
      if (state.filterCategory !== "all" && article.category !== state.filterCategory) return false;
      if (state.filterOrigin !== "all" && article._origin !== state.filterOrigin) return false;
      if (state.filterStatus !== "all") {
        if (state.filterStatus === "featured") {
          if (!article.featured) return false;
        } else if (getArticlePublishState(article) !== state.filterStatus) {
          return false;
        }
      }
      if (!q) return true;
      const haystack = [
        article.id,
        article.title,
        article.excerpt,
        article.category,
        article.author,
        (article.tags || []).join(" ")
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    filtered.sort(function (a, b) {
      if (state.sortBy === "oldest") {
        return new Date(a.publishedAt || 0).getTime() - new Date(b.publishedAt || 0).getTime();
      }
      if (state.sortBy === "title-asc") {
        return String(a.title || "").localeCompare(String(b.title || ""));
      }
      if (state.sortBy === "popularity") {
        return (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
      }
      return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime();
    });

    countEl.textContent = filtered.length + (filtered.length === 1 ? " article" : " articles");

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state"><p>No matching articles found.</p></div>';
      return;
    }

    const signedIn = isSupabaseSignedIn();

    listEl.innerHTML = filtered
      .map(function (article) {
        const isSupabase = article._origin === "supabase";
        const isCustom = article._origin === "custom";
        const canModify = isCustom || (isSupabase && signedIn);
        const pubState = getArticlePublishState(article);
        const originClass = isSupabase ? " is-supabase" : isCustom ? " is-custom" : "";
        const originLabel = isSupabase ? "Supabase DB" : isCustom ? "Custom (Local)" : "Built-in";
        const catInfo = DATA.CATEGORIES[article.category] || {};
        const bg = article.gradient || catInfo.gradient || "#14141C";
        const imgTag = article.image
          ? '<img class="visual-cover-img" src="' +
            escapeHtml(article.image) +
            '" alt="' +
            escapeHtml(article.title) +
            '" loading="lazy" onerror="this.style.display=\'none\'">'
          : "";
        const pubBadgeLabel =
          pubState === "draft" ? "Draft" : pubState === "scheduled" ? "Scheduled" : "Published";
        const nextDbStatus = pubState === "draft" ? "published" : "draft";
        const toggleLabel = pubState === "draft" ? "Publish" : "Unpublish";

        return (
          '<article class="admin-article-row">' +
          '  <div class="admin-article-thumb" style="background:' + escapeHtml(bg) + ';">' +
          imgTag +
          "  </div>" +
          '  <div class="admin-article-meta">' +
          '    <div class="admin-article-badges">' +
          '      <span class="cat-badge" data-cat="' + escapeHtml(article.category) + '">' + escapeHtml(getCategoryLabel(article.category)) + "</span>" +
          '      <span class="admin-badge is-' + escapeHtml(pubState) + '">' + escapeHtml(pubBadgeLabel) + "</span>" +
          (article.featured ? '      <span class="admin-badge is-featured">★ Featured</span>' : "") +
          '      <span class="status-pill">' + escapeHtml(article.status || "ongoing") + "</span>" +
          '      <span class="admin-origin-pill' + originClass + '">' + originLabel + "</span>" +
          "    </div>" +
          '    <h3 style="font-size:1.02rem; line-height:1.3;">' + escapeHtml(article.title) + "</h3>" +
          '    <span class="mono-time">' +
          escapeHtml(formatShortDate(article.publishedAt)) +
          " • " +
          escapeHtml(String(typeof article.popularity === "number" ? article.popularity : 850)) +
          " pts • " +
          escapeHtml(article.id) +
          " • " +
          escapeHtml(article.author || "ANINUEZ") +
          "</span>" +
          "  </div>" +
          '  <div class="admin-row-actions">' +
          '    <a class="btn-secondary" href="article.html?id=' + encodeURIComponent(article.id) + '" target="_blank" rel="noopener noreferrer">View</a>' +
          '    <button type="button" class="btn-secondary" data-edit-id="' + escapeHtml(article.id) + '" data-edit-origin="' + escapeHtml(article._origin) + '">Edit / Update</button>' +
          '    <button type="button" class="btn-secondary" data-duplicate-id="' + escapeHtml(article.id) + '" data-duplicate-origin="' + escapeHtml(article._origin) + '">Duplicate</button>' +
          (isSupabase && signedIn
            ? '    <button type="button" class="btn-secondary" data-toggle-publish-id="' +
              escapeHtml(article.id) +
              '" data-next-status="' +
              nextDbStatus +
              '">' +
              toggleLabel +
              "</button>"
            : "") +
          (canModify
            ? '    <button type="button" class="btn-danger" data-delete-id="' + escapeHtml(article.id) + '" data-delete-origin="' + escapeHtml(article._origin) + '">Delete</button>'
            : "") +
          "  </div>" +
          "</article>"
        );
      })
      .join("");

    listEl.querySelectorAll("[data-edit-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openArticleInEditor(
          btn.getAttribute("data-edit-id"),
          btn.getAttribute("data-edit-origin")
        );
      });
    });

    listEl.querySelectorAll("[data-duplicate-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = findArticleByOrigin(
          btn.getAttribute("data-duplicate-id"),
          btn.getAttribute("data-duplicate-origin")
        );
        if (target) duplicateArticleIntoForm(target);
      });
    });

    listEl.querySelectorAll("[data-toggle-publish-id]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const id = btn.getAttribute("data-toggle-publish-id");
        const nextStatus = btn.getAttribute("data-next-status");
        const db = getDB();
        if (!db || !isSupabaseSignedIn()) {
          showToast("Sign in to Supabase to change publish status");
          return;
        }
        btn.disabled = true;
        setSyncStatus("syncing", 'Updating status for "' + id + '"...');
        try {
          const updated = await db.updateArticle(id, { dbStatus: nextStatus });
          if (updated) {
            state.dbArticles = state.dbArticles.map(function (a) {
              return a.id === id ? updated : a;
            });
          }
          logActivity(
            nextStatus === "published" ? "publish" : "update",
            (nextStatus === "published" ? "Quick published" : "Quick unpublished (draft)") + ' "' + id + '"'
          );
          setSyncStatus("success", 'Set "' + id + '" status to ' + nextStatus + ".");
          showToast(nextStatus === "published" ? "Article published" : "Moved to Draft");
          refreshWorkspace();
        } catch (err) {
          const msg = err && err.message ? err.message : "Status update failed.";
          setSyncStatus("error", "Status update failed: " + msg);
          showToast("Failed to update status");
          btn.disabled = false;
        }
      });
    });

    listEl.querySelectorAll("[data-delete-id]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const id = btn.getAttribute("data-delete-id");
        const origin = btn.getAttribute("data-delete-origin");
        if (origin === "supabase") {
          const db = getDB();
          if (!db || !isSupabaseSignedIn()) {
            showToast("Sign in to Supabase to delete DB articles");
            return;
          }
          if (btn.dataset.armed !== "1") {
            btn.dataset.armed = "1";
            btn.textContent = "Confirm Delete?";
            showToast("Delete confirm karne ke liye dobara click karo");
            setTimeout(function () {
              btn.dataset.armed = "";
              btn.textContent = "Delete";
            }, 30000);
            return;
          }
          btn.disabled = true;
          setSyncStatus("syncing", 'Deleting "' + id + '" from Supabase...');
          try {
            await db.deleteArticle(id);
            state.dbArticles = state.dbArticles.filter(function (a) {
              return a.id !== id;
            });
            const localRemaining = readCustomArticles().filter(function (a) {
              return a.id !== id;
            });
            if (localRemaining.length !== readCustomArticles().length) {
              writeCustomArticles(localRemaining);
            }
            if (document.getElementById("editing-article-id").value === id) {
              resetArticleForm();
            }
            logActivity("delete", 'Deleted "' + id + '" from Supabase');
            setSyncStatus("success", 'Deleted "' + id + '" from Supabase.');
            showToast("Deleted from Supabase");
            refreshWorkspace();
          } catch (err) {
            const msg = err && err.message ? err.message : "Delete failed.";
            setSyncStatus("error", "Delete failed: " + msg);
            showToast("Supabase delete failed");
            btn.disabled = false;
            renderSupabaseAuthUI();
          }
          return;
        }

        if (btn.dataset.armed !== "1") {
          btn.dataset.armed = "1";
          btn.textContent = "Confirm Delete?";
          showToast("Delete confirm karne ke liye dobara click karo");
          setTimeout(function () {
            btn.dataset.armed = "";
            btn.textContent = "Delete";
          }, 30000);
          return;
        }
        const remaining = readCustomArticles().filter(function (a) {
          return a.id !== id;
        });
        writeCustomArticles(remaining);
        if (document.getElementById("editing-article-id").value === id) {
          resetArticleForm();
        }
        logActivity("delete", 'Deleted local custom article "' + id + '"');
        showToast("Custom article deleted");
        refreshWorkspace();
      });
    });
  }

  function initArticleManagerControls() {
    document.getElementById("admin-search-input").addEventListener("input", function (event) {
      state.searchQuery = event.target.value;
      renderArticleManager();
    });
    document.getElementById("admin-filter-category").addEventListener("change", function (event) {
      state.filterCategory = event.target.value;
      renderArticleManager();
    });
    const statusFilter = document.getElementById("admin-filter-status");
    if (statusFilter) {
      statusFilter.addEventListener("change", function (event) {
        state.filterStatus = event.target.value;
        renderArticleManager();
      });
    }
    document.getElementById("admin-filter-origin").addEventListener("change", function (event) {
      state.filterOrigin = event.target.value;
      renderArticleManager();
    });
    const sortByEl = document.getElementById("admin-sort-by");
    if (sortByEl) {
      sortByEl.addEventListener("change", function (event) {
        state.sortBy = event.target.value;
        renderArticleManager();
      });
    }
  }

  /* --------------------------------------------------------------------------
     Export / Import / Reset JSON & CSV
     -------------------------------------------------------------------------- */
  function csvCell(value) {
    const str = String(value == null ? "" : value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function initPortabilityTools() {
    const exportBtn = document.getElementById("export-json-btn");
    const exportCsvBtn = document.getElementById("export-csv-btn");
    const importBtn = document.getElementById("import-json-btn");
    const importInput = document.getElementById("import-json-input");
    const resetBtn = document.getElementById("reset-custom-btn");
    const feedback = document.getElementById("portability-feedback");

    exportBtn.addEventListener("click", function () {
      const custom = readCustomArticles();
      const blob = new Blob([JSON.stringify(custom, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "aninuez-custom-articles.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setFeedback(
        feedback,
        "Exported " + custom.length + " custom " + (custom.length === 1 ? "article" : "articles") + " as JSON.",
        false
      );
    });

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", function () {
        const all = getAllArticlesAnnotated();
        const header = ["id", "title", "category", "date", "status", "origin"].join(",");
        const rows = all.map(function (article) {
          const dateStr = article.publishedAt ? String(article.publishedAt).slice(0, 10) : "";
          const pubStatus = getArticlePublishState(article);
          return [
            csvCell(article.id),
            csvCell(article.title),
            csvCell(article.category),
            csvCell(dateStr),
            csvCell(pubStatus),
            csvCell(article._origin)
          ].join(",");
        });
        const csvContent = [header].concat(rows).join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "aninuez-articles.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        setFeedback(
          feedback,
          "Exported " + all.length + " " + (all.length === 1 ? "article" : "articles") + " as CSV.",
          false
        );
        showToast("CSV exported (" + all.length + " articles)");
      });
    }

    importBtn.addEventListener("click", function () {
      importInput.click();
    });

    importInput.addEventListener("change", function () {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          if (!Array.isArray(parsed)) {
            throw new Error("JSON root must be an array of articles.");
          }
          const current = readCustomArticles();
          const byId = Object.create(null);
          current.forEach(function (a) {
            if (a && a.id) byId[a.id] = a;
          });

          let importedCount = 0;
          parsed.forEach(function (item) {
            if (!item || typeof item !== "object" || !item.title) return;
            const category = DATA.CATEGORIES[item.category] ? item.category : "anime";
            const catInfo = DATA.CATEGORIES[category] || {};
            const id = item.id ? String(item.id) : generateUniqueSlug(category, item.title, current);
            const body = Array.isArray(item.body)
              ? item.body.map(String).filter(Boolean)
              : [String(item.excerpt || item.title)];

            const normalized = {
              id: id,
              title: String(item.title),
              category: category,
              excerpt: String(item.excerpt || ""),
              body: body,
              author: String(item.author || "ANINUEZ Editorial"),
              offsetHours: typeof item.offsetHours === "number" ? item.offsetHours : 0,
              publishedAt: item.publishedAt || new Date().toISOString(),
              tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
              featured: Boolean(item.featured),
              popularity: typeof item.popularity === "number" ? item.popularity : 850,
              status: item.status === "completed" ? "completed" : "ongoing",
              dbStatus: item.dbStatus === "draft" ? "draft" : "published",
              publishStatus: item.publishStatus || (item.dbStatus === "draft" ? "draft" : "published"),
              gradient: item.gradient || catInfo.gradient || "linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)",
              visualLabel: String(item.visualLabel || "EDITORIAL GUIDE"),
              image: item.image ? String(item.image) : ""
            };
            byId[id] = normalized;
            importedCount += 1;
          });

          const merged = Object.keys(byId).map(function (key) {
            return byId[key];
          });
          if (!writeCustomArticles(merged)) return;
          logActivity("update", "Imported " + importedCount + " article(s) from JSON");
          setFeedback(feedback, "Imported " + importedCount + " custom article(s) into localStorage.", false);
          showToast("Imported " + importedCount + " article(s)");
          refreshWorkspace();
        } catch (err) {
          setFeedback(
            feedback,
            "Import failed: " + (err && err.message ? err.message : "Invalid JSON file."),
            true
          );
        } finally {
          importInput.value = "";
        }
      };
      reader.readAsText(file);
    });

    resetBtn.addEventListener("click", function () {
      const custom = readCustomArticles();
      if (custom.length === 0) {
        setFeedback(feedback, "There are no custom articles to reset.", false);
        return;
      }
      if (!global.confirm("Reset and delete all " + custom.length + " custom article(s) stored on this device?")) {
        return;
      }
      try {
        localStorage.removeItem(KEYS.adminArticles);
      } catch (_err) {
        writeCustomArticles([]);
      }
      logActivity("delete", "Reset all " + custom.length + " local custom article(s)");
      resetArticleForm();
      setFeedback(feedback, "All custom articles cleared from this device.", false);
      showToast("Custom articles reset");
      refreshWorkspace();
    });
  }

  function initKeyboardShortcuts() {
    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && String(event.key || "").toLowerCase() === "s") {
        if (!state.authenticated) return;
        const workspace = document.getElementById("admin-workspace-view");
        if (!workspace || workspace.hidden) return;
        const form = document.getElementById("admin-article-form");
        if (!form) return;
        event.preventDefault();
        if (typeof form.requestSubmit === "function") {
          form.requestSubmit();
        } else {
          form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        }
      }
    });
  }

  function refreshWorkspace() {
    renderDashboard();
    renderArticleManager();
    restoreFormDraftIfAny();
  }

  function init() {
    initTheme();
    initArticleForm();
    initMediaLibrary();
    initArticleManagerControls();
    initPortabilityTools();
    initKeyboardShortcuts();
    initSupabaseAuth();
    initAuth();
    loadSupabaseArticles();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);

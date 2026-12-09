/**
 * ANINUEZ — Supabase REST & Auth Client (Zero external dependencies)
 * Uses plain fetch against Supabase Auth and PostgREST APIs.
 */
(function (global) {
  "use strict";

  var SUPABASE_URL = "https://lvyqaegrzpiipmadydlc.supabase.co";
  var SUPABASE_KEY = "sb_publishable_fOxhCyHhhtILbPXcznbkew_TSKXkeSA";
  var SESSION_STORAGE_KEY = "aninuez_sb_session";
  var REQUEST_TIMEOUT_MS = 8000;

  var CONFIG = {
    url: SUPABASE_URL,
    publishableKey: SUPABASE_KEY,
    sessionKey: SESSION_STORAGE_KEY,
    table: "articles"
  };

  function toStringArray(value, splitPattern) {
    if (Array.isArray(value)) {
      return value
        .map(function (entry) {
          return String(entry == null ? "" : entry).trim();
        })
        .filter(Boolean);
    }
    if (typeof value === "string") {
      var trimmed = value.trim();
      if (!trimmed) return [];
      if (trimmed.charAt(0) === "[") {
        try {
          var parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed
              .map(function (entry) {
                return String(entry == null ? "" : entry).trim();
              })
              .filter(Boolean);
          }
        } catch (_err) {
          // Fall back to delimited split
        }
      }
      return trimmed
        .split(splitPattern)
        .map(function (entry) {
          return entry.trim();
        })
        .filter(Boolean);
    }
    return [];
  }

  /**
   * Map a public.articles row from Supabase into the site's article schema.
   */
  function mapRowToArticle(row) {
    if (!row || typeof row !== "object" || !row.id || !row.title) return null;

    var rawDate = row.created_at || row.publishedAt || "";
    var parsedDate = rawDate ? new Date(rawDate) : new Date();
    var publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();
    var offsetHours = Math.max(0, (Date.now() - new Date(publishedAt).getTime()) / 3600000);

    var body = toStringArray(row.body, /\n+/);
    var tags = toStringArray(row.tags, /,/);
    var popularityNum = Number(row.popularity);
    var popularity = Number.isFinite(popularityNum) ? popularityNum : 0;

    return {
      id: String(row.id),
      title: String(row.title),
      category: String(row.category || "anime"),
      excerpt: String(row.excerpt || ""),
      body: body.length ? body : [String(row.excerpt || row.title)],
      image: row.image ? String(row.image) : "",
      author: String(row.author || "ANINUEZ Desk"),
      tags: tags,
      featured: Boolean(row.featured),
      popularity: popularity,
      trendingScore: popularity,
      status: String(row.status || "published"),
      dbStatus: String(row.status || "published"),
      gradient: row.gradient ? String(row.gradient) : "",
      visualLabel: String(row.visual_label || row.visualLabel || "EDITORIAL GUIDE"),
      publishedAt: publishedAt,
      offsetHours: offsetHours,
      createdAt: publishedAt,
      updatedAt: row.updated_at ? String(row.updated_at) : publishedAt
    };
  }

  /**
   * Map a site article object (or partial patch) to public.articles columns.
   */
  function mapArticleToDbRow(article, options) {
    var opts = options || {};
    var isInsert = Boolean(opts.isInsert);
    var row = {};

    if (isInsert && article.id !== undefined) {
      row.id = String(article.id);
    }
    if (article.title !== undefined) {
      row.title = String(article.title);
    }
    if (article.category !== undefined) {
      row.category = String(article.category || "anime");
    }
    if (article.excerpt !== undefined) {
      row.excerpt = String(article.excerpt || "");
    }
    if (article.body !== undefined) {
      row.body = toStringArray(article.body, /\n+/);
    }
    if (article.image !== undefined) {
      row.image = article.image ? String(article.image) : null;
    }
    if (article.author !== undefined) {
      row.author = String(article.author || "ANINUEZ Desk");
    }
    if (article.tags !== undefined) {
      row.tags = toStringArray(article.tags, /,/);
    }
    if (article.featured !== undefined) {
      row.featured = Boolean(article.featured);
    }
    if (article.popularity !== undefined || article.trendingScore !== undefined) {
      var score = Number(
        article.popularity !== undefined ? article.popularity : article.trendingScore
      );
      row.popularity = Number.isFinite(score) ? Math.round(score) : 0;
    }

    // public.articles enforces CHECK (status IN ('draft', 'published'))
    if (article.dbStatus === "draft" || article.status === "draft" || article.publishStatus === "draft") {
      row.status = "draft";
    } else if (isInsert || article.status !== undefined || article.dbStatus !== undefined || article.publishStatus !== undefined) {
      row.status = "published";
    }

    if (article.gradient !== undefined) {
      row.gradient = article.gradient ? String(article.gradient) : null;
    }
    if (article.visualLabel !== undefined || article.visual_label !== undefined) {
      var label = article.visual_label !== undefined ? article.visual_label : article.visualLabel;
      row.visual_label = label ? String(label) : null;
    }

    if (article.publishedAt) {
      row.created_at = String(article.publishedAt);
    }
    row.updated_at = new Date().toISOString();

    return row;
  }

  function fetchWithTimeout(url, options) {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, REQUEST_TIMEOUT_MS)
      : null;

    var fetchOpts = Object.assign({}, options || {});
    if (controller) {
      fetchOpts.signal = controller.signal;
    }

    return fetch(url, fetchOpts).finally(function () {
      if (timer) clearTimeout(timer);
    });
  }

  async function parseErrorMessage(response, fallback) {
    try {
      var text = await response.text();
      if (!text) return fallback + " (HTTP " + response.status + ")";
      var data = JSON.parse(text);
      return (
        data.error_description ||
        data.message ||
        data.msg ||
        data.error ||
        fallback + " (HTTP " + response.status + ")"
      );
    } catch (_err) {
      return fallback + " (HTTP " + response.status + ")";
    }
  }

  function isSessionExpired(session) {
    if (!session || !session.expires_at) return false;
    var raw = Number(session.expires_at);
    if (!Number.isFinite(raw) || raw <= 0) return false;
    var expiresAtMs = raw < 1e12 ? raw * 1000 : raw;
    return Date.now() >= expiresAtMs - 5000;
  }

  function getSession() {
    try {
      var raw = global.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.access_token) {
        return null;
      }
      if (isSessionExpired(parsed)) {
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveSession(session) {
    var normalized = Object.assign({}, session);
    if (!normalized.expires_at && normalized.expires_in) {
      normalized.expires_at = Math.floor(Date.now() / 1000) + Number(normalized.expires_in);
    }
    try {
      global.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalized));
    } catch (_err) {
      // Ignore storage quota errors
    }
    return normalized;
  }

  function clearSession() {
    try {
      global.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  async function signIn(email, password) {
    var cleanEmail = String(email || "").trim();
    var cleanPassword = String(password || "");
    if (!cleanEmail || !cleanPassword) {
      throw new Error("Email and password are required.");
    }

    var response = await fetchWithTimeout(
      SUPABASE_URL + "/auth/v1/token?grant_type=password",
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          email: cleanEmail,
          password: cleanPassword
        })
      }
    );

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Supabase sign-in failed"));
    }

    var payload = await response.json();
    if (!payload || !payload.access_token) {
      throw new Error("Supabase sign-in did not return an access token.");
    }
    return saveSession(payload);
  }

  async function signOut() {
    var session = getSession();
    clearSession();

    if (session && session.access_token) {
      try {
        await fetchWithTimeout(SUPABASE_URL + "/auth/v1/logout", {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: "Bearer " + session.access_token
          }
        });
      } catch (_err) {
        // Local session already cleared; ignore network logout errors
      }
    }
  }

  async function fetchPublishedArticles() {
    var url =
      SUPABASE_URL +
      "/rest/v1/articles?select=*&status=eq.published&order=created_at.desc";

    var response = await fetchWithTimeout(url, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to fetch articles"));
    }

    var rows = await response.json();
    if (!Array.isArray(rows)) return [];
    return rows.map(mapRowToArticle).filter(Boolean);
  }

  async function fetchAllArticles() {
    var session = requireSession();
    var url =
      SUPABASE_URL +
      "/rest/v1/articles?select=*&order=created_at.desc";

    var response = await fetchWithTimeout(url, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + session.access_token,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to fetch all articles"));
    }

    var rows = await response.json();
    if (!Array.isArray(rows)) return [];
    return rows.map(mapRowToArticle).filter(Boolean);
  }

  function requireSession() {
    var session = getSession();
    if (!session || !session.access_token) {
      throw new Error("Not signed in to Supabase (or session expired). Please sign in again.");
    }
    return session;
  }

  async function insertArticle(article) {
    var session = requireSession();
    if (!article || !article.id || !article.title) {
      throw new Error("Article id and title are required.");
    }

    var dbRow = mapArticleToDbRow(article, { isInsert: true });
    var response = await fetchWithTimeout(SUPABASE_URL + "/rest/v1/articles", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
        Accept: "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(dbRow)
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to insert article"));
    }

    var rows = await response.json();
    if (Array.isArray(rows) && rows.length > 0) {
      return mapRowToArticle(rows[0]);
    }
    return mapRowToArticle(Object.assign({}, dbRow, { created_at: new Date().toISOString() }));
  }

  async function updateArticle(idOrArticle, maybeUpdates) {
    var session = requireSession();
    var id =
      typeof idOrArticle === "string"
        ? idOrArticle
        : idOrArticle && idOrArticle.id
          ? String(idOrArticle.id)
          : "";
    var updates =
      typeof idOrArticle === "string" ? maybeUpdates || {} : idOrArticle || {};

    if (!id) {
      throw new Error("Article id is required for update.");
    }

    var dbPatch = mapArticleToDbRow(updates, { isInsert: false });
    var url =
      SUPABASE_URL + "/rest/v1/articles?id=eq." + encodeURIComponent(id);

    var response = await fetchWithTimeout(url, {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
        Accept: "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(dbPatch)
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to update article"));
    }

    var rows = await response.json();
    if (Array.isArray(rows) && rows.length > 0) {
      return mapRowToArticle(rows[0]);
    }
    return null;
  }

  async function deleteArticle(id) {
    var session = requireSession();
    var cleanId = String(id || "").trim();
    if (!cleanId) {
      throw new Error("Article id is required for delete.");
    }

    var url =
      SUPABASE_URL + "/rest/v1/articles?id=eq." + encodeURIComponent(cleanId);

    var response = await fetchWithTimeout(url, {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + session.access_token,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to delete article"));
    }
    return true;
  }

  global.ANINUEZ_DB = {
    SUPABASE_URL: SUPABASE_URL,
    SUPABASE_KEY: SUPABASE_KEY,
    config: CONFIG,
    getSession: getSession,
    signIn: signIn,
    signOut: signOut,
    fetchPublishedArticles: fetchPublishedArticles,
    fetchAllArticles: fetchAllArticles,
    insertArticle: insertArticle,
    updateArticle: updateArticle,
    deleteArticle: deleteArticle,
    mapRowToArticle: mapRowToArticle,
    mapArticleToDbRow: mapArticleToDbRow
  };
})(window);

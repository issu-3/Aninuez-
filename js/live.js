/**
 * ANINUEZ — Progressive Live Trending Enrichment
 * Attempts Jikan v4 & AniList GraphQL; silently falls back to local rankings on error/timeout.
 */
(function (global) {
  "use strict";

  const JIKAN_ENDPOINT = "https://api.jikan.moe/v4/top/anime?limit=5";
  const ANILIST_ENDPOINT = "https://graphql.anilist.co";
  const TIMEOUT_MS = 5500;

  async function fetchWithTimeout(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, TIMEOUT_MS);
    try {
      const response = await fetch(url, Object.assign({}, options || {}, { signal: controller.signal }));
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function queryJikan() {
    const payload = await fetchWithTimeout(JIKAN_ENDPOINT, { method: "GET" });
    if (!payload || !Array.isArray(payload.data) || payload.data.length === 0) {
      throw new Error("Empty Jikan data");
    }
    return payload.data.slice(0, 5).map(function (entry) {
      var imgUrl =
        entry.images && entry.images.jpg
          ? entry.images.jpg.small_image_url || entry.images.jpg.image_url || ""
          : "";
      return {
        title: entry.title_english || entry.title,
        category: "anime",
        meta: (entry.type || "TV") + (entry.score ? " • Score " + entry.score : ""),
        href: "search.html?q=" + encodeURIComponent(entry.title_english || entry.title),
        image: imgUrl
      };
    });
  }

  async function queryAniList() {
    const query = [
      "query {",
      "  Page(page: 1, perPage: 5) {",
      "    media(sort: TRENDING_DESC, type: MANGA) {",
      "      title { romaji english }",
      "      format",
      "      averageScore",
      "      coverImage { medium }",
      "    }",
      "  }",
      "}"
    ].join("\n");

    const payload = await fetchWithTimeout(ANILIST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: query })
    });

    const list = payload && payload.data && payload.data.Page && payload.data.Page.media;
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error("Empty AniList data");
    }

    return list.slice(0, 5).map(function (entry) {
      const title = (entry.title && (entry.title.english || entry.title.romaji)) || "Trending Title";
      const score = entry.averageScore ? " • " + entry.averageScore + "%" : "";
      return {
        title: title,
        category: entry.format === "NOVEL" ? "webnovel" : "manga",
        meta: (entry.format || "MANGA") + score,
        href: "search.html?q=" + encodeURIComponent(title),
        image: (entry.coverImage && entry.coverImage.medium) || ""
      };
    });
  }

  function buildLocalFallback(articles) {
    return articles
      .slice()
      .sort(function (a, b) {
        return b.popularity - a.popularity;
      })
      .slice(0, 5)
      .map(function (article) {
        return {
          title: article.title,
          category: article.category,
          meta: article.popularity + " pts • " + article.author,
          href: "article.html?id=" + encodeURIComponent(article.id),
          image: article.image || "",
          gradient: article.gradient || ""
        };
      });
  }

  async function fetchLiveTrending(localArticles) {
    const fallback = buildLocalFallback(localArticles || []);
    try {
      const results = await Promise.allSettled([queryJikan(), queryAniList()]);
      const jikanOk = results[0].status === "fulfilled" ? results[0].value : [];
      const anilistOk = results[1].status === "fulfilled" ? results[1].value : [];

      if (jikanOk.length === 0 && anilistOk.length === 0) {
        return { items: fallback, isLive: false, sourceLabel: "Editorial Rank" };
      }

      // Blend top local featured stories with live API trending titles for rich 5-item sidebar
      const blended = [];
      if (jikanOk[0]) blended.push(jikanOk[0]);
      if (anilistOk[0]) blended.push(anilistOk[0]);
      if (jikanOk[1]) blended.push(jikanOk[1]);
      if (anilistOk[1]) blended.push(anilistOk[1]);
      if (fallback[0]) blended.push(fallback[0]);

      const sourceParts = [];
      if (jikanOk.length > 0) sourceParts.push("Jikan");
      if (anilistOk.length > 0) sourceParts.push("AniList");

      return {
        items: blended.slice(0, 5),
        isLive: true,
        sourceLabel: "Live • " + sourceParts.join(" + ")
      };
    } catch (_err) {
      return { items: fallback, isLive: false, sourceLabel: "Editorial Rank" };
    }
  }

  async function fetchCurrentlyAiring() {
    const query = [
      "query {",
      "  Page(page: 1, perPage: 12) {",
      "    media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) {",
      "      id",
      "      title {",
      "        romaji",
      "        english",
      "      }",
      "      format",
      "      episodes",
      "      nextAiringEpisode {",
      "        airingAt",
      "        episode",
      "      }",
      "      siteUrl",
      "      genres",
      "    }",
      "  }",
      "}"
    ].join("\n");

    try {
      const payload = await fetchWithTimeout(ANILIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query: query })
      });

      const list = payload && payload.data && payload.data.Page && payload.data.Page.media;
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error("Empty AniList currently-airing response");
      }

      const items = list.map(function (entry) {
        const title = (entry.title && (entry.title.english || entry.title.romaji)) || "Currently Airing Anime";
        return {
          id: entry.id,
          title: title,
          format: entry.format || "TV",
          episodes: entry.episodes || null,
          nextEpisode: entry.nextAiringEpisode ? entry.nextAiringEpisode.episode : null,
          airingAt: entry.nextAiringEpisode ? entry.nextAiringEpisode.airingAt : null,
          siteUrl: entry.siteUrl || "https://anilist.co",
          genres: Array.isArray(entry.genres) ? entry.genres.slice(0, 3) : []
        };
      });

      return {
        items: items,
        isLive: true,
        sourceLabel: "Live • AniList GraphQL API"
      };
    } catch (err) {
      return {
        items: [],
        isLive: false,
        sourceLabel: "AniList Unavailable",
        error: err && err.message ? err.message : "Network request failed"
      };
    }
  }

  global.ISSU_LIVE = {
    fetchLiveTrending: fetchLiveTrending,
    fetchCurrentlyAiring: fetchCurrentlyAiring
  };
})(window);

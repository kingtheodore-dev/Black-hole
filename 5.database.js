/* ==========================================================================
   PCS — PERSONA CUSTOMIZED SITE (5.database.js)
   Persistence and query layer for profiles, links, view counts, feature flags,
   and search. Uses LocalStorage now with clean hooks for future cloud backends.
   ========================================================================== */

(function () {
  const cfg = window.PCS_CONFIG || {};
  const keys = cfg.storageKeys || {
    profile: "pcs_profile_data",
    theme: "pcs_active_theme",
    auth: "pcs_auth_session",
    features: "pcs_feature_flags"
  };

  const defaultProfile = Object.assign(
    {
      name: "Persona Space",
      handle: "@pcs",
      bio: "Modular 7-layer persona space. Solid UI vs. naked ASCII data layer.",
      coverUrl: "",
      avatarUrl: "",
      audioUrl: "",
      views: 1,
      status: "Online",
      obsessionUrl: "#",
      links: []
    },
    cfg.defaultProfile || {}
  );

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function cloneProfile(src) {
    const merged = Object.assign({}, defaultProfile, src || {});
    merged.links = Array.isArray(src && src.links)
      ? src.links.map((item) => ({
          title: String((item && item.title) || "Link"),
          url: String((item && item.url) || "#")
        }))
      : defaultProfile.links.map((item) => Object.assign({}, item));
    return merged;
  }

  const directorySeed = [
    {
      name: "Persona Space",
      handle: "@pcs",
      bio: "Primary modular persona profile."
    },
    {
      name: "ASCII Node 07",
      handle: "@ascii_layer",
      bio: "Transparent processing feed & canvas experiments."
    },
    {
      name: "Kitty Shell",
      handle: "@hello_kitty_ui",
      bio: "Playful theme preset and custom visual skins."
    }
  ];

  const PCS_DB = {
    getProfile() {
      const stored = safeParse(localStorage.getItem(keys.profile), null);
      return cloneProfile(stored);
    },

    saveProfile(patch) {
      const current = this.getProfile();
      const next = cloneProfile(Object.assign({}, current, patch || {}));
      localStorage.setItem(keys.profile, JSON.stringify(next));
      this._syncRemote("profile", next);
      return next;
    },

    incrementViews() {
      const current = this.getProfile();
      const nextViews = (Number(current.views) || 0) + 1;
      return this.saveProfile({ views: nextViews });
    },

    getFeatures() {
      const defaults = Object.assign(
        {
          asciiEnabled: true,
          physicsEnabled: false,
          magneticButtons: true
        },
        cfg.features || {}
      );
      const stored = safeParse(localStorage.getItem(keys.features), null);
      return Object.assign({}, defaults, stored || {});
    },

    saveFeatures(patch) {
      const next = Object.assign({}, this.getFeatures(), patch || {});
      localStorage.setItem(keys.features, JSON.stringify(next));
      return next;
    },

    getTheme() {
      return localStorage.getItem(keys.theme) || cfg.defaultTheme || "default";
    },

    saveTheme(themeName) {
      const allowed = Array.isArray(cfg.themes) ? cfg.themes : ["default"];
      const chosen = allowed.includes(themeName) ? themeName : "default";
      localStorage.setItem(keys.theme, chosen);
      return chosen;
    },

    searchPersonas(query) {
      const q = String(query || "").trim().toLowerCase();
      const active = this.getProfile();
      const pool = [
        { name: active.name, handle: active.handle, bio: active.bio },
        ...directorySeed.filter((entry) => entry.handle !== active.handle)
      ];
      if (!q) return pool;
      return pool.filter(
        (entry) =>
          entry.name.toLowerCase().includes(q) ||
          entry.handle.toLowerCase().includes(q) ||
          entry.bio.toLowerCase().includes(q)
      );
    },

    exportSnapshot() {
      return JSON.stringify(
        {
          version: cfg.version || "1.0.0",
          exportedAt: new Date().toISOString(),
          profile: this.getProfile(),
          theme: this.getTheme(),
          features: this.getFeatures()
        },
        null,
        2
      );
    },

    importSnapshot(jsonText) {
      const parsed = safeParse(jsonText, null);
      if (!parsed || typeof parsed !== "object") return false;
      if (parsed.profile) this.saveProfile(parsed.profile);
      if (parsed.theme) this.saveTheme(parsed.theme);
      if (parsed.features) this.saveFeatures(parsed.features);
      return true;
    },

    // Placeholder hook for future Firebase/Supabase/REST sync
    _syncRemote(_collection, _payload) {
      if (!cfg.backend || cfg.backend.provider === "local" || !cfg.backend.endpoint) {
        return;
      }
      // Future upgrade: dispatch fetch() with auth token when backend is configured.
    }
  };

  window.PCS_DB = PCS_DB;
})();

/* ==========================================================================
   PCS — PERSONA CUSTOMIZED SITE (4.auth.js)
   Handles session state, sign-in/sign-out, and editor unlocking.
   Uses LocalStorage now with clean hooks for future Firebase/Supabase auth.
   ========================================================================== */

(function () {
  const cfg = window.PCS_CONFIG || {};
  const keys = cfg.storageKeys || {
    auth: "pcs_auth_session"
  };

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  const PCS_AUTH = {
    getSession() {
      const stored = safeParse(localStorage.getItem(keys.auth), null);
      if (stored && stored.authenticated) {
        return stored;
      }
      return null;
    },

    isAuthenticated() {
      return Boolean(this.getSession());
    },

    login(username) {
      const session = {
        authenticated: true,
        user: String(username || "Owner").trim() || "Owner",
        signedInAt: new Date().toISOString()
      };
      localStorage.setItem(keys.auth, JSON.stringify(session));
      this._notifyChange(session);
      return session;
    },

    logout() {
      localStorage.removeItem(keys.auth);
      this._notifyChange(null);
      return null;
    },

    _notifyChange(session) {
      window.dispatchEvent(
        new CustomEvent("pcs:auth-change", {
          detail: { session }
        })
      );
    }
  };

  window.PCS_AUTH = PCS_AUTH;
})();

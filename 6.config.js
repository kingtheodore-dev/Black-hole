/* ==========================================================================
   PCS — PERSONA CUSTOMIZED SITE (6.config.js)
   Central configuration for defaults, themes, feature flags, and future
   backend connections (e.g., Firebase/Supabase). Zero edits needed elsewhere.
   ========================================================================== */

window.PCS_CONFIG = {
  appName: "PCS — Persona Customized Site",
  version: "1.0.0",

  // Default Profile Data (Used before any database or local edits exist)
  defaultProfile: {
    name: "Persona Space",
    handle: "@pcs",
    bio: "Modular 7-layer persona space. Solid UI vs. naked ASCII data layer.",
    coverUrl: "",
    avatarUrl: "",
    audioUrl: "",
    views: 1,
    status: "Online",
    obsessionUrl: "#",
    links: [
      { title: "Obsession Project", url: "#" },
      { title: "Portfolio / Art", url: "#" },
      { title: "Socials", url: "#" }
    ]
  },

  // Theme Definitions
  themes: ["default", "dark", "hello-kitty", "retro-crt"],
  defaultTheme: "default",

  // Default Feature Toggles
  features: {
    asciiEnabled: true,
    physicsEnabled: false,
    magneticButtons: true
  },

  // Storage Keys (for LocalStorage fallback in 5.database.js)
  storageKeys: {
    profile: "pcs_profile_data",
    theme: "pcs_active_theme",
    auth: "pcs_auth_session",
    features: "pcs_feature_flags"
  },

  // Future Backend Integration Placeholder (leave empty to run locally)
  backend: {
    provider: "local", // "local" | "firebase" | "supabase"
    apiKey: "",
    projectId: "",
    endpoint: ""
  }
};

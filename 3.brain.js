/* ==========================================================================
   PCS — PERSONA CUSTOMIZED SITE (3.brain.js)
   Central orchestrator connecting 1.html, 2.css, 4.auth.js, 5.database.js,
   6.config.js, and 7.ascii.js. Zero further edits required.
   ========================================================================== */

(function () {
  const db = window.PCS_DB;
  const auth = window.PCS_AUTH;
  const ascii = window.PCS_ASCII;

  let magneticEnabled = true;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     1. UTILITIES: TOAST & MODAL
  ------------------------------------------------------------------------ */
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2600);
  }

  function openModal(title, bodyHtml) {
    const overlay = document.getElementById("modalOverlay");
    const titleEl = document.getElementById("modalTitle");
    const bodyEl = document.getElementById("modalBody");
    if (!overlay || !titleEl || !bodyEl) return;
    titleEl.textContent = title || "Notice";
    bodyEl.innerHTML = bodyHtml || "";
    overlay.classList.remove("hidden");
  }

  function closeModal() {
    const overlay = document.getElementById("modalOverlay");
    if (overlay) overlay.classList.add("hidden");
  }

  /* ------------------------------------------------------------------------
     2. VIEW NAVIGATION
  ------------------------------------------------------------------------ */
  function showView(viewName) {
    const views = ["profile", "search", "settings"];
    views.forEach((v) => {
      const section = document.getElementById(`view-${v}`);
      if (section) {
        const isActive = v === viewName;
        section.classList.toggle("hidden", !isActive);
        section.classList.toggle("active", isActive);
      }
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    showView("profile");
  }

  /* ------------------------------------------------------------------------
     3. PROFILE RENDERING & ACTIONS
  ------------------------------------------------------------------------ */
  function renderProfile(profile) {
    if (!profile) return;

    const coverEl = document.getElementById("pubCover");
    const avatarEl = document.getElementById("pubAvatar");
    const nameEl = document.getElementById("pubName");
    const handleEl = document.getElementById("pubHandle");
    const bioEl = document.getElementById("pubBio");
    const statViews = document.getElementById("statViews");
    const statLinks = document.getElementById("statLinks");
    const statStatus = document.getElementById("statStatus");
    const linksList = document.getElementById("pubLinksList");
    const audioEl = document.getElementById("bgAudio");
    const musicBtn = document.getElementById("musicToggleBtn");

    if (nameEl) nameEl.textContent = profile.name || "Persona Space";
    if (handleEl) handleEl.textContent = profile.handle || "@pcs";
    if (bioEl) bioEl.textContent = profile.bio || "";
    if (statViews) statViews.textContent = String(profile.views || 0);
    if (statLinks) statLinks.textContent = String((profile.links || []).length);
    if (statStatus) statStatus.textContent = profile.status || "Online";

    if (coverEl) {
      if (profile.coverUrl) {
        coverEl.src = profile.coverUrl;
        coverEl.classList.remove("hidden");
      } else {
        coverEl.removeAttribute("src");
        coverEl.classList.add("hidden");
      }
    }

    if (avatarEl) {
      if (profile.avatarUrl) {
        avatarEl.src = profile.avatarUrl;
        avatarEl.classList.remove("hidden");
      } else {
        avatarEl.removeAttribute("src");
        avatarEl.classList.add("hidden");
      }
    }

    if (audioEl && musicBtn) {
      if (profile.audioUrl) {
        audioEl.src = profile.audioUrl;
        musicBtn.classList.remove("hidden");
      } else {
        audioEl.pause();
        audioEl.removeAttribute("src");
        musicBtn.classList.add("hidden");
      }
    }

    if (linksList) {
      linksList.innerHTML = "";
      (profile.links || []).forEach((item) => {
        const a = document.createElement("a");
        a.href = item.url || "#";
        a.target = item.url && item.url !== "#" ? "_blank" : "_self";
        a.rel = "noopener noreferrer";
        a.innerHTML = `<span>${escapeHtml(item.title || "Link")}</span><span>→</span>`;
        linksList.appendChild(a);
      });
    }

    // Sync editor form fields
    const editName = document.getElementById("editName");
    const editHandle = document.getElementById("editHandle");
    const editBio = document.getElementById("editBio");
    const editCoverUrl = document.getElementById("editCoverUrl");
    const editAvatarUrl = document.getElementById("editAvatarUrl");
    const editAudioUrl = document.getElementById("editAudioUrl");

    if (editName) editName.value = profile.name || "";
    if (editHandle) editHandle.value = profile.handle || "";
    if (editBio) editBio.value = profile.bio || "";
    if (editCoverUrl) editCoverUrl.value = profile.coverUrl || "";
    if (editAvatarUrl) editAvatarUrl.value = profile.avatarUrl || "";
    if (editAudioUrl) editAudioUrl.value = profile.audioUrl || "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function copyShareLink() {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast("Share link copied."))
        .catch(() => showToast("Copy failed — copy from address bar."));
    } else {
      showToast("Copy failed — copy from address bar.");
    }
  }

  function openObsession() {
    const profile = db ? db.getProfile() : {};
    const target = profile.obsessionUrl || "#";
    if (target && target !== "#") {
      window.open(target, "_blank", "noopener,noreferrer");
    } else {
      openModal("Obsession", "Link your Obsession webpage URL inside <code>6.config.js</code> or Settings.");
    }
  }

  function saveProfile(event) {
    if (event) event.preventDefault();
    if (!db || !auth || !auth.isAuthenticated()) {
      showToast("Sign in first to save changes.");
      return;
    }

    const patch = {
      name: (document.getElementById("editName")?.value || "").trim(),
      handle: (document.getElementById("editHandle")?.value || "").trim(),
      bio: (document.getElementById("editBio")?.value || "").trim(),
      coverUrl: (document.getElementById("editCoverUrl")?.value || "").trim(),
      avatarUrl: (document.getElementById("editAvatarUrl")?.value || "").trim(),
      audioUrl: (document.getElementById("editAudioUrl")?.value || "").trim()
    };

    const updated = db.saveProfile(patch);
    renderProfile(updated);
    showToast("Profile updated.");
  }

  /* ------------------------------------------------------------------------
     4. SEARCH
  ------------------------------------------------------------------------ */
  function executeSearch() {
    const input = document.getElementById("searchInput");
    const resultsEl = document.getElementById("searchResults");
    if (!resultsEl || !db) return;

    const query = input ? input.value : "";
    const hits = db.searchPersonas(query);

    resultsEl.innerHTML = "";
    if (!hits.length) {
      resultsEl.innerHTML = `<p class="status-text">No matching personas found.</p>`;
      return;
    }

    hits.forEach((entry) => {
      const card = document.createElement("div");
      card.className = "stat-item";
      card.style.textAlign = "left";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <strong>${escapeHtml(entry.name)}</strong>
          <span class="handle-pill">${escapeHtml(entry.handle)}</span>
        </div>
        <p class="status-text" style="margin-top:0.35rem;">${escapeHtml(entry.bio)}</p>
      `;
      resultsEl.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     5. AUTH UI SYNC
  ------------------------------------------------------------------------ */
  function syncAuthUI(session) {
    const statusEl = document.getElementById("authStatus");
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const editorForm = document.getElementById("profileEditorForm");

    const signedIn = Boolean(session && session.authenticated);
    if (statusEl) {
      statusEl.textContent = signedIn
        ? `Signed in as ${session.user || "Owner"}.`
        : "Not signed in.";
    }
    if (loginBtn) loginBtn.classList.toggle("hidden", signedIn);
    if (logoutBtn) logoutBtn.classList.toggle("hidden", !signedIn);
    if (editorForm) editorForm.classList.toggle("hidden", !signedIn);
  }

  function handleLogin() {
    if (!auth) return;
    auth.login("Owner");
    showToast("Signed in.");
  }

  function handleLogout() {
    if (!auth) return;
    auth.logout();
    showToast("Signed out.");
  }

  /* ------------------------------------------------------------------------
     6. THEMES & FEATURE TOGGLES
  ------------------------------------------------------------------------ */
  function applyTheme(themeName) {
    const chosen = db ? db.saveTheme(themeName) : themeName || "default";
    document.documentElement.setAttribute("data-theme", chosen);

    const select = document.getElementById("themeSelect");
    if (select && select.value !== chosen) {
      select.value = chosen;
    }

    window.dispatchEvent(new CustomEvent("pcs:theme-change", { detail: { theme: chosen } }));
  }

  function toggleAsciiLayer(enabled) {
    if (db) db.saveFeatures({ asciiEnabled: Boolean(enabled) });
    if (ascii) ascii.setEnabled(Boolean(enabled));
  }

  function togglePhysicsLayer(enabled) {
    if (db) db.saveFeatures({ physicsEnabled: Boolean(enabled) });
    const layer = document.getElementById("physicsLayer");
    if (layer) layer.classList.toggle("hidden", !enabled);
    showToast(enabled ? "Physics layer ready." : "Physics layer disabled.");
  }

  function toggleMagneticButtons(enabled) {
    magneticEnabled = Boolean(enabled);
    if (db) db.saveFeatures({ magneticButtons: magneticEnabled });
    if (!magneticEnabled) {
      document.querySelectorAll(".magnetic-btn").forEach((btn) => {
        btn.style.transform = "";
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. MAGNETIC BUTTONS & HEADER ACTION WIRING
  ------------------------------------------------------------------------ */
  function bindInteractiveControls() {
    const musicBtn = document.getElementById("musicToggleBtn");
    const audioEl = document.getElementById("bgAudio");
    if (musicBtn && audioEl) {
      musicBtn.addEventListener("click", () => {
        if (audioEl.paused) {
          audioEl.play().catch(() => showToast("Add a valid audio URL to play."));
          musicBtn.textContent = "❚❚";
        } else {
          audioEl.pause();
          musicBtn.textContent = "♪";
        }
      });
    }

    const asciiToggleBtn = document.getElementById("asciiToggleBtn");
    if (asciiToggleBtn && ascii) {
      asciiToggleBtn.addEventListener("click", () => {
        const isRaw = ascii.toggleRawMode();
        showToast(isRaw ? "Raw ASCII feed active." : "ASCII canvas active.");
      });
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") executeSearch();
      });
    }

    const modalOverlay = document.getElementById("modalOverlay");
    if (modalOverlay) {
      modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) closeModal();
      });
    }

    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        if (!magneticEnabled) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    window.addEventListener("pcs:auth-change", (e) => {
      syncAuthUI(e.detail ? e.detail.session : null);
    });
  }

  /* ------------------------------------------------------------------------
     8. INITIALIZATION
  ------------------------------------------------------------------------ */
  function init() {
    if (db) {
      const profile = db.incrementViews();
      renderProfile(profile);
      applyTheme(db.getTheme());

      const features = db.getFeatures();
      const tAscii = document.getElementById("toggleAscii");
      const tPhysics = document.getElementById("togglePhysics");
      const tMag = document.getElementById("toggleMagnetic");

      if (tAscii) tAscii.checked = Boolean(features.asciiEnabled);
      if (tPhysics) tPhysics.checked = Boolean(features.physicsEnabled);
      if (tMag) tMag.checked = Boolean(features.magneticButtons);

      if (ascii) ascii.setEnabled(Boolean(features.asciiEnabled));
      magneticEnabled = Boolean(features.magneticButtons);
    }

    if (auth) {
      syncAuthUI(auth.getSession());
    }

    bindInteractiveControls();
  }

  // Expose handlers referenced by inline attributes in 1.html
  window.goHome = goHome;
  window.showView = showView;
  window.copyShareLink = copyShareLink;
  window.openObsession = openObsession;
  window.executeSearch = executeSearch;
  window.handleLogin = handleLogin;
  window.handleLogout = handleLogout;
  window.applyTheme = applyTheme;
  window.toggleAsciiLayer = toggleAsciiLayer;
  window.togglePhysicsLayer = togglePhysicsLayer;
  window.toggleMagneticButtons = toggleMagneticButtons;
  window.saveProfile = saveProfile;
  window.openModal = openModal;
  window.closeModal = closeModal;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

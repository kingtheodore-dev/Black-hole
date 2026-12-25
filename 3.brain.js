import { createMediaController, readImageAsDataUrl } from "./3.d.media.js";
import * as auth from "./4.auth.js";
import * as db from "./5.database.js";
import * as config from "./6.config.js";
import * as ascii from "./7.ascii.js";

/* ==========================================================================
   PCS — 3.brain.js (Part 1/3: State, Helpers, Icons & Backdrop)
   ========================================================================== */

const STORAGE_KEY = "pcs_state_v1";

const DEFAULT_STATE = {
  profile: {
    name: "b_xesion",
    handle: "@ob_xesion",
    bio: "Modular 7-layer persona space. Solid UI vs. naked ASCII data layer.",
    avatar: "",
    views: 0,
    status: "Online",
  },
  settings: {
    theme: "obsidian-dark",
    asciiBg: true,
    physics: false,
    magnetic: true,
  },
  contact: {
    enabled: false,
    channel: "email",
    value: "",
  },
  links: [],
  media: {
    audioName: "",
    audioUrl: "",
    gallery: [],
  },
};

const CONTACT_ICONS = {
  email: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>`,
  instagram: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>`,
};

const PENCIL_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M12 20h9" />
  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
</svg>`;

const TRASH_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M3 6h18" />
  <path d="M8 6V4h8v2" />
  <path d="M19 6l-1 14H6L5 6" />
  <path d="M10 11v6M14 11v6" />
</svg>`;

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    const base = cloneDefaultState();
    return {
      profile: { ...base.profile, ...(parsed.profile || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      contact: { ...base.contact, ...(parsed.contact || {}) },
      links: Array.isArray(parsed.links) ? parsed.links : [],
      media: {
        ...base.media,
        ...(parsed.media || {}),
        gallery: Array.isArray(parsed.media?.gallery) ? parsed.media.gallery : [],
      },
    };
  } catch {
    return cloneDefaultState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function normalizeUrl(url) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildContactHref(channel, rawValue) {
  const value = String(rawValue || "").trim();
  if (!value) return "";

  if (channel === "email") {
    return value.startsWith("mailto:") ? value : `mailto:${value}`;
  }
  if (channel === "whatsapp") {
    if (/^https?:\/\//i.test(value)) return value;
    const digits = value.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}` : "";
  }
  if (channel === "instagram") {
    if (/^https?:\/\//i.test(value)) return value;
    const handle = value.replace(/^@/, "");
    return handle ? `https://instagram.com/${handle}` : "";
  }
  return normalizeUrl(value);
}

function createToastController(el) {
  let timer = null;
  return (message) => {
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  };
}

function renderAsciiBackdrop(container, enabled) {
  if (!container) return;
  container.classList.toggle("is-disabled", !enabled);
  if (!enabled) return;

  const pattern =
    "011100101 / / / 1110@%%%00110# * + .   / / / 100#%%%00110# *   " +
    "LINKS <<<<||||>>>> / / 100@%%%00100#   \\ \\ \\ 110@%%%00110# ";
  const rows = 44;
  container.textContent = Array.from({ length: rows }, (_, i) =>
    pattern.slice((i * 13) % pattern.length) + pattern.repeat(3)
  ).join("\n");
}
/* ==========================================================================
   PCS — 3.brain.js (Part 2/3: App State, DOM Refs & Renderers)
   ========================================================================== */

function createLinkCard(item) {
  const anchor = document.createElement("a");
  anchor.className = "link-card";
  anchor.href = normalizeUrl(item.url);
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";

  const titleSpan = document.createElement("span");
  titleSpan.textContent = item.title;

  const arrowSpan = document.createElement("span");
  arrowSpan.className = "link-card-arrow";
  arrowSpan.textContent = "->";

  anchor.append(titleSpan, arrowSpan);
  return anchor;
}

function initApp() {
  const state = loadState();
  let editingLinkId = null;

  const toast = createToastController(document.getElementById("toast"));

  // Views & Nav
  const navTabs = Array.from(document.querySelectorAll("[data-nav]"));
  const views = {
    home: document.getElementById("view-home"),
    search: document.getElementById("view-search"),
    settings: document.getElementById("view-settings"),
  };

  // Home Elements
  const asciiBg = document.getElementById("ascii-bg");
  const avatarEl = document.getElementById("profile-avatar");
  const nameEl = document.getElementById("profile-name");
  const handleEl = document.getElementById("profile-handle");
  const bioEl = document.getElementById("profile-bio");
  const viewsStatEl = document.getElementById("stat-views");
  const linksStatEl = document.getElementById("stat-links");
  const statusStatEl = document.getElementById("stat-status");
  const shareBtn = document.getElementById("share-link-btn");
  const contactBtn = document.getElementById("contact-me-btn");
  const contactIconEl = document.getElementById("contact-me-icon");
  const contactLabelEl = document.getElementById("contact-me-label");
  const homeLinksList = document.getElementById("custom-links-list");
  const homeLinksEmpty = document.getElementById("custom-links-empty");

  // Search Elements
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  // Settings Elements
  const settingsForm = document.getElementById("settings-form");
  const themeSelect = document.getElementById("theme-select");
  const toggleAsciiBg = document.getElementById("toggle-ascii-bg");
  const togglePhysics = document.getElementById("toggle-physics");
  const toggleMagnetic = document.getElementById("toggle-magnetic");
  const inputName = document.getElementById("input-display-name");
  const inputHandle = document.getElementById("input-handle");
  const inputBio = document.getElementById("input-bio");
  const inputStatus = document.getElementById("input-status");
  const toggleContactBtn = document.getElementById("toggle-contact-btn");
  const contactChannelSelect = document.getElementById("contact-channel-select");
  const contactValueInput = document.getElementById("contact-value-input");

  // Media Triggers
     const streamAudioInput = document.getElementById("stream-audio-input");
  const streamAudioApplyBtn = document.getElementById("stream-audio-apply-btn");
  const audioPlayerHost = document.getElementById("audio-player-host");
  const playToggleBtn = document.getElementById("play-toggle-btn");

  const media = createMediaController({
    state,
    onSave: () => saveState(state),
    onToast: toast,
    elements: {
      audioInput,
      audioTrigger,
      audioFileNameEl,
      streamInput: streamAudioInput,
      audioPlayerHost,
      playToggleBtn,
      galleryInput,
      galleryTrigger,
      galleryStrip,
      trashIconSvg: TRASH_ICON,
    },
  });

  const avatarInput = document.getElementById("avatar-file-input");
  const audioInput = document.getElementById("audio-file-input");
  const galleryInput = document.getElementById("gallery-file-input");
  const audioTrigger =
    audioInput?.closest(".media-triggers")?.querySelector('label[for="audio-file-input"]') ||
    document.querySelector('label[for="audio-file-input"]');
  const galleryTrigger =
    galleryInput?.closest(".media-triggers")?.querySelector('label[for="gallery-file-input"]') ||
    document.querySelector('label[for="gallery-file-input"]');
  const audioFileNameEl = document.getElementById("audio-file-name");
  const galleryStrip = document.getElementById("gallery-preview-strip");

  // Link Manager Elements
  const newLinkTitle = document.getElementById("new-link-title");
  const newLinkUrl = document.getElementById("new-link-url");
  const addLinkBtn = document.getElementById("add-link-btn");
  const editorList = document.getElementById("custom-links-editor");

  // Modal
  const modal = document.getElementById("info-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  function resetLinkComposer() {
    editingLinkId = null;
    if (newLinkTitle) {
      newLinkTitle.value = "";
      newLinkTitle.classList.remove("is-error");
    }
    if (newLinkUrl) {
      newLinkUrl.value = "";
      newLinkUrl.classList.remove("is-error");
    }
    if (addLinkBtn) addLinkBtn.textContent = "+ Add Link";
  }

  function setView(viewName) {
    document.body.dataset.view = viewName;
    Object.entries(views).forEach(([key, el]) => {
      el?.classList.toggle("is-active", key === viewName);
    });
    navTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.nav === viewName);
    });
  }

  function renderContactButton() {
    if (!contactBtn) return;
    const href = buildContactHref(state.contact.channel, state.contact.value);
    const shouldShow = Boolean(state.contact.enabled && href);

    contactBtn.classList.toggle("is-hidden", !shouldShow);
    contactBtn.dataset.contactChannel = state.contact.channel;
    contactBtn.href = href || "#";

    if (contactIconEl) {
      contactIconEl.innerHTML = CONTACT_ICONS[state.contact.channel] || CONTACT_ICONS.email;
    }
    if (contactLabelEl) {
      const labels = {
        email: "Email Me",
        whatsapp: "WhatsApp",
        instagram: "Instagram",
      };
      contactLabelEl.textContent = labels[state.contact.channel] || "Contact Me";
    }
  }

  function renderHomeLinks() {
    if (!homeLinksList) return;
    homeLinksList.replaceChildren(...state.links.map(createLinkCard));

    const count = state.links.length;
    if (linksStatEl) {
      linksStatEl.textContent = String(count);
      linksStatEl.dataset.linkCount = String(count);
    }
    if (homeLinksEmpty) {
      homeLinksEmpty.classList.toggle("is-hidden", count > 0);
    }
  }

  function renderLinkEditor() {
    if (!editorList) return;
    editorList.innerHTML = "";

    state.links.forEach((item) => {
      const li = document.createElement("li");
      li.className = "editor-item";
      if (item.id === editingLinkId) {
        li.classList.add("is-editing");
      }

      const meta = document.createElement("div");
      meta.className = "editor-item-meta";

      const title = document.createElement("span");
      title.className = "editor-item-title";
      title.textContent = item.title;

      const url = document.createElement("span");
      url.className = "editor-item-url";
      url.textContent = item.url;

      meta.append(title, url);

      const actions = document.createElement("div");
      actions.className = "editor-item-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "icon-btn";
      editBtn.setAttribute("aria-label", `Edit ${item.title}`);
      editBtn.innerHTML = PENCIL_ICON;
      editBtn.addEventListener("click", () => {
        if (editingLinkId === item.id) {
          resetLinkComposer();
          renderLinkEditor();
          toast("Edit cancelled");
          return;
        }
        editingLinkId = item.id;
        if (newLinkTitle) newLinkTitle.value = item.title;
        if (newLinkUrl) newLinkUrl.value = item.url;
        if (addLinkBtn) addLinkBtn.textContent = "Update Link";
        renderLinkEditor();
        newLinkTitle?.focus();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "icon-btn icon-btn--danger";
      deleteBtn.setAttribute("aria-label", `Delete ${item.title}`);
      deleteBtn.innerHTML = TRASH_ICON;
      deleteBtn.addEventListener("click", () => {
        state.links = state.links.filter((link) => link.id !== item.id);
        if (editingLinkId === item.id) {
          resetLinkComposer();
        }
        saveState(state);
        renderHomeLinks();
        renderLinkEditor();
        renderSearchResults(searchInput?.value || "");
        toast("Link removed");
      });

      actions.append(editBtn, deleteBtn);
      li.append(meta, actions);
      editorList.appendChild(li);
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    const q = String(query || "").trim().toLowerCase();
    const matches = state.links.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
    );

    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = state.links.length ? "No matching links." : "No custom links added yet.";
      searchResults.replaceChildren(empty);
      return;
    }

    searchResults.replaceChildren(...matches.map(createLinkCard));
  }

  function renderGallery() {
    if (!galleryStrip) return;
    galleryStrip.innerHTML = "";

    state.media.gallery.forEach((src, index) => {
      const wrap = document.createElement("div");
      wrap.className = "gallery-item";

      const img = document.createElement("img");
      img.src = src;
      img.alt = `Uploaded gallery item ${index + 1}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "icon-btn icon-btn--danger";
      removeBtn.setAttribute("aria-label", `Remove gallery image ${index + 1}`);
      removeBtn.innerHTML = TRASH_ICON;
      removeBtn.addEventListener("click", () => {
        state.media.gallery.splice(index, 1);
        saveState(state);
        renderGallery();
        toast("Gallery image removed");
      });

      wrap.append(img, removeBtn);
      galleryStrip.appendChild(wrap);
    });

    galleryTrigger?.classList.toggle("is-active", state.media.gallery.length > 0);
    audioTrigger?.classList.toggle("is-active", Boolean(state.media.audioName));
    if (audioFileNameEl) {
      audioFileNameEl.textContent = state.media.audioName || "";
    }
  }

  function syncSettingsInputs() {
    if (themeSelect) themeSelect.value = state.settings.theme;
    if (toggleAsciiBg) toggleAsciiBg.checked = Boolean(state.settings.asciiBg);
    if (togglePhysics) togglePhysics.checked = Boolean(state.settings.physics);
    if (toggleMagnetic) toggleMagnetic.checked = Boolean(state.settings.magnetic);

    if (inputName) inputName.value = state.profile.name;
    if (inputHandle) inputHandle.value = state.profile.handle;
    if (inputBio) inputBio.value = state.profile.bio;
    if (inputStatus) inputStatus.value = state.profile.status || "Online";

    if (toggleContactBtn) toggleContactBtn.checked = Boolean(state.contact.enabled);
    if (contactChannelSelect) contactChannelSelect.value = state.contact.channel;
    if (contactValueInput) contactValueInput.value = state.contact.value;
  }

  function renderAll() {
    if (nameEl) nameEl.textContent = state.profile.name || "Untitled";
    if (handleEl) {
      const cleanHandle = (state.profile.handle || "").trim();
      handleEl.textContent = cleanHandle
        ? cleanHandle.startsWith("@")
          ? cleanHandle
          : `@${cleanHandle}`
        : "@handle";
    }
    if (bioEl) bioEl.textContent = state.profile.bio || "";
    if (viewsStatEl) viewsStatEl.textContent = String(state.profile.views ?? 0);
    if (statusStatEl) statusStatEl.textContent = state.profile.status || "Online";

    if (avatarEl && state.profile.avatar) {
      avatarEl.src = state.profile.avatar;
    }

    renderAsciiBackdrop(asciiBg, state.settings.asciiBg);
    renderContactButton();
    renderHomeLinks();
    renderLinkEditor();
        media.renderAll();
    renderSearchResults(searchInput?.value || "");
    syncSettingsInputs();
  }

  state.profile.views = Number(state.profile.views || 0) + 1;
  saveState(state);
/* ==========================================================================
   PCS — 3.brain.js (Part 3/3: Events, Media Uploads, Modals & Boot)
   ========================================================================== */
  streamAudioApplyBtn?.addEventListener("click", () => {
    media.setStreamUrl(streamAudioInput?.value || "");
  });

  streamAudioInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      media.setStreamUrl(streamAudioInput.value);
    }
  });

  avatarInput?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      state.profile.avatar = await readImageAsDataUrl(file);
      saveState(state);
      renderAll();
      toast("Avatar updated");
    } catch {
      toast("Could not load avatar");
    }
  });

  window.addEventListener("pagehide", () => {
    media.dispose?.();
  });


  // Share Link
  shareBtn?.addEventListener("click", async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      toast("Copy failed — share URL manually");
    }
  });

  // Add / Update Custom Link
  function clearLinkErrors() {
    newLinkTitle?.classList.remove("is-error");
    newLinkUrl?.classList.remove("is-error");
  }

  addLinkBtn?.addEventListener("click", () => {
    clearLinkErrors();
    const title = String(newLinkTitle?.value || "").trim();
    const normalized = normalizeUrl(newLinkUrl?.value || "");

    let valid = true;
    if (!title) {
      newLinkTitle?.classList.add("is-error");
      valid = false;
    }
    if (!normalized) {
      newLinkUrl?.classList.add("is-error");
      valid = false;
    }
    if (!valid) {
      toast("Enter both a link name and URL");
      return;
    }

    if (editingLinkId) {
      state.links = state.links.map((item) =>
        item.id === editingLinkId ? { ...item, title, url: normalized } : item
      );
      resetLinkComposer();
      toast("Link updated");
    } else {
      state.links.push({
        id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title,
        url: normalized,
      });
      resetLinkComposer();
      toast("Link added");
    }

    saveState(state);
    renderHomeLinks();
    renderLinkEditor();
    renderSearchResults(searchInput?.value || "");
  });

  // Save Settings Form
  settingsForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    state.settings = {
      theme: themeSelect?.value || "obsidian-dark",
      asciiBg: Boolean(toggleAsciiBg?.checked),
      physics: Boolean(togglePhysics?.checked),
      magnetic: Boolean(toggleMagnetic?.checked),
    };
    state.profile = {
      ...state.profile,
      name: String(inputName?.value || "").trim() || "b_xesion",
      handle: String(inputHandle?.value || "").trim() || "@ob_xesion",
      bio: String(inputBio?.value || "").trim(),
      status: String(inputStatus?.value || "").trim() || "Online",
    };
    state.contact = {
      enabled: Boolean(toggleContactBtn?.checked),
      channel: contactChannelSelect?.value || "email",
      value: String(contactValueInput?.value || "").trim(),
    };

    saveState(state);
    renderAll();
    toast("Changes saved");
  });

  // Search Filtering
  searchInput?.addEventListener("input", (event) => {
    renderSearchResults(event.target.value);
  });

  // Media Uploads
  avatarInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profile.avatar = String(reader.result || "");
      saveState(state);
      renderAll();
      toast("Avatar updated");
    };
    reader.readAsDataURL(file);
  });

  audioInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (activeAudioObjectUrl) {
      URL.revokeObjectURL(activeAudioObjectUrl);
    }
    activeAudioObjectUrl = URL.createObjectURL(file);
    state.media.audioName = file.name;
    state.media.audioUrl = activeAudioObjectUrl;
    saveState(state);
    audioTrigger?.classList.add("is-active");
    if (audioFileNameEl) {
      audioFileNameEl.textContent = file.name;
    }
    toast(`Audio selected: ${file.name}`);
  });

  galleryInput?.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.readAsDataURL(file);
          })
      )
    ).then((urls) => {
      state.media.gallery = [...state.media.gallery, ...urls.filter(Boolean)].slice(0, 12);
      saveState(state);
      renderGallery();
      toast(`Added ${urls.length} gallery image${urls.length === 1 ? "" : "s"}`);
    });
  });

  // Modals
  const MODAL_COPY = {
    privacy: "Profile data and custom links are stored locally in your browser unless you wire an external backend.",
    terms: "Personal portfolio space module. You are responsible for the links and media you publish.",
    more: "Additional PCS modules and persona tools are built on this same modular layout.",
  };

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.modal;
      if (modalTitle) modalTitle.textContent = btn.textContent || "Details";
      if (modalBody) modalBody.textContent = MODAL_COPY[key] || "";
      modal?.showModal();
    });
  });

  modalCloseBtn?.addEventListener("click", () => modal?.close());
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", initApp);

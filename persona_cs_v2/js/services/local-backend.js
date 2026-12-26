import { BackendAdapter } from "./backend.js";

const DB_NAME = "persona-cs-preview-v3";
const DB_VERSION = 1;
const STORE = "profiles";
const PROFILE_ID = "local-preview";
const LEGACY_KEY = "pcs_v2_profile";

const DEFAULT_PROFILE = {
  id: PROFILE_ID,
  name: "Persona Space",
  handle: "persona",
  bio: "A small space for your identity, links, and interests.",
  status: "Available",
  theme: "obsidian",
  contact: { enabled: false, type: "instagram", value: "" },
  links: [],
  avatarUrl: "",
  asciiPortraitUrl: "",
  featureDescription: "",
  ambient: { dragon: true, dragonAura: false, goldfish: false, goldfishAura: false, butterflies: false, smoke: "med", ripples: true, blackBackground: true },
  videoUrl: "",
  videoBlob: null,
  musicMode: "upload",
  musicVisualStyle: "vinyl",
  musicUrl: "",
  audioUrl: "",
  audioBlob: null,
  updatedAt: null
};

function cloneProfile(profile) {
  const { gallery, asciiEnabled, portraitUrl, ...current } = profile || {};
  return {
    ...current,
    avatarUrl: profile?.avatarUrl || portraitUrl || "",
    asciiPortraitUrl: profile?.asciiPortraitUrl || portraitUrl || "",
    featureDescription: profile?.featureDescription || "",
    ambient: { ...DEFAULT_PROFILE.ambient, ...(profile?.ambient || {}), blackBackground: true },
    contact: { ...DEFAULT_PROFILE.contact, ...(profile?.contact || {}) },
    links: Array.isArray(profile?.links) ? profile.links.map(item => ({ ...item })) : []
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("This browser does not support local profile storage."));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Could not open profile storage in this browser."));
    request.onblocked = () => reject(new Error("Profile storage is busy in another tab. Close other Persona CS tabs and try again."));
  });
}

async function readStoredProfile() {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE, "readonly").objectStore(STORE).get(PROFILE_ID);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(new Error("Could not read the saved profile."));
    });
  } finally { db.close(); }
}

async function writeStoredProfile(profile) {
  const db = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(profile);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(new Error("Could not save the profile. Browser storage may be full."));
      tx.onabort = () => reject(new Error("Profile saving was cancelled by the browser."));
    });
  } finally { db.close(); }
}

async function removeStoredProfile() {
  const db = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(PROFILE_ID);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(new Error("Could not clear the profile."));
      tx.onabort = () => reject(new Error("Clearing the profile was cancelled by the browser."));
    });
  } finally { db.close(); }
}

function migrateLegacyProfile() {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const old = JSON.parse(raw);
    const musicUrl = String(old.musicUrl || "");
    const spotify = isSpotifyUrl(musicUrl);
    return {
      ...DEFAULT_PROFILE,
      ...old,
      id: PROFILE_ID,
      avatarUrl: old.avatarUrl || old.portraitUrl || "",
      asciiPortraitUrl: old.asciiPortraitUrl || old.portraitUrl || "",
      featureDescription: old.featureDescription || "",
      contact: { ...DEFAULT_PROFILE.contact, ...(old.contact || {}) },
      links: Array.isArray(old.links) ? old.links : [],
      musicMode: spotify ? "spotify" : "upload",
      musicVisualStyle: ["vinyl", "cd", "speaker"].includes(old.musicVisualStyle) ? old.musicVisualStyle : "vinyl",
      musicUrl: spotify ? musicUrl : "",
      audioUrl: "",
      audioBlob: null,
      videoUrl: old.videoUrl || "",
      videoBlob: null
    };
  } catch { return null; }
}

function isSpotifyUrl(raw) {
  try {
    const url = new URL(raw);
    return url.hostname === "open.spotify.com" && /\/(track|album|playlist)\/[A-Za-z0-9]+/.test(url.pathname);
  } catch { return false; }
}

export class LocalBackend extends BackendAdapter {
  async getProfile(handle) {
    let profile = await readStoredProfile();
    if (!profile) {
      profile = cloneProfile(migrateLegacyProfile() || DEFAULT_PROFILE);
      await writeStoredProfile(profile);
      try { localStorage.removeItem(LEGACY_KEY); } catch { /* Legacy cleanup is best-effort. */ }
    }
    const normalized = cloneProfile({ ...DEFAULT_PROFILE, ...profile });
    if (handle && handle.replace(/^@/, "").toLowerCase() !== normalized.handle.toLowerCase()) return null;
    return normalized;
  }

  async saveProfile(patch) {
    const current = await this.getProfile();
    const next = cloneProfile({
      ...current,
      ...patch,
      contact: { ...current.contact, ...(patch.contact || {}) },
      ambient: { ...current.ambient, ...(patch.ambient || {}), blackBackground: true },
      links: Array.isArray(patch.links) ? patch.links : current.links,
      updatedAt: new Date().toISOString()
    });
    await writeStoredProfile(next);
    return cloneProfile(next);
  }

  async clearProfile() {
    await removeStoredProfile();
    try { localStorage.removeItem(LEGACY_KEY); } catch { /* Ignore old-browser cleanup errors. */ }
    return cloneProfile(DEFAULT_PROFILE);
  }

  async searchProfiles(query) {
    const profile = await this.getProfile();
    const q = String(query || "").toLowerCase();
    return [profile].filter(item => !q || [item.name, item.handle, item.bio].some(value => String(value || "").toLowerCase().includes(q)));
  }

  async uploadMedia(file, kind) {
    if (!file) throw new Error("Choose a file first.");
    if (kind === "ascii" || kind === "avatar") {
      if (!file.type.startsWith("image/")) throw new Error("Choose a PNG, JPG, WebP, or GIF image.");
      if (file.size > 20 * 1024 * 1024) throw new Error("Images must be 20 MB or smaller in this preview.");
      return kind === "ascii" ? compressPortrait(file) : compressAvatar(file);
    }
    if (kind === "audio") {
      if (!file.type.startsWith("audio/")) throw new Error("Choose an audio file.");
      if (file.size > 20 * 1024 * 1024) throw new Error("Audio files must be 20 MB or smaller in this preview.");
      return file;
    }
    if (kind === "video") {
      if (!(file.type === "video/mp4" || file.type === "video/webm")) throw new Error("Choose an MP4 or WebM video.");
      if (file.size > 40 * 1024 * 1024) throw new Error("Videos must be 40 MB or smaller in this preview.");
      return file;
    }
    throw new Error("Unsupported media type.");
  }

  async signIn() { throw new Error("Online accounts are not connected in preview mode."); }
  async signOut() { return true; }
}

function compressPortrait(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("The selected image could not be opened.")); };
    image.onload = () => {
      const targetWidth = 900;
      const targetHeight = 1980;
      const sourceRatio = image.width / image.height;
      const targetRatio = targetWidth / targetHeight;
      let sx = 0, sy = 0, sw = image.width, sh = image.height;
      if (sourceRatio > targetRatio) {
        sw = image.height * targetRatio;
        sx = (image.width - sw) / 2;
      } else {
        sh = image.width / targetRatio;
        sy = (image.height - sh) / 2;
      }
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const context = canvas.getContext("2d");
      if (!context) { URL.revokeObjectURL(objectUrl); return reject(new Error("Image processing is unavailable in this browser.")); }
      context.drawImage(image, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error("Could not prepare the portrait image."));
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read the prepared portrait image."));
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(blob);
      }, "image/webp", 0.88);
    };
    image.src = objectUrl;
  });
}

function compressAvatar(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("The selected profile picture could not be opened.")); };
    image.onload = () => {
      const size = 900;
      const side = Math.min(image.width, image.height);
      const sx = (image.width - side) / 2, sy = (image.height - side) / 2;
      const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) { URL.revokeObjectURL(objectUrl); return reject(new Error("Image processing is unavailable in this browser.")); }
      context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error("Could not prepare the profile picture."));
        const reader = new FileReader(); reader.onerror = () => reject(new Error("Could not read the prepared profile picture."));
        reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(blob);
      }, "image/webp", .9);
    };
    image.src = objectUrl;
  });
}

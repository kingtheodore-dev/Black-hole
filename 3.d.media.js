/* ==========================================================================
   PCS — 3.d.media.js (ES Module: Audio, Streaming Embeds & Gallery Engine)
   ========================================================================== */

export const MAX_GALLERY_ITEMS = 12;

function isSafeHttpUrl(raw) {
  try {
    const parsed = new URL(String(raw || "").trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseStreamingUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    return { provider: "none", embedUrl: "", externalUrl: "" };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (!isSafeHttpUrl(candidate)) {
    return { provider: "invalid", embedUrl: "", externalUrl: "" };
  }

  const url = new URL(candidate);
  const host = url.hostname.replace(/^www\./i, "").toLowerCase();

  // Spotify: open.spotify.com/(track|album|playlist|episode)/<id>
  if (host === "open.spotify.com" || host === "play.spotify.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const embedIdx = parts[0]?.startsWith("intl-") ? 1 : 0;
    const kind = parts[embedIdx];
    const id = parts[embedIdx + 1];
    if (["track", "album", "playlist", "episode", "show"].includes(kind) && id) {
      return {
        provider: "spotify",
        embedUrl: `https://open.spotify.com/embed/${kind}/${encodeURIComponent(id)}`,
        externalUrl: url.toString(),
      };
    }
    return { provider: "spotify", embedUrl: "", externalUrl: url.toString() };
  }

  // YouTube / YouTube Music
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return {
      provider: "youtube",
      embedUrl: id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : "",
      externalUrl: url.toString(),
    };
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const videoId = url.searchParams.get("v");
    const listId = url.searchParams.get("list");
    let embedUrl = "";
    if (videoId) {
      embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
    } else if (listId) {
      embedUrl = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`;
    }
    return { provider: "youtube", embedUrl, externalUrl: url.toString() };
  }

  // SoundCloud (direct playback via iframe isn't deterministic without oEmbed fetch)
  if (host === "soundcloud.com" || host === "m.soundcloud.com") {
    return { provider: "soundcloud", embedUrl: "", externalUrl: url.toString() };
  }

  return { provider: "link", embedUrl: "", externalUrl: url.toString() };
}

export function readImageAsDataUrl(file, { maxSize = 720, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Unsupported image file"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
        if (scale === 1 && dataUrl.length < 400_000) {
          resolve(dataUrl);
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function createMediaController({ state, onSave, onToast, elements = {} }) {
  const {
    audioInput,
    audioTrigger,
    audioFileNameEl,
    streamInput,
    audioPlayerHost,
    playToggleBtn,
    galleryInput,
    galleryTrigger,
    galleryStrip,
    trashIconSvg = "",
  } = elements;

  const audioEl = new Audio();
  audioEl.preload = "metadata";
  let activeObjectUrl = null;

  function ensureMediaShape() {
    state.media = {
      source: "none", // "none" | "upload" | "stream"
      audioName: "",
      audioUrl: "",
      streamUrl: "",
      gallery: [],
      ...(state.media || {}),
    };
    if (!Array.isArray(state.media.gallery)) {
      state.media.gallery = [];
    }
  }

  function revokeObjectUrl() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function syncPlayButton() {
    if (!playToggleBtn) return;
    const isPlaying = !audioEl.paused && !audioEl.ended;
    playToggleBtn.classList.toggle("is-playing", isPlaying);
    playToggleBtn.textContent = isPlaying ? "Pause" : "Play";
  }

  function renderAudioPlayer() {
    ensureMediaShape();
    const { source, audioName, streamUrl } = state.media;

    audioTrigger?.classList.toggle("is-active", source === "upload" && Boolean(audioName));
    if (audioFileNameEl) {
      audioFileNameEl.textContent = source === "upload" ? audioName || "" : "";
    }
    if (streamInput && document.activeElement !== streamInput) {
      streamInput.value = streamUrl || "";
    }

    if (!audioPlayerHost) return;
    audioPlayerHost.innerHTML = "";

    if (source === "upload") {
      if (activeObjectUrl && audioEl.src !== activeObjectUrl) {
        audioEl.src = activeObjectUrl;
      }
      const note = document.createElement("p");
      note.className = "media-status";
      note.textContent = activeObjectUrl
        ? `Local track ready: ${audioName || "Audio file"}`
        : `Saved track "${audioName || "Audio file"}" — pick it from device storage to play again.`;
      audioPlayerHost.appendChild(note);
      syncPlayButton();
      return;
    }

    if (source === "stream" && streamUrl) {
      const parsed = parseStreamingUrl(streamUrl);
      if (parsed.embedUrl) {
        const iframe = document.createElement("iframe");
        iframe.src = parsed.embedUrl;
        iframe.loading = "lazy";
        iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        iframe.className = "media-embed";
        audioPlayerHost.appendChild(iframe);
      }
      if (parsed.externalUrl) {
        const link = document.createElement("a");
        link.href = parsed.externalUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "btn btn-secondary";
        link.textContent = `Open in ${parsed.provider === "none" ? "player" : parsed.provider}`;
        audioPlayerHost.appendChild(link);
      }
    }

    syncPlayButton();
  }

  function renderGallery() {
    ensureMediaShape();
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
      if (trashIconSvg) {
        removeBtn.innerHTML = trashIconSvg;
      } else {
        removeBtn.textContent = "x";
      }
      removeBtn.addEventListener("click", () => {
        state.media.gallery.splice(index, 1);
        onSave?.();
        renderGallery();
        onToast?.("Gallery image removed");
      });

      wrap.append(img, removeBtn);
      galleryStrip.appendChild(wrap);
    });

    galleryTrigger?.classList.toggle("is-active", state.media.gallery.length > 0);
  }

  async function setUploadedAudioFile(file) {
    if (!file) return;
    ensureMediaShape();
    revokeObjectUrl();

    activeObjectUrl = URL.createObjectURL(file);
    state.media.source = "upload";
    state.media.audioName = file.name;
    state.media.audioUrl = "";
    state.media.streamUrl = "";

    audioEl.src = activeObjectUrl;
    onSave?.();
    renderAudioPlayer();

    try {
      await audioEl.play();
    } catch {
      // Autoplay may be blocked until user clicks Play
    }
    syncPlayButton();
    onToast?.(`Audio loaded: ${file.name}`);
  }

  function setStreamUrl(rawUrl) {
    ensureMediaShape();
    const parsed = parseStreamingUrl(rawUrl);
    if (parsed.provider === "invalid") {
      onToast?.("Enter a valid http(s) streaming URL");
      return false;
    }

    audioEl.pause();
    revokeObjectUrl();

    state.media.source = parsed.externalUrl ? "stream" : "none";
    state.media.streamUrl = parsed.externalUrl;
    state.media.audioName = "";
    state.media.audioUrl = "";

    onSave?.();
    renderAudioPlayer();
    onToast?.(parsed.externalUrl ? "Streaming link updated" : "Streaming link cleared");
    return true;
  }

  async function togglePlayback() {
    ensureMediaShape();
    if (state.media.source !== "upload" || !activeObjectUrl) {
      onToast?.("Select a local audio file first");
      return;
    }
    if (audioEl.paused) {
      try {
        await audioEl.play();
      } catch {
        onToast?.("Playback blocked by browser");
      }
    } else {
      audioEl.pause();
    }
    syncPlayButton();
  }

  async function addGalleryFiles(fileList) {
    ensureMediaShape();
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const settled = await Promise.allSettled(files.map((f) => readImageAsDataUrl(f)));
    const added = settled
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => r.value);

    if (!added.length) {
      onToast?.("No valid images selected");
      return;
    }

    state.media.gallery = [...state.media.gallery, ...added].slice(0, MAX_GALLERY_ITEMS);
    onSave?.();
    renderGallery();
    onToast?.(`Added ${added.length} gallery image${added.length === 1 ? "" : "s"}`);
  }

  // Wire media DOM listeners
  audioInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) setUploadedAudioFile(file);
    event.target.value = "";
  });

  playToggleBtn?.addEventListener("click", () => {
    togglePlayback();
  });

  audioEl.addEventListener("play", syncPlayButton);
  audioEl.addEventListener("pause", syncPlayButton);
  audioEl.addEventListener("ended", syncPlayButton);

  galleryInput?.addEventListener("change", (event) => {
    addGalleryFiles(event.target.files);
    event.target.value = "";
  });

  return {
    renderAudioPlayer,
    renderGallery,
    renderAll() {
      renderAudioPlayer();
      renderGallery();
    },
    setUploadedAudioFile,
    setStreamUrl,
    togglePlayback,
    addGalleryFiles,
    destroy() {
      audioEl.pause();
      revokeObjectUrl();
    },
  };
}

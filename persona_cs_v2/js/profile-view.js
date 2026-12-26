const $ = id => document.getElementById(id);

export function renderProfile(profile, media = {}) {
  $("display-name").textContent = profile.name || "Persona Space";
  $("handle").textContent = `@${profile.handle || "persona"}`;
  $("bio").textContent = profile.bio || "";
  $("avatar").src = profile.avatarUrl || makeAvatar(profile.name);
  $("profile-status").textContent = profile.status || "Available";
  $("link-count").textContent = String((profile.links || []).length);

  const linksHost = $("public-links");
  linksHost.replaceChildren();
  for (const item of profile.links || []) {
    const link = document.createElement("a");
    link.className = "link-card";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.title;
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    link.append(arrow);
    linksHost.append(link);
  }
  $("empty-links").classList.toggle("hidden", Boolean(profile.links?.length));

  $("portrait-section").classList.toggle("hidden", !profile.asciiPortraitUrl);
  const description = String(profile.featureDescription || "").trim();
  $("feature-description").textContent = description;
  $("description-section").classList.toggle("hidden", !description);
  const musicToggle = $("music-toggle");
  const hasMusic = profile.musicMode === "spotify" ? Boolean(profile.musicUrl) : Boolean(profile.audioBlob || profile.audioUrl);
  musicToggle.classList.toggle("hidden", !hasMusic);
  musicToggle.dataset.style = profile.musicVisualStyle || "vinyl";
  musicToggle.setAttribute("aria-label", profile.musicMode === "spotify" ? "Open Spotify player" : "Play profile music");
  musicToggle.title = profile.musicMode === "spotify" ? "Open Spotify player" : "Play profile music";

  renderVideo(profile, media.videoUrl);
  renderContact(profile.contact);
}

function renderVideo(profile, uploadedVideoUrl) {
  const host = $("public-video");
  host.replaceChildren();
  let source = uploadedVideoUrl || "";
  if (profile.videoBlob && !source) source = URL.createObjectURL(profile.videoBlob);
  if (!source) source = directVideoUrl(profile.videoUrl);
  if (source) {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = source;
    host.append(video);
    $("video-section").classList.remove("hidden");
    return;
  }
  const embed = videoEmbed(profile.videoUrl);
  if (embed) {
    const frame = document.createElement("iframe");
    frame.src = embed;
    frame.title = "Profile video presentation";
    frame.loading = "lazy";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    host.append(frame);
    $("video-section").classList.remove("hidden");
  } else {
    $("video-section").classList.add("hidden");
  }
}

function videoEmbed(raw) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.hostname === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : "";
    }
    if (url.hostname === "youtube.com" || url.hostname.endsWith(".youtube.com")) {
      const id = url.searchParams.get("v") || url.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : "";
    }
    if (url.hostname === "vimeo.com" || url.hostname.endsWith(".vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return /^\d+$/.test(id || "") ? `https://player.vimeo.com/video/${id}` : "";
    }
  } catch { return ""; }
  return "";
}

function directVideoUrl(raw) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) && /\.(mp4|webm)$/i.test(url.pathname) ? url.href : "";
  } catch { return ""; }
}

function renderContact(contact) {
  const button = $("contact-btn");
  const href = contactHref(contact);
  button.classList.toggle("hidden", !href);
  if (!href) return;
  button.href = href;
  button.textContent = "Contact";
  button.target = href.startsWith("http") ? "_blank" : "_self";
  button.rel = "noopener noreferrer";
}

function contactHref(contact) {
  if (!contact?.enabled || !contact.value) return "";
  if (contact.type === "email") return /^\S+@\S+\.\S+$/.test(contact.value) ? `mailto:${contact.value}` : "";
  if (contact.type === "website") return safeWebUrl(contact.value);
  if (contact.type === "instagram") {
    const username = contact.value.replace(/^@/, "");
    return /^[A-Za-z0-9._]{1,30}$/.test(username) ? `https://instagram.com/${username}` : "";
  }
  if (contact.type === "whatsapp") {
    const number = contact.value.replace(/[^0-9]/g, "");
    return number.length >= 7 && number.length <= 15 ? `https://wa.me/${number}` : "";
  }
  return "";
}

function safeWebUrl(raw) {
  try { const url = new URL(raw); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}

function makeAvatar(name) {
  const initials = String(name || "P").trim().slice(0, 2).toUpperCase().replace(/[<>&]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#282832"/><text x="50" y="58" text-anchor="middle" font-size="34" fill="#eee" font-family="Arial">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

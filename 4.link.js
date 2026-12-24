(() => {
  const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

  function normalizeUrl(rawUrl) {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";
    const withScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    try {
      const parsed = new URL(withScheme);
      return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function sanitizeLinks(links) {
    if (!Array.isArray(links)) return [];
    return links
      .map((item) => ({
        label: String(item?.label || "").trim().slice(0, 60),
        url: normalizeUrl(item?.url),
      }))
      .filter((item) => item.label && item.url);
  }

  function renderProfileLinks(containerId, links) {
    const container = document.getElementById(containerId || "profileLinks");
    if (!container) return;

    const cleanLinks = sanitizeLinks(links);
    container.innerHTML = "";
    container.classList.add("links-grid");

    for (const link of cleanLinks) {
      const anchor = document.createElement("a");
      anchor.className = "link-chip";
      anchor.href = link.url;
      anchor.textContent = link.label;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      container.appendChild(anchor);
    }
  }

  function createBuilderRow(link = { label: "", url: "" }) {
    const row = document.createElement("div");
    row.className = "link-item";

    const labelInput = document.createElement("input");
    labelInput.type = "text";
    labelInput.className = "form-control link-label-input";
    labelInput.placeholder = "Label (e.g. GitHub)";
    labelInput.value = link.label || "";

    const urlInput = document.createElement("input");
    urlInput.type = "url";
    urlInput.className = "form-control link-url-input";
    urlInput.placeholder = "https://example.com";
    urlInput.value = link.url || "";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "mini-del";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", () => row.remove());

    row.append(labelInput, urlInput, delBtn);
    return row;
  }

  function renderLinksBuilder(containerId, links = []) {
    const container = document.getElementById(containerId || "linksBuilderStack");
    if (!container) return;
    container.innerHTML = "";
    sanitizeLinks(links).forEach((link) => {
      container.appendChild(createBuilderRow(link));
    });
  }

  function collectLinksFromBuilder(containerId) {
    const container = document.getElementById(containerId || "linksBuilderStack");
    if (!container) return [];

    const rows = Array.from(container.querySelectorAll(".link-item"));
    return sanitizeLinks(
      rows.map((row) => ({
        label: row.querySelector(".link-label-input")?.value,
        url: row.querySelector(".link-url-input")?.value,
      }))
    );
  }

  window.addLinkBuilderRow = function addLinkBuilderRow(link) {
    const container = document.getElementById("linksBuilderStack");
    if (!container) return;
    container.appendChild(createBuilderRow(link));
  };

  window.PersonaLinks = {
    normalizeUrl,
    sanitizeLinks,
    renderProfileLinks,
    renderLinksBuilder,
    collectLinksFromBuilder,
  };
})();

(() => {
  const CANVAS_ID = "asciiCanvas";
  const STAGE_SELECTOR = ".ascii-bg-stage";

  // High-density ramp: dense symbols -> uppercase -> lowercase -> digits -> punctuation -> sparse
  const CHAR_RAMP =
    "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ";

  const state = {
    sourceImg: null,
    gridCols: 0,
    gridRows: 0,
    cells: [],
    rafId: null,
    time: 0,
    lastFrame: 0,
    targetFps: 30,
    hoverX: 0.5,
    hoverY: 0.5,
    pointerActive: false,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };

  // Offscreen buffer used to sample uploaded portraits or fallback artwork
  const sampleCanvas = document.createElement("canvas");
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  function getStage() {
    return document.querySelector(STAGE_SELECTOR) || document.getElementById("asciiBgStage");
  }

  function getThemePalette() {
    const stage = getStage();
    const styles = getComputedStyle(stage || document.documentElement);
    return {
      bg: styles.getPropertyValue("--bg").trim() || "#080f1d",
      text: styles.getPropertyValue("--text").trim() || "#edf2fa",
      muted: styles.getPropertyValue("--muted").trim() || "#8797ad",
      accent: styles.getPropertyValue("--accent").trim() || "#7899c8",
    };
  }

  function drawFallbackPortrait(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#7b8794");
    grad.addColorStop(1, "#0b0f17");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Head & shoulders silhouette for immediate visual depth
    ctx.fillStyle = "#d9e2ec";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.36, w * 0.16, h * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.86, w * 0.34, h * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  function rebuildGrid(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(1, Math.floor(rect.width));
    const cssH = Math.max(1, Math.floor(rect.height));

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);

    // Higher pixel/character density than classic 10-14px ASCII
    const cellW = 7;
    const cellH = 9;
    const cols = Math.max(24, Math.floor(cssW / cellW));
    const rows = Math.max(12, Math.floor(cssH / cellH));

    sampleCanvas.width = cols;
    sampleCanvas.height = rows;

    if (state.sourceImg && state.sourceImg.complete && state.sourceImg.naturalWidth > 0) {
      const imgRatio = state.sourceImg.naturalWidth / state.sourceImg.naturalHeight;
      const boxRatio = cols / rows;
      let drawW = cols;
      let drawH = rows;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > boxRatio) {
        drawH = rows;
        drawW = rows * imgRatio;
        offsetX = (cols - drawW) * 0.5;
      } else {
        drawW = cols;
        drawH = cols / imgRatio;
        offsetY = (rows - drawH) * 0.5;
      }
      sampleCtx.clearRect(0, 0, cols, rows);
      sampleCtx.drawImage(state.sourceImg, offsetX, offsetY, drawW, drawH);
    } else {
      drawFallbackPortrait(sampleCtx, cols, rows);
    }

    const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
    const cells = new Array(cols * rows);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const r = pixels[idx];
        const g = pixels[idx + 1];
        const b = pixels[idx + 2];
        const a = pixels[idx + 3] / 255;
        const lum = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
        const jitter = ((x * 374761393 + y * 668265263) >>> 0) % 1000 / 1000;

        cells[y * cols + x] = {
          x,
          y,
          lum,
          jitter,
        };
      }
    }

    state.gridCols = cols;
    state.gridRows = rows;
    state.cells = cells;
    state.cellW = cssW / cols;
    state.cellH = cssH / rows;
    state.dpr = dpr;
    state.cssW = cssW;
    state.cssH = cssH;
  }

  function renderFrame(now) {
    const canvas = document.getElementById(CANVAS_ID);
    if (!canvas) return;

    const stage = getStage();
    if (stage && !stage.classList.contains("revealed")) {
      stage.classList.add("revealed");
    }

    if (!state.cells.length || canvas.width === 0) {
      rebuildGrid(canvas);
    }

    const dt = state.lastFrame ? Math.min((now - state.lastFrame) / 1000, 0.1) : 0.016;
    const minInterval = 1000 / state.targetFps;

    if (!state.reducedMotion && state.lastFrame && now - state.lastFrame < minInterval) {
      state.rafId = requestAnimationFrame(renderFrame);
      return;
    }

    state.lastFrame = now;
    if (!state.reducedMotion) {
      state.time += dt;
    }

    const ctx = canvas.getContext("2d");
    const palette = getThemePalette();
    const { gridCols: cols, gridRows: rows, cells, cellW, cellH, dpr, cssW, cssH, time } = state;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const fontSize = Math.max(6, Math.min(cellW * 1.15, cellH * 1.05));
    ctx.font = `600 ${fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textBaseline = "top";

    const rampLen = CHAR_RAMP.length - 1;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const nx = cell.x / Math.max(1, cols - 1);
      const ny = cell.y / Math.max(1, rows - 1);

      // Subtle animated wave + pointer ripple
      const wave =
        Math.sin(nx * 9.0 + time * 1.8 + cell.jitter * 2.0) * 0.06 +
        Math.cos(ny * 7.0 - time * 1.3) * 0.05;

      const dx = nx - state.hoverX;
      const dy = ny - state.hoverY;
      const dist = Math.hypot(dx, dy);
      const ripple = state.pointerActive
        ? Math.exp(-dist * 9.0) * Math.sin(dist * 28.0 - time * 8.0) * 0.14
        : 0;

      const energy = Math.max(0, Math.min(1, cell.lum + wave + ripple));
      const charIndex = Math.min(rampLen, Math.floor((1 - energy) * rampLen));
      const ch = CHAR_RAMP[charIndex];

      if (ch === " ") continue;

      if (energy > 0.78) {
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = 0.92;
      } else if (energy > 0.42) {
        ctx.fillStyle = palette.text;
        ctx.globalAlpha = 0.55 + energy * 0.4;
      } else {
        ctx.fillStyle = palette.muted;
        ctx.globalAlpha = 0.25 + energy * 0.5;
      }

      ctx.fillText(ch, cell.x * cellW, cell.y * cellH);
    }

    ctx.restore();

    if (!state.reducedMotion) {
      state.rafId = requestAnimationFrame(renderFrame);
    }
  }

  function setAsciiSourceFromUrl(url) {
    if (!url) {
      state.sourceImg = null;
      const canvas = document.getElementById(CANVAS_ID);
      if (canvas) rebuildGrid(canvas);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      state.sourceImg = img;
      const canvas = document.getElementById(CANVAS_ID);
      if (canvas) rebuildGrid(canvas);
    };
    img.src = url;
  }

  function bindEvents() {
    window.addEventListener("resize", () => {
      const canvas = document.getElementById(CANVAS_ID);
      if (canvas) rebuildGrid(canvas);
    });

    const stage = getStage();
    if (stage) {
      stage.addEventListener("pointermove", (e) => {
        const rect = stage.getBoundingClientRect();
        state.hoverX = (e.clientX - rect.left) / Math.max(1, rect.width);
        state.hoverY = (e.clientY - rect.top) / Math.max(1, rect.height);
        state.pointerActive = true;
      });
      stage.addEventListener("pointerleave", () => {
        state.pointerActive = false;
      });
    }

    // Re-render when theme attributes change on <html> or <body>
    const observer = new MutationObserver(() => {
      if (state.reducedMotion) {
        renderFrame(performance.now());
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // Expose lightweight hooks for your media/editor scripts
  window.PersonaAscii = {
    setSourceUrl: setAsciiSourceFromUrl,
    refresh: () => {
      const canvas = document.getElementById(CANVAS_ID);
      if (canvas) rebuildGrid(canvas);
      renderFrame(performance.now());
    },
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    const canvas = document.getElementById(CANVAS_ID);
    if (canvas) {
      rebuildGrid(canvas);
      state.rafId = requestAnimationFrame(renderFrame);
    }
  });
})();

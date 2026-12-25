/* ==========================================================================
   PCS — PERSONA CUSTOMIZED SITE (7.ascii.js)
   Transparent "naked" processing layer: animated ASCII matrix canvas,
   scroll/pointer drift, theme-aware color lookup, and raw text view toggle.
   ========================================================================== */

(function () {
  const GLYPHS = " .:-=+*#%@01/\\|<>[]{}~";

  class AsciiEngine {
    constructor() {
      this.canvas = document.getElementById("asciiCanvas");
      this.rawEl = document.getElementById("asciiRawOutput");
      this.stageEl = document.getElementById("asciiBgStage");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

      this.enabled = true;
      this.rawMode = false;
      this.rafId = null;
      this.tick = 0;
      this.scrollOffset = 0;
      this.pointer = { x: 0.5, y: 0.5 };
      this.cols = 0;
      this.rows = 0;
      this.cellW = 12;
      this.cellH = 16;
      this.color = "#141416";

      this._bindEvents();
      this.resize();
      this.syncThemeColor();
    }

    _bindEvents() {
      window.addEventListener("resize", () => this.resize(), { passive: true });
      window.addEventListener(
        "scroll",
        () => {
          this.scrollOffset = window.scrollY || window.pageYOffset || 0;
        },
        { passive: true }
      );
      window.addEventListener(
        "pointermove",
        (e) => {
          const w = window.innerWidth || 1;
          const h = window.innerHeight || 1;
          this.pointer.x = Math.min(1, Math.max(0, e.clientX / w));
          this.pointer.y = Math.min(1, Math.max(0, e.clientY / h));
        },
        { passive: true }
      );
      window.addEventListener("pcs:theme-change", () => this.syncThemeColor());
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;

      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);
      this.canvas.style.width = width + "px";
      this.canvas.style.height = height + "px";

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.cols = Math.max(24, Math.ceil(width / this.cellW));
      this.rows = Math.max(16, Math.ceil(height / this.cellH));
    }

    syncThemeColor() {
      const styles = getComputedStyle(document.documentElement);
      const tokenColor = styles.getPropertyValue("--ascii-color").trim();
      if (tokenColor) {
        this.color = tokenColor;
      }
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (this.stageEl) {
        this.stageEl.classList.toggle("hidden", !this.enabled);
      }
      if (this.enabled) {
        this.start();
      } else {
        this.stop();
      }
    }

    setRawMode(raw) {
      this.rawMode = Boolean(raw);
      if (this.canvas) {
        this.canvas.classList.toggle("hidden", this.rawMode);
      }
      if (this.rawEl) {
        this.rawEl.classList.toggle("hidden", !this.rawMode);
      }
    }

    toggleRawMode() {
      this.setRawMode(!this.rawMode);
      return this.rawMode;
    }

    _sampleChar(x, y, t, scrollShift) {
      const nx = x * 0.085;
      const ny = (y + scrollShift) * 0.11;
      const dx = x / Math.max(1, this.cols) - this.pointer.x;
      const dy = y / Math.max(1, this.rows) - this.pointer.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const wave =
        Math.sin(nx + t * 0.035) * 0.45 +
        Math.cos(ny - t * 0.025) * 0.35 +
        Math.sin(dist * 14 - t * 0.06) * 0.25;

      const normalized = Math.max(0, Math.min(0.999, (wave + 1.05) / 2.1));
      const idx = Math.floor(normalized * GLYPHS.length);
      return GLYPHS[idx];
    }

    _renderFrame() {
      if (!this.enabled) return;

      this.tick += 1;
      const scrollShift = this.scrollOffset * 0.04;

      if (this.rawMode && this.rawEl) {
        const previewCols = Math.min(this.cols, 110);
        const previewRows = Math.min(this.rows, 46);
        const lines = [];
        for (let y = 0; y < previewRows; y++) {
          let row = "";
          for (let x = 0; x < previewCols; x++) {
            row += this._sampleChar(x, y, this.tick, scrollShift);
          }
          lines.push(row);
        }
        this.rawEl.textContent = lines.join("\n");
      } else if (this.ctx) {
        const width = window.innerWidth || 1;
        const height = window.innerHeight || 1;
        this.ctx.clearRect(0, 0, width, height);
        this.ctx.font = `600 ${this.cellW}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
        this.ctx.textBaseline = "top";
        this.ctx.fillStyle = this.color;

        for (let y = 0; y < this.rows; y++) {
          const py = y * this.cellH;
          for (let x = 0; x < this.cols; x++) {
            const ch = this._sampleChar(x, y, this.tick, scrollShift);
            if (ch !== " ") {
              this.ctx.fillText(ch, x * this.cellW, py);
            }
          }
        }
      }

      this.rafId = requestAnimationFrame(() => this._renderFrame());
    }

    start() {
      if (this.rafId !== null || !this.enabled) return;
      this.rafId = requestAnimationFrame(() => this._renderFrame());
    }

    stop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  const engine = new AsciiEngine();
  engine.start();

  window.PCS_ASCII = engine;
})();

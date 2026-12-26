const DENSITY = " .,:;irsXA253hMHGS#9B&@";
const GLYPH_FAMILIES = [" .`'", ":;!|", "iIl1", "rctf", "sSo", "xXz", "A4V", "25Z", "hHk", "MmN", "GQ0", "S8B", "#%&", "@$M"];
const ASSEMBLY_MS = 2800;

export function createAsciiPortrait(canvas, onComplete = () => {}) {
  const context = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !context) return { setImage() {}, destroy() {} };

  let image = null, cells = [], columns = 0, rows = 0, frame = 0, raf = 0;
  let visible = true, startedAt = 0, lastPaint = 0, dpr = 1, completed = false, ripples = [], rippleEnabled = true;
  const reducedMotionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = reducedMotionQuery.matches;
  const sample = document.createElement("canvas");
  const sampleContext = sample.getContext("2d", { willReadFrequently: true });
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    visible = Boolean(entries[0]?.isIntersecting);
    if (visible) start(); else stop();
  }, { rootMargin: "180px" }) : null;
  observer?.observe(canvas);

  const random01 = index => {
    const value = Math.sin((index + 1) * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };

  function prepare() {
    if (!image?.naturalWidth) return;
    const cssWidth = Math.max(280, canvas.clientWidth || 360);
    const cssHeight = cssWidth * 2.2;
    dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    columns = Math.max(72, Math.min(132, Math.round(cssWidth / 3.9)));
    rows = Math.round(columns * 2.2);
    sample.width = columns;
    sample.height = rows;

    const sourceRatio = image.naturalWidth / image.naturalHeight;
    const targetRatio = 1 / 2.2;
    let sx = 0, sy = 0, sw = image.naturalWidth, sh = image.naturalHeight;
    if (sourceRatio > targetRatio) {
      sw = image.naturalHeight * targetRatio;
      sx = (image.naturalWidth - sw) / 2;
    } else {
      sh = image.naturalWidth / targetRatio;
      sy = (image.naturalHeight - sh) / 2;
    }
    sampleContext.clearRect(0, 0, columns, rows);
    sampleContext.drawImage(image, sx, sy, sw, sh, 0, 0, columns, rows);
    const rgba = sampleContext.getImageData(0, 0, columns, rows).data;
    cells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const index = y * columns + x;
        const offset = index * 4;
        const alpha = rgba[offset + 3] / 255;
        const gray = (rgba[offset] * .2126 + rgba[offset + 1] * .7152 + rgba[offset + 2] * .0722);
        const value = Math.max(0, Math.min(255, (gray - 108) * 1.24 + 128));
        if (value < 18 || alpha < .08) continue;
        const level = Math.max(0, Math.min(DENSITY.length - 1, Math.round(value / 255 * (DENSITY.length - 1))));
        const family = GLYPH_FAMILIES[Math.min(GLYPH_FAMILIES.length - 1, Math.floor(level / (DENSITY.length / GLYPH_FAMILIES.length)))];
        cells.push({
          x, y, value, family, seed: Math.floor(random01(index + 17) * family.length),
          delay: random01(index + 701) * 420,
          fromX: random01(index + 1301) * columns,
          fromY: random01(index + 1901) * rows,
          drift: random01(index + 2701) * 1000
        });
      }
    }
    startedAt = 0;
    completed = false;
    frame = 0;
    lastPaint = 0;
    if (reducedMotion) { paint(ASSEMBLY_MS + 1); completed = true; onComplete(); }
    else start();
  }

  function paint(elapsed = ASSEMBLY_MS + 1) {
    if (!cells.length) return;
    const width = canvas.width, height = canvas.height;
    context.fillStyle = "#020202";
    context.fillRect(0, 0, width, height);
    const cellWidth = width / columns, cellHeight = height / rows;
    const fontSize = cellHeight * 1.58;
    context.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    context.textBaseline = "middle";
    context.textAlign = "left";

    const assembling = elapsed < ASSEMBLY_MS;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const local = reducedMotion ? 1 : Math.max(0, Math.min(1, (elapsed - cell.delay) / (ASSEMBLY_MS - cell.delay * .25)));
      const eased = 1 - Math.pow(1 - local, 3.2);
      let x = cell.fromX + (cell.x - cell.fromX) * eased;
      let y = cell.fromY + (cell.y - cell.fromY) * eased;
      let offsetX = 0, offsetY = 0, brightnessBoost = 0;
      if (completed && rippleEnabled && ripples.length) {
        const px = (cell.x + .5) * cellWidth, py = (cell.y + .5) * cellHeight;
        for (let ri = 0; ri < ripples.length; ri++) {
          const wave = ripples[ri];
          const dx = px - wave.x, dy = py - wave.y;
          const distance = Math.hypot(dx, dy) || .001;
          const front = distance - wave.age * 330;
          const envelope = Math.exp(-Math.pow(front / 78, 2)) * Math.exp(-wave.age * 1.45);
          const amount = Math.sin(front * .075) * envelope * 5.8;
          offsetX += (dx / distance) * amount / cellWidth;
          offsetY += (dy / distance) * amount / cellHeight;
          brightnessBoost = Math.max(brightnessBoost, envelope * 42);
        }
      }
      x += offsetX; y += offsetY;
      const driftIndex = reducedMotion ? 0 : Math.floor((frame * .34 + cell.drift) / 7) % cell.family.length;
      const glyph = cell.family[(cell.seed + driftIndex) % cell.family.length];
      const brightness = Math.min(255, Math.round(62 + cell.value * .72 + brightnessBoost));
      const alpha = (assembling ? .22 + .78 * eased : .74 + .22 * Math.sin((frame * .08) + cell.drift)) * Math.min(.98, .35 + cell.value / 330);
      context.fillStyle = `rgba(${brightness},${brightness},${brightness},${alpha})`;
      context.fillText(glyph, x * cellWidth, y * cellHeight + cellHeight * .54);
    }
  }

  function animate(timestamp) {
    if (!visible || !cells.length) { raf = 0; return; }
    if (!startedAt) startedAt = timestamp;
    if (timestamp - lastPaint >= 42) {
      frame++;
      lastPaint = timestamp;
      const elapsed = timestamp - startedAt;
      paint(elapsed);
      if (!completed && elapsed >= ASSEMBLY_MS) { completed = true; onComplete(); }
      if (completed && ripples.length) { for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].age += .042; if (ripples[i].age > 2.15) ripples.splice(i, 1); } }
    }
    if (!reducedMotion) raf = requestAnimationFrame(animate);
  }
  function start() {
    if (!cells.length || !visible || raf || reducedMotion) return;
    raf = requestAnimationFrame(animate);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; startedAt = 0; }

  function onPortraitPointer(event) {
    if (!completed || !rippleEnabled) return;
    const rect = canvas.getBoundingClientRect();
    ripples.push({ x: (event.clientX - rect.left) * dpr, y: (event.clientY - rect.top) * dpr, age: 0 });
    if (ripples.length > 3) ripples.shift();
    start();
  }

  function setImage(source) {
    stop();
    image = null;
    cells = [];
    completed = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!source) return;
    const next = new Image();
    next.onload = () => { image = next; prepare(); };
    next.onerror = () => { image = null; cells = []; };
    next.src = source;
  }

  function onMotionPreferenceChange(event) {
    reducedMotion = event.matches;
    if (reducedMotion) { stop(); paint(ASSEMBLY_MS + 1); if (!completed && cells.length) { completed = true; onComplete(); } }
    else { startedAt = 0; start(); }
  }
  reducedMotionQuery.addEventListener?.("change", onMotionPreferenceChange);
  canvas.addEventListener("pointerdown", onPortraitPointer, { passive: true });
  window.addEventListener("resize", prepare, { passive: true });
  return {
    setImage,
    setRippleEnabled(value) { rippleEnabled = Boolean(value); if (!rippleEnabled) ripples = []; },
    destroy() {
      stop(); observer?.disconnect();
      window.removeEventListener("resize", prepare);
      canvas.removeEventListener("pointerdown", onPortraitPointer);
      reducedMotionQuery.removeEventListener?.("change", onMotionPreferenceChange);
    }
  };
}

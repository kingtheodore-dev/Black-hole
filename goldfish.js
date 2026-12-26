export function playGoldfishIntro({ targetCanvas, onImpact } = {}) {
  const canvas =
    typeof targetCanvas === "string"
      ? document.querySelector(targetCanvas)
      : targetCanvas;

  if (!canvas) {
    onImpact?.();
    return { destroy() {} };
  }

  const ctx = canvas.getContext("2d");
  const start = performance.now();
  const duration = 2600;
  let impactFired = false;
  let rafId = 0;
  let destroyed = false;

  const particles = Array.from({ length: 28 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 28,
    speed: 1.5 + (i % 5) * 0.7,
    radius: 2 + (i % 3),
    alpha: 0.9,
  }));

  function frame(now) {
    if (destroyed) return;

    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    const w = canvas.width || canvas.clientWidth || 300;
    const h = canvas.height || canvas.clientHeight || 150;

    ctx.clearRect(0, 0, w, h);

    // Swim across toward center
    const x = -60 + (w + 120) * Math.min(t * 1.25, 1);
    const y = h * 0.5 + Math.sin(t * Math.PI * 3) * 28;
    const tailWag = Math.sin(elapsed * 0.018) * 10;

    // Body
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-54, -16 + tailWag);
    ctx.lineTo(-54, 16 + tailWag);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = "#0b0d12";
    ctx.beginPath();
    ctx.arc(18, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Impact burst + callback around 65%
    if (t >= 0.65) {
      if (!impactFired) {
        impactFired = true;
        onImpact?.();
      }
      for (const p of particles) {
        p.alpha = Math.max(0, p.alpha - 0.02);
        const px = w * 0.5 + Math.cos(p.angle) * (t - 0.65) * 260 * p.speed * 0.4;
        const py = h * 0.5 + Math.sin(p.angle) * (t - 0.65) * 260 * p.speed * 0.4;
        ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (t < 1) {
      rafId = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }

  rafId = requestAnimationFrame(frame);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}

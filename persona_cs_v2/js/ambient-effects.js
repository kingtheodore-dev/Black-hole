const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// Ambient art lives on its own low-resolution canvas. It never samples or redraws ASCII.
export function createAmbientEffects(stage, canvas) {
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!stage || !canvas || !ctx) return { configure() {}, unlock() {}, playIntro: fn => fn?.(), destroy() {} };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ripples = Array.from({ length: 12 }, () => ({ active: false, x: 0, y: 0, age: 0, life: 1.15, radius: 0 }));
  const smoke = Array.from({ length: 48 }, (_, i) => ({ seed: i * 17.13 }));
  let settings = { dragon: true, dragonAura: true, goldfish: true, goldfishAura: true, butterflies: true, smoke: "med", ripples: true, blackBackground: true };
  let width = 0, height = 0, dpr = 1, raf = 0, last = 0, elapsed = 0, unlocked = false, rippleCursor = 0;
  let introStart = 0, introActive = false, introDone = null, introFinished = false;

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function configure(next = {}) { settings = { ...settings, ...next, blackBackground: true }; }
  function addRipple(x, y, strength = 1) {
    if (!settings.ripples && strength === 1) return;
    const item = ripples[rippleCursor++ % ripples.length];
    item.active = true; item.x = x; item.y = y; item.age = 0; item.life = 1.15; item.radius = 3 * strength;
  }
  function onPointer(event) {
    if (!unlocked) return;
    const r = stage.getBoundingClientRect();
    addRipple(event.clientX - r.left, event.clientY - r.top);
  }
  function drawDragonAt(x, y, scale, angle, alpha, fire = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
    if (settings.dragonAura) { ctx.shadowColor = "rgba(112,8,20,.88)"; ctx.shadowBlur = 23; }
    // Long ink-brush body and coiling tail.
    ctx.strokeStyle = "#080707"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let k = 0; k < 4; k++) {
      ctx.lineWidth = 17 - k * 3.1; ctx.beginPath();
      ctx.moveTo(-142, 38 + k * 3);
      ctx.bezierCurveTo(-190, -38, -105, -112, -30, -66);
      ctx.bezierCurveTo(34, -26, 18, 54, 88, 26);
      ctx.bezierCurveTo(127, 10, 111, -43, 147, -63);
      ctx.stroke();
    }
    // Horns, whiskers, jaw and ink-brush head.
    ctx.shadowBlur = 0; ctx.fillStyle = "#050505"; ctx.beginPath();
    ctx.moveTo(111,-66); ctx.lineTo(142,-101); ctx.lineTo(137,-67); ctx.lineTo(174,-77);
    ctx.lineTo(151,-48); ctx.lineTo(178,-29); ctx.lineTo(133,-32); ctx.lineTo(113,-12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#080707"; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(127,-83); ctx.quadraticCurveTo(112,-125,91,-126);
    ctx.moveTo(145,-78); ctx.quadraticCurveTo(166,-117,190,-112);
    ctx.moveTo(150,-34); ctx.quadraticCurveTo(185,-12,202,-29);
    ctx.moveTo(120,-24); ctx.quadraticCurveTo(100,3,81,7); ctx.stroke();
    ctx.fillStyle = "#eee8df"; ctx.beginPath(); ctx.arc(151,-52,3,0,Math.PI*2); ctx.fill();
    // Fire is a short, tapered ink-flame burst, not a large opaque overlay.
    if (fire > 0) {
      ctx.save(); ctx.translate(179,-34); ctx.globalAlpha *= fire;
      const grad = ctx.createLinearGradient(0,0,116,0); grad.addColorStop(0,"rgba(120,12,20,.92)"); grad.addColorStop(.55,"rgba(178,35,22,.72)"); grad.addColorStop(1,"rgba(235,116,54,0)");
      ctx.fillStyle = grad; ctx.shadowColor = "rgba(151,12,22,.9)"; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(0,-7); ctx.bezierCurveTo(30,-34,63,-18,112,-42); ctx.bezierCurveTo(87,-4,55,7,112,21); ctx.bezierCurveTo(58,15,29,19,0,5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(238,196,157,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4,0); ctx.quadraticCurveTo(48,-4,83,-14); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function drawIntro(t) {
    const duration = 4.25, p = clamp(t / duration, 0, 1);
    const swirl = p < .53 ? p / .53 : 1;
    const angle = p < .53 ? -Math.PI * 2.25 * swirl : -Math.PI * 2.25 + (p - .53) * 1.1;
    const dive = clamp((p - .70) / .30, 0, 1);
    const x = width * (.5 + .24 * Math.sin(angle));
    const y = height * (.30 + .10 * Math.cos(angle * .72)) + dive * height * .47;
    const scale = Math.min(width / 380, 1.08) * (1 - dive * .72);
    const alpha = 1 - Math.max(0, (p - .82) / .18);
    const fire = p > .52 && p < .73 ? Math.sin(((p - .52) / .21) * Math.PI) : 0;
    drawDragonAt(x, y, scale, angle * .22, alpha, fire);
    if (p > .70) {
      const a = (p - .70) / .30;
      const rx = width * .5, ry = height * .78;
      ctx.save(); ctx.globalAlpha = .65 * (1 - a * .25); ctx.strokeStyle = "rgba(135,166,185,.78)"; ctx.lineWidth = 1.6;
      for (let n = 0; n < 4; n++) {
        const radius = 10 + a * 86 + n * 13;
        ctx.beginPath(); ctx.ellipse(rx, ry, radius, radius * .30, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    return p >= 1;
  }
  function drawDragon(t) {
    if (!settings.dragon || introActive || !introFinished) return;
    const x = width * (.5 + .22 * Math.sin(t * .11)), y = height * (.25 + .07 * Math.sin(t * .17));
    drawDragonAt(x, y, Math.min(width / 390, 1.2), -.18 + .08 * Math.sin(t * .2), .30, 0);
  }
  function drawFish(t) {
    if (!settings.goldfish) return;
    const x = width * (.5 + .34 * Math.sin(t * .22)), y = height * (.58 + .13 * Math.sin(t * .31));
    ctx.save(); ctx.translate(x,y); ctx.rotate(.12*Math.sin(t*.5)); ctx.scale(.8+.2*Math.sin(t*.4),1);
    if (settings.goldfishAura) { ctx.shadowColor="rgba(12,42,112,.9)"; ctx.shadowBlur=20; }
    ctx.globalAlpha=.72; ctx.fillStyle="#030405"; ctx.beginPath(); ctx.ellipse(0,0,31,13,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26,0); ctx.lineTo(-51,-17); ctx.lineTo(-47,0); ctx.lineTo(-51,17); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2,-9); ctx.quadraticCurveTo(15,-28,26,-8); ctx.fill();
    ctx.fillStyle="#e9e9e9"; ctx.beginPath(); ctx.arc(20,-2,2,0,Math.PI*2); ctx.fill(); ctx.restore();
  }
  function drawButterfly(x,y,angle,color,t) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.globalAlpha=.78; ctx.fillStyle=color;
    ctx.scale(1,.72+.28*Math.sin(t*7)); ctx.beginPath();
    ctx.ellipse(-10,-7,12,19,-.45,0,Math.PI*2); ctx.ellipse(10,-7,12,19,.45,0,Math.PI*2);
    ctx.ellipse(-8,10,9,13,.5,0,Math.PI*2); ctx.ellipse(8,10,9,13,-.5,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#101010"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(0,17);
    ctx.moveTo(0,-8); ctx.quadraticCurveTo(-10,-23,-17,-21); ctx.moveTo(0,-8); ctx.quadraticCurveTo(10,-23,17,-21); ctx.stroke(); ctx.restore();
  }
  function drawSmoke(t) {
    const count=settings.smoke==="high"?48:settings.smoke==="med"?26:settings.smoke==="low"?10:0;
    if (!count) return;
    ctx.save(); ctx.globalCompositeOperation="screen";
    for(let i=0;i<count;i++) { const s=smoke[i], x=(s.seed*31+t*(i%2?8:-7))%(width+80)-40, y=(s.seed*13+t*(i%3+3))%(height+80)-40;
      ctx.globalAlpha=.035+.025*Math.sin(t+i); ctx.fillStyle=i%2?"#a9a9a9":"#777"; ctx.beginPath(); ctx.arc(x,y,5+(i%5)*2,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }
  function drawRipples(dt) {
    if (!settings.ripples && !introActive) return;
    ctx.save(); ctx.lineWidth=1.25; ctx.strokeStyle="rgba(185,205,220,.48)";
    for(const r of ripples) if(r.active) { r.age+=dt; r.radius+=dt*74; const a=1-r.age/r.life; if(a<=0){r.active=false;continue;}
      ctx.globalAlpha=a*.65; ctx.beginPath(); ctx.ellipse(r.x,r.y,r.radius,r.radius*.38,0,0,Math.PI*2); ctx.stroke(); }
    ctx.restore();
  }
  function frame(now) {
    if (!width || !height) resize();
    const dt=last?clamp((now-last)/1000,0,.04):0; last=now; elapsed+=dt; ctx.clearRect(0,0,width,height);
    if (introActive) {
      if (!introStart) introStart=now;
      if (drawIntro((now-introStart)/1000)) { introActive=false; introFinished=true; const cb=introDone; introDone=null; cb?.(); }
    }
    drawSmoke(elapsed); drawDragon(elapsed); drawFish(elapsed);
    if(settings.butterflies) { const meet=width*.5, spread=width*.24, crossing=Math.sin(elapsed*.28), fall=Math.max(0,crossing)*height*.15, y=height*.43+Math.sin(elapsed*.7)*height*.025+fall;
      drawButterfly(meet-spread*Math.cos(elapsed*.28),y,-.25,"#174f9b",elapsed); drawButterfly(meet+spread*Math.cos(elapsed*.28),y,.25,"#b95a18",elapsed);
      if(Math.abs(crossing)<.055){ctx.globalAlpha=.16;ctx.fillStyle="#b7a7a0";ctx.beginPath();ctx.arc(meet,y,24+Math.sin(elapsed*5)*8,0,Math.PI*2);ctx.fill();} }
    drawRipples(dt); raf=requestAnimationFrame(frame);
  }
  function unlock(){ if(unlocked)return; unlocked=true; stage.addEventListener("pointerdown",onPointer,{passive:true}); }
  function playIntro(onDive){
    if (!settings.dragon) { introFinished=true; onDive?.(); return; }
    if (reduced.matches) { introFinished=true; onDive?.(); return; }
    introActive=true; introFinished=false; introStart=0; introDone=onDive; last=0;
    addRipple(width*.5,height*.78,1.5);
  }
  resize(); window.addEventListener("resize",resize,{passive:true});
  if(!reduced.matches) raf=requestAnimationFrame(frame);
  return { configure, unlock, playIntro, destroy(){if(raf)cancelAnimationFrame(raf);stage.removeEventListener("pointerdown",onPointer);window.removeEventListener("resize",resize);} };
}

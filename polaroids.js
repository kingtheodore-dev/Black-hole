(() => {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;
  const INSTAGRAM = 'https://www.instagram.com/crxesd_ruslanov';
  const LINES = ['I stopped fighting it.', 'It is all I see.', 'I keep coming back.',
                 'It swallowed the light.', 'Nothing left but this.'];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = k => k*k*(3 - 2*k);

  const css = document.createElement('style');
  css.textContent = `
    .polaroid.pz-card{cursor:pointer;transform-style:preserve-3d;will-change:transform}
    .pz-card .art{filter:brightness(2.2) contrast(.15) sepia(.4);transition:filter 3.8s cubic-bezier(.2,.8,.2,1)}
    .pz-card.developed .art{filter:none}
    .polaroid.pz-move{transition:transform 1s cubic-bezier(.2,.8,.2,1)}
    .polaroid.held{z-index:40}
    .pz-back{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:18px;background:#ece9e2;color:#171717;text-align:center;font:20px/1.4 Italiana,serif;transform:rotateY(180deg) translateZ(1px);visibility:hidden}
    .held .pz-back{visibility:visible}
    .pz-back a{font:11px monospace;color:#171717;border-bottom:1px solid}`;
  document.head.appendChild(css);

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15';
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  function size(){
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d,0,0,d,0,0);
  }
  addEventListener('resize', () => { size(); release(); });
  size();

  let held = null, heldAt = 0;
  const cards = [...gallery.querySelectorAll('.polaroid')].map((old, i) => {
    const el = old.cloneNode(true);
    old.replaceWith(el);
    el.classList.add('pz-card');
    el.tabIndex = 0;
    const back = document.createElement('div');
    back.className = 'pz-back';
    back.innerHTML = '<p></p><a target="_blank" rel="noopener">See it on Instagram</a>';
    back.querySelector('p').textContent = el.dataset.line || LINES[i % LINES.length];
    back.querySelector('a').href = el.dataset.instagramUrl || INSTAGRAM;
    el.appendChild(back);
    const dots = Array.from({length: 520}, () => ({
      u: Math.random(), v: Math.random(), p: Math.random() * 9,
      x: (Math.random() - .5) * 520, y: (Math.random() - .5) * 520 }));
    const card = {el, dots, i};
    el.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      e.stopPropagation();
      held === card ? release() : hold(card);
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target === el) el.click();
    });
    return card;
  });

  function hold(card){
    release();
    held = card; heldAt = scrollY;
    const el = card.el, g = gallery.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    const dx = innerWidth/2 - (g.left + el.offsetLeft + w/2);
    const dy = innerHeight/2 - (g.top + el.offsetTop + h/2);
    const s = Math.min(1.35, innerWidth*.85/w, innerHeight*.75/h);
    el.classList.add('pz-move', 'held', 'developed');
    el.style.opacity = 1;
    el.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${s}) rotateY(180deg)`;
    cards.forEach(o => { if (o !== card) o.el.style.opacity = .12; });
  }
  function release(){
    if (!held) return;
    const el = held.el;
    held = null;
    el.classList.remove('held');
    cards.forEach(o => { o.el.style.opacity = ''; });
    setTimeout(() => { if (!held) el.classList.remove('pz-move'); }, 1000);
  }
  document.addEventListener('click', release);
  addEventListener('keydown', e => { if (e.key === 'Escape') release(); });
  addEventListener('scroll', () => { if (held && Math.abs(scrollY - heldAt) > 40) release(); }, {passive:true});

  function frame(now){
    const t = now / 1000, H = innerHeight, g = gallery.getBoundingClientRect();
    c.clearRect(0, 0, innerWidth, H);
    c.fillStyle = '#fff'; c.font = '12px monospace';
    for (const {el, dots, i} of cards){
      if (held) continue;
      const w = el.offsetWidth, h = el.offsetHeight;
      const speed = +el.dataset.speed || .4, turn = +el.dataset.rotation || 0;
      const base = g.top + el.offsetTop;
      const drift = still ? 0 : (base + h/2 - H/2) * (speed - .3) * .5 + Math.sin(t*.45 + i*2) * 5;
      const top = base + drift, left = g.left + el.offsetLeft;
      const born = still ? 1 : ease(clamp((H - top) / (H * .72)));
      const gone = still ? 0 : ease(clamp((H*.16 - top) / (h * 1.35)));
      el.style.transform = `translate3d(0,${drift}px,0) rotate(${turn + (still ? 0 : Math.sin(t*.32 + i)*1.5)}deg)`;
      el.style.opacity = born * (1 - clamp(gone * 1.15));
      el.classList.toggle('developed', born > .92);

      const forming = born > 0 && born < 1, breaking = gone > 0 && gone < 1;
      if (!forming && !breaking) continue;
      c.globalAlpha = .35 + .65 * Math.sin((forming ? born : gone) * Math.PI);
      for (const d of dots){
        const away = forming ? 1 - ease(born) : 0;
        const x = left + d.u*w + d.x*away + (breaking ? d.x*.18*gone : 0);
        const y = top + d.v*h + d.y*away + (breaking ? gone*gone*(180 + d.v*260) : 0);
        c.fillText(Math.floor(t*1.25 + d.p) & 1, x + Math.sin(t*.8 + d.p)*2, y);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

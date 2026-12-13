(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesk = () => innerWidth >= 960;
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const WA = 'https://wa.me/5521979661048';

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Arara (galeria) ---------- */
  const looks = [
    ['13', 'Palco', 'Campeonato'],
    ['08', 'Glam', 'Bikini'],
    ['02', 'Bastidor', 'Fitness model'],
    ['07', 'Social', 'Pele natural'],
    ['04', 'Pódio', 'Beach model'],
    ['05', 'Close', 'Fitness model'],
    ['09', 'Palco', 'Bikini'],
    ['06', 'Pódio', 'Wellness'],
    ['01', 'Bastidor', 'Wellness'],
    ['03', 'Bastidor', 'Wellness'],
    ['11', 'Palco', 'Bikini'],
    ['12', 'Palco', 'Bikini'],
    ['10', 'Palco', 'Bikini']
  ];
  const hanger = '<svg class="hanger" viewBox="0 0 86 54" aria-hidden="true"><path d="M43 26 V20 C51 18 52 6 43 4 C37 3 35 8 36 11"/><path d="M43 26 L6 48 Q2 51 7 51 H79 Q84 51 80 48 Z"/></svg>';
  const track = $('#arara-track');
  looks.forEach(([n, title, cat], i) => {
    const fig = document.createElement('figure');
    fig.className = 'look';
    fig.dataset.cursor = 'ver';
    fig.dataset.full = `img/trabalho-${n}.jpg`;
    fig.dataset.testid = `gallery-item-${n}`;
    fig.innerHTML = `<div class="look__swing">${hanger}<div class="look__frame liquid"><img src="img/trabalho-${n}.jpg" alt="Produção ${title.toLowerCase()} · ${cat} — maquiagem de Thayná Cobo" loading="${i < 4 ? 'eager' : 'lazy'}" /></div><span class="look__tag">${cat}</span></div><figcaption class="look__cap"><b>${title}</b><span>Nº ${String(i + 1).padStart(2, '0')}</span></figcaption>`;
    fig.querySelector('img').addEventListener('error', () => { fig.remove(); ST && ST.refresh(); });
    track.appendChild(fig);
  });

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lightbox-img');
  let lenis = null;
  const openLb = (src, alt) => { lbImg.src = src; lbImg.alt = alt || ''; lb.classList.add('is-open'); lenis && lenis.stop(); };
  const closeLb = () => { lb.classList.remove('is-open'); lenis && lenis.start(); };
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-full]');
    if (f) openLb(f.dataset.full, f.querySelector('img')?.alt);
  });
  $('#lightbox-close').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLb(); closeMenu(); } });

  /* ---------- Menu mobile ---------- */
  const toggle = $('#nav-toggle'), menu = $('#menu');
  function closeMenu() { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Typewriter ---------- */
  const tw = $('#typewriter');
  if (tw && !reduce) {
    const words = tw.dataset.words.split('|');
    let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      c += del ? -1 : 1;
      tw.textContent = word.slice(0, c);
      let wait = del ? 35 : 75;
      if (!del && c === word.length) { del = true; wait = 1800; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 4200);
  }

  /* ---------- Ripple ---------- */
  $$('.ripple').forEach((b) => b.addEventListener('pointerdown', (e) => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const w = document.createElement('i');
    w.className = 'ripple__wave';
    w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(w);
    setTimeout(() => w.remove(), 800);
  }));

  /* ---------- Flip cards (toque) ---------- */
  $$('.card').forEach((card) => card.querySelector('.card__inner').addEventListener('click', () => {
    if (!fine) card.classList.toggle('is-flipped');
  }));

  /* ---------- Spotlight ---------- */
  const hero = $('.hero');
  if (fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--sx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--sy', `${e.clientY - r.top}px`);
    });
    $$('.spot').forEach((el) => el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
  }

  /* ---------- Sem GSAP: modo estático ---------- */
  const preloader = $('#preloader');
  if (!G || !ST) {
    preloader.style.display = 'none';
    document.body.classList.remove('is-loading');
    return;
  }
  G.registerPlugin(ST);

  /* ---------- Lenis ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ---------- Split text ---------- */
  const splitWords = (el) => {
    const nodes = [...el.childNodes];
    el.textContent = '';
    nodes.forEach((node) => {
      const isEl = node.nodeType === 1;
      const parts = (node.textContent || '').split(/(\s+)/);
      parts.forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { el.appendChild(document.createTextNode(' ')); return; }
        const outer = document.createElement('span');
        outer.className = 'word';
        const inner = document.createElement(isEl ? node.tagName.toLowerCase() : 'span');
        inner.textContent = p;
        if (isEl) inner.style.display = 'inline-block';
        outer.appendChild(inner);
        el.appendChild(outer);
      });
    });
    return $$('.word > *', el);
  };

  /* ---------- Preloader + intro ---------- */
  const count = $('#preloader-count');
  const heroLines = $$('.hero__title .line > span');
  const heroFades = $$('[data-hero-fade]');
  G.set(heroLines, { yPercent: 115, rotate: 4 });
  G.set(heroFades, { opacity: 0, y: 40 });
  G.set('.arch', { clipPath: 'inset(100% 0% 0% 0%)' });

  const imgs = $$('img').filter((i) => i.loading !== 'lazy');
  let loaded = 0;
  const prog = { v: 0 };
  imgs.forEach((i) => {
    if (i.complete) loaded++;
    else { i.addEventListener('load', () => loaded++, { once: true }); i.addEventListener('error', () => loaded++, { once: true }); }
  });
  const start = performance.now();
  const minTime = reduce ? 300 : 1900;
  const maxTime = 4500;
  const loop = () => {
    const t = performance.now() - start;
    const target = Math.min(loaded / Math.max(imgs.length, 1), t / minTime, 1);
    prog.v += (target - prog.v) * 0.12;
    count.textContent = String(Math.round(prog.v * 100)).padStart(3, '0');
    if ((prog.v > 0.995 && t > minTime) || t > maxTime) { count.textContent = '100'; intro(); }
    else requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  function intro() {
    const tl = G.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to('.preloader__inner', { opacity: 0, y: -30, duration: .6, ease: 'power3.in' })
      .to('.preloader__panel--top', { yPercent: -100, duration: 1.1 }, '-=.1')
      .to('.preloader__panel--bottom', { yPercent: 100, duration: 1.1 }, '<')
      .add(() => {
        preloader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
      }, '-=.6')
      .to(heroLines, { yPercent: 0, rotate: 0, duration: 1.4, stagger: .12, ease: 'expo.out' }, '-=.7')
      .to('.arch', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out' }, '<.1')
      .to(heroFades, { opacity: 1, y: 0, duration: 1.1, stagger: .09, ease: 'power3.out' }, '<.2')
      .add(() => { preloader.style.display = 'none'; ST.refresh(); });
  }

  /* ---------- Scroll reveals ---------- */
  $$('[data-split]').forEach((el) => {
    const words = splitWords(el);
    if (reduce) return;
    G.from(words, { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  const reveals = $$('[data-reveal]');
  if (!reduce) {
    G.set(reveals, { opacity: 0, y: 60 });
    ST.batch(reveals, {
      start: 'top 90%', once: true,
      onEnter: (b) => G.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: .12, ease: 'power3.out', overwrite: 'auto' })
    });
  }

  /* ---------- Scroll scrubbing (manifesto) ---------- */
  $$('[data-scrub]').forEach((el) => {
    el.innerHTML = el.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
    if (reduce) return;
    G.to($$('.w', el), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 40%', scrub: true } });
  });

  /* ---------- Text scramble ---------- */
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZáéêç✦';
  $$('[data-scramble]').forEach((el) => {
    const final = el.dataset.scramble;
    if (reduce) return;
    const run = () => {
      let frame = 0;
      const total = 42;
      const step = () => {
        frame++;
        el.textContent = final.split('').map((ch, i) => (frame / total > i / final.length ? ch : chars[Math.floor(Math.random() * chars.length)])).join('');
        if (frame < total) requestAnimationFrame(step); else el.textContent = final;
      };
      step();
    };
    ST.create({ trigger: el, start: 'top 85%', onEnter: run, onEnterBack: run });
  });

  if (!reduce) {
    /* ---------- Parallax ---------- */
    $$('[data-speed]').forEach((el) => {
      const s = parseFloat(el.dataset.speed) * (isDesk() ? 1 : .5);
      G.set(el, { scale: 1.2 });
      G.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    G.to('.hero__title', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.tilt', { y: 110, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.fromTo('.palco__img img', { scale: 1.35 }, { scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.palco', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('.mask-text--cta', { backgroundPosition: '50% 0%', letterSpacing: '-.12em' }, { backgroundPosition: '50% 80%', letterSpacing: '-.03em', ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true } });
  }

  /* ---------- Galeria horizontal (pin + scrub) ---------- */
  const arara = $('#arara'), viewport = $('#arara-viewport'), bar = $('#arara-bar');
  const mm = G.matchMedia();
  mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
    arara.classList.add('is-pinned');
    const dist = () => Math.max(track.scrollWidth - innerWidth, 0);
    const tw = G.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: arara, start: 'top top', end: () => `+=${dist()}`, pin: '.arara__pin', scrub: 1, invalidateOnRefresh: true,
        onUpdate: (self) => G.set(bar, { scaleX: self.progress })
      }
    });
    return () => { arara.classList.remove('is-pinned'); tw.scrollTrigger && tw.scrollTrigger.kill(); G.set(track, { x: 0 }); };
  });
  viewport.addEventListener('scroll', () => {
    const max = viewport.scrollWidth - viewport.clientWidth;
    G.set(bar, { scaleX: max > 0 ? viewport.scrollLeft / max : 0 });
  }, { passive: true });

  /* ---------- Balanço das peças na arara ---------- */
  const swings = $$('.look__swing').map((el, i) => ({ el, a: 0, v: 0, p: i * 1.3 }));
  let araraOn = false, lastLeft = viewport.scrollLeft, lastY = scrollY;
  new IntersectionObserver(([e]) => { araraOn = e.isIntersecting; }).observe(arara);
  swings.forEach((s) => s.el.parentElement.addEventListener('pointerenter', (e) => {
    const r = s.el.getBoundingClientRect();
    s.v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 1.6;
  }));
  G.ticker.add(() => {
    if (!araraOn || reduce) return;
    let vel = 0;
    const dl = viewport.scrollLeft - lastLeft; lastLeft = viewport.scrollLeft;
    const dy = scrollY - lastY; lastY = scrollY;
    vel = arara.classList.contains('is-pinned') ? (lenis ? lenis.velocity : dy) : dl;
    const target = G.utils.clamp(-9, 9, -vel * .35);
    const t = performance.now() / 1000;
    swings.forEach((s) => {
      s.v += (target - s.a) * .045;
      s.v *= .9;
      s.a += s.v;
      G.set(s.el, { rotate: s.a + Math.sin(t * 1.1 + s.p) * .9 });
    });
  });

  /* ---------- Partículas douradas ---------- */
  const cvs = $('#particles');
  if (cvs && !reduce) {
    const ctx = cvs.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, on = true;
    const mouse = { x: -9999, y: -9999 };
    const N = isDesk() ? 90 : 26;
    const ps = [];
    const size = () => { W = cvs.offsetWidth; H = cvs.offsetHeight; cvs.width = W * dpr; cvs.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    addEventListener('resize', size);
    for (let i = 0; i < N; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .5, vy: -(Math.random() * .35 + .08), vx: (Math.random() - .5) * .15, ph: Math.random() * 6.28, ox: 0, oy: 0 });
    if (fine) hero.addEventListener('pointermove', (e) => { const r = cvs.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hero);
    const draw = (t) => {
      if (on) {
        ctx.clearRect(0, 0, W, H);
        ps.forEach((p) => {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          const dx = p.x + p.ox - mouse.x, dy = p.y + p.oy - mouse.y, d = Math.hypot(dx, dy);
          if (d < 140) { const f = (140 - d) / 140 * 3; p.ox += (dx / d) * f; p.oy += (dy / d) * f; }
          p.ox *= .94; p.oy *= .94;
          const a = .35 + Math.sin(t / 700 + p.ph) * .3;
          const x = p.x + p.ox, y = p.y + p.oy;
          ctx.beginPath(); ctx.fillStyle = `rgba(217,188,134,${a * .25})`; ctx.arc(x, y, p.r * 3.2, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.fillStyle = `rgba(184,147,90,${a + .2})`; ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  if (!fine || reduce) return;

  /* ---------- Cursor custom ---------- */
  document.body.classList.add('has-cursor');
  const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
  const pos = { x: innerWidth / 2, y: innerHeight / 2 }, rp = { ...pos };
  addEventListener('pointermove', (e) => { pos.x = e.clientX; pos.y = e.clientY; G.set(dot, { x: pos.x, y: pos.y }); });
  G.ticker.add(() => { rp.x += (pos.x - rp.x) * .16; rp.y += (pos.y - rp.y) * .16; G.set(ring, { x: rp.x, y: rp.y }); });
  document.addEventListener('pointerover', (e) => {
    const ver = e.target.closest('[data-cursor="ver"]');
    cur.classList.toggle('is-ver', !!ver);
    cur.classList.toggle('is-link', !ver && !!e.target.closest('a, button'));
  });

  /* ---------- Botões magnéticos ---------- */
  $$('.magnetic').forEach((b) => {
    const label = b.querySelector('span');
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      G.to(b, { x: x * .35, y: y * .45, duration: .6, ease: 'power3.out' });
      G.to(label, { x: x * .15, y: y * .2, duration: .6, ease: 'power3.out' });
    });
    b.addEventListener('pointerleave', () => G.to([b, label], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .35)' }));
  });

  /* ---------- Tilt 3D ---------- */
  const tilt = $('[data-tilt]'), vis = $('.hero__visual');
  vis.addEventListener('pointermove', (e) => {
    const r = vis.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    G.to(tilt, { rotationY: x * 16, rotationX: -y * 12, transformPerspective: 1100, duration: .9, ease: 'power3.out' });
  });
  vis.addEventListener('pointerleave', () => G.to(tilt, { rotationY: 0, rotationX: 0, duration: 1.2, ease: 'power3.out' }));
  $$('.card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      G.to(c, { rotationX: -y * 8, rotationY: x * 6, transformPerspective: 1400, duration: .8, ease: 'power3.out' });
    });
    c.addEventListener('pointerleave', () => G.to(c, { rotationX: 0, rotationY: 0, duration: 1, ease: 'power3.out' }));
  });

  /* ---------- Distorção líquida ---------- */
  if (isDesk()) {
    const disp = $('#liquid-disp'), turb = $('#liquid-turb');
    let active = null, raf = 0;
    const wobble = (t) => {
      turb.setAttribute('baseFrequency', `${0.012 + Math.sin(t / 900) * .004} ${0.018 + Math.cos(t / 700) * .005}`);
      raf = requestAnimationFrame(wobble);
    };
    $$('.liquid').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        if (active && active !== el) active.classList.remove('is-liquid');
        active = el; el.classList.add('is-liquid');
        cancelAnimationFrame(raf); raf = requestAnimationFrame(wobble);
        G.fromTo(disp, { attr: { scale: 0 } }, { attr: { scale: 26 }, duration: .45, ease: 'power2.out', onComplete: () => G.to(disp, { attr: { scale: 8 }, duration: .9, ease: 'power2.out' }) });
      });
      el.addEventListener('pointerleave', () => {
        G.to(disp, { attr: { scale: 0 }, duration: .5, ease: 'power2.out', onComplete: () => { if (active === el) { el.classList.remove('is-liquid'); active = null; cancelAnimationFrame(raf); } } });
      });
    });
  }
})();

/* ---------- Cortina + navegação (fora do retorno antecipado) ---------- */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  const menu = document.getElementById('menu'), toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');
  const go = (target) => {
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY, behavior: 'instant' });
    if (window.ScrollTrigger) ScrollTrigger.update();
  };
  document.querySelectorAll('a[data-transition]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false');
    if (reduce || !G) { go(target); return; }
    const layers = document.querySelectorAll('.curtain__layer');
    G.timeline()
      .set(layers, { transformOrigin: '50% 100%' })
      .to(layers, { scaleY: 1, duration: .6, stagger: .08, ease: 'expo.inOut' })
      .add(() => go(target))
      .set(layers, { transformOrigin: '50% 0%' }, '+=.12')
      .to([...layers].reverse(), { scaleY: 0, duration: .7, stagger: .08, ease: 'expo.inOut' });
  }));
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-hidden', y > last && y > 300 && !menu.classList.contains('is-open'));
    last = y;
  }, { passive: true });
})();

/* ===== v2: tema, slideshow, contadores, booking, faq, extras ===== */
(() => {
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Tema claro/noturno */
  const toggle=$('#theme-toggle'), meta=$('meta[name="theme-color"]');
  const applyTheme=(t,save)=>{
    document.documentElement.dataset.theme=t;
    if(toggle){toggle.setAttribute('aria-pressed',String(t==='dark'));toggle.setAttribute('aria-label',t==='dark'?'Ativar modo claro':'Ativar modo noturno');}
    if(meta)meta.setAttribute('content',t==='dark'?'#1d0f14':'#F4ECE1');
    if(save){try{localStorage.setItem('thayna-theme',t);}catch(e){}}
  };
  applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light',false);
  toggle&&toggle.addEventListener('click',()=>{
    document.documentElement.classList.add('theming');
    applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true);
    setTimeout(()=>document.documentElement.classList.remove('theming'),700);
  });

  /* Hero slideshow */
  const slides=$$('.hero-slide'), dots=$$('.hero-dot'), cap=$('#hero-cap'), arch=$('#hero-arch');
  let cur=0, timer=null;
  const show=(i)=>{
    cur=(i+slides.length)%slides.length;
    slides.forEach((s,j)=>s.classList.toggle('is-active',j===cur));
    dots.forEach((d,j)=>d.classList.toggle('is-active',j===cur));
    if(cap)cap.textContent=slides[cur].dataset.cap||'';
    if(arch)arch.dataset.full=slides[cur].dataset.full||slides[cur].src;
  };
  const play=()=>{if(reduce||slides.length<2)return;clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)show(cur+1);},4200);};
  dots.forEach(d=>d.addEventListener('click',(e)=>{e.stopPropagation();show(+d.dataset.slide);play();}));
  play();

  /* Contadores */
  const fmt=(el,v)=>{
    if(el.dataset.format==='milhar')return Math.round(v).toLocaleString('pt-BR');
    if(el.dataset.format==='decimal')return v.toFixed(1).replace('.',',')+(el.dataset.suffix||'');
    return String(Math.round(v));
  };
  const countIO=new IntersectionObserver((es)=>es.forEach(e=>{
    if(!e.isIntersecting)return;countIO.unobserve(e.target);
    const el=e.target,target=parseFloat(el.dataset.count);
    if(reduce){el.textContent=fmt(el,target);return;}
    const t0=performance.now(),dur=1800;
    const step=(t)=>{const p=Math.min((t-t0)/dur,1),ease=1-Math.pow(1-p,3);el.textContent=fmt(el,target*ease);if(p<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  }),{threshold:.4});
  $$('[data-count]').forEach(el=>countIO.observe(el));

  /* Booking -> WhatsApp */
  const form=$('#booking-form');
  if(form){
    const date=$('#bk-date');
    if(date)date.min=new Date().toISOString().slice(0,10);
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const nome=$('#bk-name').value.trim(), serv=$('#bk-service').value, cidade=$('#bk-city').value;
      let dataTxt='';
      if(date&&date.value){const[y,m,d]=date.value.split('-');dataTxt=`${d}/${m}/${y}`;}
      const msg=`Olá Thayná! Sou ${nome}. Gostaria de uma cotação de ${serv} para o dia ${dataTxt}, em ${cidade}. Pode me passar os detalhes?`;
      window.open('https://wa.me/5521979661048?text='+encodeURIComponent(msg),'_blank','noopener');
    });
  }

  /* FAQ acordeão */
  $$('.faq__item').forEach(item=>{
    const btn=$('.faq__q',item), panel=$('.faq__a',item);
    btn.addEventListener('click',()=>{
      const open=item.classList.contains('is-open');
      $$('.faq__item.is-open').forEach(o=>{o.classList.remove('is-open');$('.faq__a',o).style.maxHeight='0px';$('.faq__q',o).setAttribute('aria-expanded','false');});
      if(!open){item.classList.add('is-open');panel.style.maxHeight=panel.scrollHeight+'px';btn.setAttribute('aria-expanded','true');}
    });
  });

  /* Barra de progresso de leitura */
  const bar=$('#read-bar');
  const onScroll=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?Math.min(scrollY/max,1):0})`;
  };
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* Títulos: sublinhado ao entrar */
  const titleIO=new IntersectionObserver((es)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-inview');titleIO.unobserve(e.target);}}),{threshold:.35});
  $$('.display').forEach(el=>titleIO.observe(el));

  /* Sparkles dourados no cursor (desktop) */
  if(fine&&!reduce){
    let last=0;
    addEventListener('pointermove',(e)=>{
      const now=performance.now();if(now-last<110)return;last=now;
      const s=document.createElement('span');s.className='sparkle';s.textContent='✦';
      s.style.left=(e.clientX+(Math.random()*24-12))+'px';s.style.top=(e.clientY+(Math.random()*16-8))+'px';
      s.style.fontSize=(10+Math.random()*10)+'px';
      document.body.appendChild(s);setTimeout(()=>s.remove(),1050);
    },{passive:true});
  }
})();

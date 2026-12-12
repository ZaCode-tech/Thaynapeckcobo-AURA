(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isDesktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches && !reduce;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  var IG_PROFILE = 'https://www.instagram.com/thaynacobomake';

  var FEED_FOTOS = [
    { src: 'img/palco-6.jpg', cat: 'palco', tag: 'Palco · Fisiculturismo' },
    { src: 'img/palco-10.jpg', cat: 'palco', tag: 'Palco · Campeonato' },
    { src: 'img/1.jpg', cat: 'palco', tag: 'Backstage · Atleta' },
    { src: 'img/2.jpg', cat: 'palco', tag: 'Palco · Bikini / Wellness' },
    { src: 'img/social-1.jpg', cat: 'social', tag: 'Social · Eventos' },
    { src: 'img/social-2.jpg', cat: 'social', tag: 'Social · Glow' },
    { src: 'img/social-3.jpg', cat: 'social', tag: 'Social · Domicílio' },
    { src: 'img/social-6.jpg', cat: 'social', tag: 'Social · Festas' },
    { src: 'img/social-8.jpg', cat: 'social', tag: 'Social · Produção' },
    { src: 'img/social-09.jpg', cat: 'social', tag: 'Social · Beleza' },
    { src: 'img/3.jpg', cat: 'editorial', tag: 'Editorial · Artística' },
    { src: 'img/4.jpg', cat: 'palco', tag: 'Palco · Alta Durabilidade' },
    { src: 'img/07.JPG', cat: 'editorial', tag: 'Editorial · Cênica' }
  ];

  $('#ano').textContent = new Date().getFullYear();

  // ---------- 1. Preloader Editorial ----------
  var preloader = $('#preloader'), preFill = $('#preloader-fill');
  function fecharPreloader() {
    if (!preloader) return;
    if (preFill) preFill.style.transform = 'scaleX(1)';
    setTimeout(function () { preloader.classList.add('done'); }, 320);
  }
  if (preFill && !reduce) {
    requestAnimationFrame(function () { preFill.style.transform = 'scaleX(0.78)'; });
  }
  window.addEventListener('load', fecharPreloader);
  setTimeout(fecharPreloader, 1400);

  // ---------- 2. Tema Claro / Escuro com View Transition ----------
  var raiz = document.documentElement, btnTema = $('.tema'), metaTema = $('meta[name=theme-color]');
  function pintar(t) {
    raiz.dataset.theme = t;
    metaTema.content = t === 'light' ? '#fcf9f5' : '#0a0908';
    btnTema.setAttribute('aria-label', t === 'light' ? 'Mudar para tema escuro' : 'Mudar para tema claro');
  }
  pintar(raiz.dataset.theme === 'light' ? 'light' : 'dark');
  function trocar(t) { pintar(t); try { localStorage.setItem('tema', t); } catch (e) {} }
  btnTema.addEventListener('click', function () {
    var novo = raiz.dataset.theme === 'light' ? 'dark' : 'light';
    if (!document.startViewTransition || reduce) { trocar(novo); return; }
    var r = btnTema.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { trocar(novo); });
    vt.ready.then(function () {
      raiz.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + raio + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () {});
  });

  // ---------- 3. Typewriter no Hero ----------
  var twEl = $('#typewriter-target');
  if (twEl && !reduce) {
    var fullTw = twEl.textContent.trim();
    twEl.textContent = '';
    var idxTw = 0;
    setTimeout(function typeStep() {
      if (idxTw <= fullTw.length) {
        twEl.textContent = fullTw.slice(0, idxTw++);
        setTimeout(typeStep, 30);
      }
    }, 420);
  }

  // ---------- 4. Split Text Reveal & Text Scramble ----------
  $$('[data-split]').forEach(function (el) {
    var t = el.textContent.trim(), n = 0;
    el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map(function (w) {
      return '<span class="w" aria-hidden="true"><i style="--i:' + (n++) + '">' + w + '</i></span>';
    }).join(' ');
  });

  var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ✦·0123456789';
  function scrambleText(el) {
    if (reduce || el.dataset.scrambled) return;
    el.dataset.scrambled = '1';
    var orig = el.textContent.trim(), frame = 0, total = 18;
    var timer = setInterval(function () {
      frame++;
      var out = '';
      for (var i = 0; i < orig.length; i++) {
        if (orig[i] === ' ' || orig[i] === '·' || orig[i] === '@') { out += orig[i]; continue; }
        out += (frame / total) * orig.length > i ? orig[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (frame >= total) { el.textContent = orig; clearInterval(timer); }
    }, 30);
  }

  // ---------- 5. IntersectionObserver + Stagger + Contadores ----------
  var io = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      it.target.classList.add('in');
      if (it.target.hasAttribute('data-scramble')) scrambleText(it.target);
      $$('[data-count]', it.target).forEach(contar);
      if (it.target.hasAttribute('data-count')) contar(it.target);
      io.unobserve(it.target);
    });
  }, { threshold: 0.12 });

  function ver(el) { io.observe(el); }

  $$('[data-stagger-group]').forEach(function (group) {
    $$('[data-stagger-item]', group).forEach(function (item, idx) {
      item.style.transitionDelay = (idx * 85) + 'ms';
    });
  });

  $$('.rv,.rvi,[data-split],[data-scramble],[data-count]').forEach(ver);

  function contar(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var fim = +el.dataset.count, pre = el.dataset.prefix || '', t0 = null;
    if (reduce) { el.textContent = pre + fim.toLocaleString('pt-BR'); return; }
    (function passo(t) {
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1600, 1);
      el.textContent = pre + Math.round(fim * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(passo);
    })(performance.now());
  }

  // ---------- 6. GSAP + ScrollTrigger (Entrada Coreografada, Parallax Geral, Scrubbing & Horizontal Scroll) ----------
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    // Entrada coreografada do Hero
    gsap.from('.hero-stagger', {
      y: 26,
      opacity: 0,
      duration: 0.95,
      stagger: 0.12,
      ease: 'power3.out',
      delay: 0.25
    });

    // Parallax na imagem principal do Hero
    var archImg = $('[data-parallax]');
    if (archImg) {
      gsap.to(archImg, {
        yPercent: 12,
        scale: 1.07,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // Parallax suave nas seções internas
    $$('[data-parallax-box]').forEach(function (box) {
      gsap.fromTo(box,
        { y: 24 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        }
      );
    });

    // Scrubbing na linha do Processo
    var scrubFill = $('#scrub-fill');
    if (scrubFill) {
      gsap.to(scrubFill, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.processo-sec', start: 'top 75%', end: 'bottom 65%', scrub: 0.5 }
      });
    }

    // Horizontal Scroll sutil na vitrine de Serviços (Desktop)
    var hTrack = $('#h-track');
    if (hTrack && window.innerWidth >= 1024) {
      gsap.fromTo(hTrack,
        { x: 36 },
        {
          x: -36,
          ease: 'none',
          scrollTrigger: { trigger: '.servicos-sec', start: 'top 82%', end: 'bottom 18%', scrub: 0.6 }
        }
      );
    }
  }

  // ---------- 7. Scroll Header & Barra de Progresso ----------
  var top = $('#top'), barra = $('#pg'), tick = false;
  function rolar() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle('solid', y > 45);
    barra.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(rolar); } }, { passive: true });
  rolar();

  // ---------- 8. Menu Mobile ----------
  var burger = $('.burger'), menu = $('#menu');
  function abrirMenu(o) {
    document.body.classList.toggle('menu-open', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu');
    menu.inert = !o;
  }
  burger.addEventListener('click', function () { abrirMenu(!document.body.classList.contains('menu-open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });

  // ---------- 9. Flip Cards 3D ----------
  $$('.flip-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      card.classList.toggle('flipped');
    });
  });

  // ---------- 10. Ripple Effect nos Botões ----------
  $$('.ripple-btn').forEach(function (btn) {
    btn.addEventListener('pointerdown', function (e) {
      if (reduce) return;
      var r = btn.getBoundingClientRect();
      var wave = document.createElement('span');
      var size = Math.max(r.width, r.height);
      wave.className = 'ripple-wave';
      wave.style.width = wave.style.height = size + 'px';
      wave.style.left = (e.clientX - r.left - size / 2) + 'px';
      wave.style.top = (e.clientY - r.top - size / 2) + 'px';
      btn.appendChild(wave);
      setTimeout(function () { wave.remove(); }, 700);
    });
  });

  // ---------- 11. Agenda com Contagem Regressiva ----------
  $$('[data-date]').forEach(function (li) {
    var p = li.dataset.date.split('-'), d = new Date(+p[0], p[1] - 1, +p[2]), h = new Date();
    h.setHours(0, 0, 0, 0);
    var n = Math.round((d - h) / 864e5);
    if (n < 0) { li.hidden = true; return; }
    $('.dias', li).textContent = n === 0 ? 'é hoje' : 'faltam ' + n + (n === 1 ? ' dia' : ' dias');
  });

  // ---------- 12. Spotlight, Tilt 3D, Botões Magnéticos, Cursor Morphing & Partículas Interativas ----------
  $$('.spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  var hero = $('.hero');
  if (hero) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
  }

  if (isDesktop) {
    $$('.tilt-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateY(' + (nx * 7) + 'deg) rotateX(' + (-ny * 7) + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    $$('[data-mag]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.22 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.32 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    var c = $('#cursor'), cDot = $('#cursor-dot'), cLabel = $('#cursor-label');
    var x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      c.classList.add('on'); cDot.classList.add('on');
      cDot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      var interactive = e.target.closest('[data-cursor],a,button,.ig-tile');
      c.classList.toggle('big', !!interactive);
      var word = interactive && interactive.getAttribute('data-cursor');
      if (!word && interactive && interactive.classList.contains('ig-tile')) word = 'Ver Post';
      if (word) {
        cLabel.textContent = word;
        c.classList.add('has-label');
      } else {
        c.classList.remove('has-label');
      }
    });
    (function seguir() {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      c.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      requestAnimationFrame(seguir);
    })();

    var disp = $('#liquid-disp'), turb = $('#liquid-turb'), liqVal = 0, liqTarget = 0;
    $$('.liquid-target').forEach(function (el) {
      el.addEventListener('pointerenter', function () { liqTarget = 13; });
      el.addEventListener('pointerleave', function () { liqTarget = 0; });
    });
    if (disp && turb) {
      var phase = 0;
      (function animLiquid() {
        liqVal += (liqTarget - liqVal) * 0.1;
        if (liqVal > 0.15) {
          phase += 0.03;
          turb.setAttribute('baseFrequency', (0.012 + Math.sin(phase) * 0.003).toFixed(4) + ' 0.018');
          disp.setAttribute('scale', liqVal.toFixed(1));
        } else {
          disp.setAttribute('scale', '0');
        }
        requestAnimationFrame(animLiquid);
      })();
    }

    // Partículas Douradas Interativas
    var canvas = $('#shimmer-canvas');
    if (canvas) {
      var ctx = canvas.getContext('2d');
      var W, H, particles = [], mouse = { x: -999, y: -999 };
      function resizeCanvas() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
      }
      resizeCanvas();
      addEventListener('resize', resizeCanvas);
      addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

      for (var pIdx = 0; pIdx < 42; pIdx++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.9 + 0.6,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -Math.random() * 0.32 - 0.08,
          a: Math.random() * 0.55 + 0.15
        });
      }
      (function drawParticles() {
        ctx.clearRect(0, 0, W, H);
        var isLight = raiz.dataset.theme === 'light';
        var rgb = isLight ? '154,107,82' : '212,175,99';
        for (var i = 0; i < particles.length; i++) {
          var pt = particles[i];
          var dx = pt.x - mouse.x, dy = pt.y - mouse.y;
          var dist = Math.hypot(dx, dy);
          if (dist < 115 && dist > 0) {
            pt.x += (dx / dist) * 1.5;
            pt.y += (dy / dist) * 1.5;
          }
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.y < -10) { pt.y = H + 10; pt.x = Math.random() * W; }
          if (pt.x < -10) pt.x = W + 10;
          if (pt.x > W + 10) pt.x = -10;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + rgb + ',' + pt.a + ')';
          ctx.fill();
        }
        requestAnimationFrame(drawParticles);
      })();
    }
  }

  // ---------- 13. Carregamento de Imagens Reais com Fallback ----------
  $$('[data-imgs]').forEach(function (el) {
    var lista = el.dataset.imgs.split('|');
    (function tentar(i) {
      if (i >= lista.length) return;
      var im = new Image();
      im.onload = function () { el.style.setProperty('--img', 'url("' + encodeURI(lista[i]) + '")'); };
      im.onerror = function () { tentar(i + 1); };
      im.src = encodeURI(lista[i]);
    })(0);
  });

  // ---------- 14. Grade Estilo Feed Instagram (@thaynacobomake) ----------
  var grade = $('#grid');
  function tiles() { return $$('.ig-tile', grade); }
  function visiveis() { return tiles().filter(function (f) { return !f.hidden; }); }

  function montarFeed() {
    grade.textContent = '';
    FEED_FOTOS.forEach(function (item, i) {
      var tile = document.createElement('article');
      tile.className = 'ig-tile rvi';
      tile.dataset.cat = item.cat;
      tile.dataset.cursor = 'Ampliar';
      tile.style.viewTransitionName = 'ig' + i;

      var im = new Image();
      im.src = encodeURI(item.src);
      im.loading = 'lazy';
      im.decoding = 'async';
      im.alt = item.tag + ' — @thaynacobomake';
      im.onerror = function () { tile.remove(); };

      var overlay = document.createElement('div');
      overlay.className = 'ig-tile-overlay';
      overlay.innerHTML =
        '<div class="ig-tile-top"><span class="ig-cat-pill">' + item.tag + '</span></div>' +
        '<div class="ig-tile-actions">' +
          '<button type="button" class="ig-mini-btn" data-zoom>Ampliar</button>' +
          '<a class="ig-mini-btn ghost" href="' + IG_PROFILE + '" target="_blank" rel="noopener">Ver no IG ↗</a>' +
        '</div>';

      tile.appendChild(im);
      tile.appendChild(overlay);

      tile.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        abrir(tile);
      });

      grade.appendChild(tile);
      ver(tile);
    });
  }
  montarFeed();

  $$('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.f;
      $$('.chip').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var aplicar = function () { tiles().forEach(function (f) { f.hidden = !!cat && f.dataset.cat !== cat; }); };
      if (document.startViewTransition && !reduce) document.startViewTransition(aplicar); else aplicar();
    });
  });

  // ---------- 15. Carrossel Animado de Avaliações ----------
  var carTrack = $('#carousel-track'), carDots = $('#carousel-dots');
  var slides = $$('.car-slide', carTrack);
  var carIdx = 0, carTimer = null;

  function perView() { return window.innerWidth >= 900 ? 2 : 1; }
  function maxIdx() { return Math.max(0, slides.length - perView()); }

  function renderDots() {
    if (!carDots) return;
    carDots.textContent = '';
    var totalPages = maxIdx() + 1;
    for (var i = 0; i < totalPages; i++) {
      (function (page) {
        var dot = document.createElement('button');
        dot.className = 'car-dot' + (page === carIdx ? ' active' : '');
        dot.setAttribute('aria-label', 'Ir para avaliação ' + (page + 1));
        dot.addEventListener('click', function () { goSlide(page); resetCarAuto(); });
        carDots.appendChild(dot);
      })(i);
    }
  }

  function goSlide(i) {
    if (!carTrack || !slides.length) return;
    var m = maxIdx();
    carIdx = i > m ? 0 : (i < 0 ? m : i);
    var slideW = slides[0].getBoundingClientRect().width;
    var gap = parseFloat(getComputedStyle(carTrack).gap) || 0;
    carTrack.style.transform = 'translateX(' + (-(carIdx * (slideW + gap))) + 'px)';
    renderDots();
  }

  function resetCarAuto() {
    if (reduce) return;
    clearInterval(carTimer);
    carTimer = setInterval(function () { goSlide(carIdx + 1); }, 5500);
  }

  if (carTrack && slides.length) {
    renderDots();
    resetCarAuto();
    $('#car-prev').addEventListener('click', function () { goSlide(carIdx - 1); resetCarAuto(); });
    $('#car-next').addEventListener('click', function () { goSlide(carIdx + 1); resetCarAuto(); });
    addEventListener('resize', function () { goSlide(carIdx); });
  }

  // ---------- 16. Lightbox ----------
  var lb = $('#lb'), grande = $('img', lb), lista = [], atual = 0, volta = null;
  function mostrar(i) { atual = (i + lista.length) % lista.length; grande.src = $('img', lista[atual]).src; }
  function abrir(f) { volta = document.activeElement; lista = visiveis(); mostrar(lista.indexOf(f)); lb.hidden = false; $('.lb-x', lb).focus(); }
  function fechar() { lb.hidden = true; if (volta) volta.focus(); }
  $('.lb-x', lb).addEventListener('click', fechar);
  $('.lb-prev', lb).addEventListener('click', function (e) { e.stopPropagation(); mostrar(atual - 1); });
  $('.lb-next', lb).addEventListener('click', function (e) { e.stopPropagation(); mostrar(atual + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === grande) fechar(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!lb.hidden) fechar(); else abrirMenu(false); }
    if (lb.hidden) return;
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
  });
})();

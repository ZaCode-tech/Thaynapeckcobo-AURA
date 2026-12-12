(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isDesktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches && !reduce;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  var PADRAO = [
    'img/1.jpg', 'img/2.jpg', 'img/3.jpg', 'img/4.jpg',
    'img/palco-6.jpg', 'img/07.JPG', 'img/palco-10.jpg',
    'img/social-1.jpg', 'img/social-2.jpg', 'img/social-3.jpg',
    'img/social-6.jpg', 'img/social-8.jpg', 'img/social-09.jpg'
  ];
  var CATEGORIAS = { palco: [1, 2, 3, 4, 5, 7], editorial: [6], social: [] };
  var RESERVADOS = /^(favicon|logo|brush|thayna|hero|her[oó]i|aura-)/i;

  $('#ano').textContent = new Date().getFullYear();

  // ---------- 1. Preloader Editorial ----------
  var preloader = $('#preloader'), preFill = $('#preloader-fill');
  function fecharPreloader() {
    if (!preloader) return;
    if (preFill) preFill.style.transform = 'scaleX(1)';
    setTimeout(function () { preloader.classList.add('done'); }, 350);
  }
  if (preFill && !reduce) {
    requestAnimationFrame(function () { preFill.style.transform = 'scaleX(0.75)'; });
  }
  window.addEventListener('load', fecharPreloader);
  setTimeout(fecharPreloader, 1500);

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

  // ---------- 3. Typewriter no Subtítulo do Hero ----------
  var twEl = $('#typewriter-target');
  if (twEl && !reduce) {
    var fullTw = twEl.textContent.trim();
    twEl.textContent = '';
    var idxTw = 0;
    setTimeout(function typeStep() {
      if (idxTw <= fullTw.length) {
        twEl.textContent = fullTw.slice(0, idxTw++);
        setTimeout(typeStep, 34);
      }
    }, 450);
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
        if (orig[i] === ' ' || orig[i] === '·') { out += orig[i]; continue; }
        out += (frame / total) * orig.length > i ? orig[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (frame >= total) { el.textContent = orig; clearInterval(timer); }
    }, 32);
  }

  // ---------- 5. IntersectionObserver & Contadores ----------
  var io = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      it.target.classList.add('in');
      if (it.target.hasAttribute('data-scramble')) scrambleText(it.target);
      $$('[data-count]', it.target).forEach(contar);
      io.unobserve(it.target);
    });
  }, { threshold: 0.14 });
  function ver(el) { io.observe(el); }
  $$('.rv,.rvi,[data-split],[data-scramble]').forEach(ver);

  function contar(el) {
    var fim = +el.dataset.count, pre = el.dataset.prefix || '', t0 = null;
    if (reduce) { el.textContent = pre + fim.toLocaleString('pt-BR'); return; }
    (function passo(t) {
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1600, 1);
      el.textContent = pre + Math.round(fim * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(passo);
    })(performance.now());
  }

  // ---------- 6. GSAP + ScrollTrigger Coreografias ----------
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    var archImg = $('[data-parallax]');
    if (archImg) {
      gsap.to(archImg, {
        yPercent: 10,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    var scrubFill = $('#scrub-fill');
    if (scrubFill) {
      gsap.to(scrubFill, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.processo-sec', start: 'top 75%', end: 'bottom 65%', scrub: 0.5 }
      });
    }

    var hTrack = $('#h-track');
    if (hTrack && window.innerWidth >= 1024) {
      gsap.fromTo(hTrack,
        { x: 40 },
        {
          x: -40,
          ease: 'none',
          scrollTrigger: { trigger: '.servicos-sec', start: 'top 80%', end: 'bottom 20%', scrub: 0.6 }
        }
      );
    }
  }

  // ---------- 7. Scroll Header & Barra de Progresso ----------
  var top = $('#top'), barra = $('#pg'), tick = false;
  function rolar() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle('solid', y > 50);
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
  var vivos = 0;
  $$('[data-date]').forEach(function (li) {
    var p = li.dataset.date.split('-'), d = new Date(+p[0], p[1] - 1, +p[2]), h = new Date();
    h.setHours(0, 0, 0, 0);
    var n = Math.round((d - h) / 864e5);
    if (n < 0) { li.hidden = true; return; }
    vivos++;
    $('.dias', li).textContent = n === 0 ? 'é hoje' : 'faltam ' + n + (n === 1 ? ' dia' : ' dias');
  });
  if (!vivos) $('.vazio').hidden = false;

  // ---------- 12. Spotlight, Tilt 3D, Botões Magnéticos, Cursor Morphing & Distorção Líquida ----------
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
        card.style.transform = 'perspective(900px) rotateY(' + (nx * 8) + 'deg) rotateX(' + (-ny * 8) + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    $$('[data-mag]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.24 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.34 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    var c = $('#cursor'), cDot = $('#cursor-dot'), cLabel = $('#cursor-label');
    var x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      c.classList.add('on'); cDot.classList.add('on');
      cDot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      var interactive = e.target.closest('[data-cursor],a,button,figure');
      c.classList.toggle('big', !!interactive);
      var word = interactive && interactive.getAttribute('data-cursor');
      if (!word && interactive && interactive.tagName === 'FIGURE') word = 'Ampliar';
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
      el.addEventListener('pointerenter', function () { liqTarget = 14; });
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

      for (var pIdx = 0; pIdx < 36; pIdx++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.8 + 0.6,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -Math.random() * 0.3 - 0.08,
          a: Math.random() * 0.5 + 0.15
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
          if (dist < 110 && dist > 0) {
            pt.x += (dx / dist) * 1.4;
            pt.y += (dy / dist) * 1.4;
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

  // ---------- 14. Carregamento de Imagens Reais com Fallback ----------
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

  // ---------- 15. Portfólio Automático ----------
  var grade = $('#grid');
  function natural(a, b) { return a.localeCompare(b, 'pt', { numeric: true }); }
  function ehImagem(n) { return /\.(jpe?g|png|webp|avif)$/i.test(n); }

  function listar() {
    var h = location.hostname, seg = location.pathname.split('/')[1] || '';
    if (!/\.github\.io$/.test(h)) return Promise.reject();
    var user = h.split('.')[0], repo = seg && seg.indexOf('.') < 0 ? seg : h;
    try { var c = sessionStorage.getItem('fotos3'); if (c) return Promise.resolve(JSON.parse(c)); } catch (e) {}
    function pasta(p) {
      return fetch('https://api.github.com/repos/' + user + '/' + repo + '/contents/' + p)
        .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    }
    return Promise.all([pasta(''), pasta('img')]).then(function (r) {
      var ach = r[0].concat(r[1]).filter(function (i) {
        return i.type === 'file' && ehImagem(i.name) && !RESERVADOS.test(i.name);
      });
      ach.sort(function (a, b) { return natural(a.name, b.name); });
      var cam = ach.map(function (i) { return i.path; });
      if (!cam.length) throw 0;
      try { sessionStorage.setItem('fotos3', JSON.stringify(cam)); } catch (e) {}
      return cam;
    });
  }

  function categoria(p) {
    var nome = decodeURIComponent(p.split('/').pop()), m = nome.match(/^(palco|editorial|social)/i);
    if (m) return m[1].toLowerCase();
    var n = parseInt(nome, 10);
    for (var k in CATEGORIAS) if (CATEGORIAS[k].indexOf(n) > -1) return k;
    return '';
  }

  var aviso = document.createElement('p');
  aviso.className = 'vazio';
  aviso.textContent = 'As fotos ainda estão carregando ou não foram encontradas. Confira se estão na pasta img do repositório e atualize a página.';
  setTimeout(function () {
    if (!figuras().some(function (f) { return f.classList.contains('ok'); })) grade.insertAdjacentElement('afterend', aviso);
  }, 8000);

  function figuras() { return $$('figure', grade); }
  function visiveis() { return figuras().filter(function (f) { return !f.hidden; }); }

  function montar(caminhos) {
    grade.textContent = '';
    caminhos.forEach(function (p, i) {
      var f = document.createElement('figure'), im = new Image();
      f.className = 'rvi';
      f.dataset.cat = categoria(p);
      f.dataset.cursor = 'Ampliar';
      f.tabIndex = 0;
      f.setAttribute('role', 'button');
      f.setAttribute('aria-label', 'Ampliar foto ' + (i + 1));
      f.style.viewTransitionName = 'f' + i;
      im.src = encodeURI(p);
      im.loading = 'lazy';
      im.decoding = 'async';
      im.alt = 'Maquiagem por Thayná Cobo, foto ' + (i + 1);
      im.onload = function () { f.classList.add('ok'); aviso.remove(); };
      im.onerror = function () { f.remove(); };
      f.appendChild(im);
      f.addEventListener('click', function () { abrir(f); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(f); } });
      grade.appendChild(f);
      ver(f);
    });
    $$('.chip[data-f]').forEach(function (b) {
      if (b.dataset.f && !figuras().some(function (f) { return f.dataset.cat === b.dataset.f; })) b.hidden = true;
    });
  }
  listar().catch(function () { return PADRAO; }).then(montar);

  $$('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.f;
      $$('.chip').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var aplicar = function () { figuras().forEach(function (f) { f.hidden = !!cat && f.dataset.cat !== cat; }); };
      if (document.startViewTransition && !reduce) document.startViewTransition(aplicar); else aplicar();
    });
  });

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

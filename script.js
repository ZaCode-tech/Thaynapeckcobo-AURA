(function () {
  'use strict';

  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var desktop = function () { return window.innerWidth > 860; };
  var temGsap = typeof window.gsap !== 'undefined';
  if (!temGsap) document.body.classList.add('sem-gsap');
  if (temGsap && typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }
  var temST = temGsap && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- preloader: some rápido, nunca trava ---------- */
  var preloader = document.getElementById('preloader');
  function esconderPreloader() {
    if (!preloader || preloader.dataset.sumiu) return;
    preloader.dataset.sumiu = '1';
    preloader.style.transition = 'opacity .55s ease, visibility .55s';
    preloader.style.opacity = '0';
    preloader.style.visibility = 'hidden';
    preloader.style.pointerEvents = 'none';
    setTimeout(function () { preloader.remove(); }, 700);
  }
  if (reduzido) { if (preloader) preloader.remove(); }
  else {
    window.addEventListener('load', function () { setTimeout(esconderPreloader, 650); });
    setTimeout(esconderPreloader, 1400); // teto de segurança
  }

  /* ---------- header glass ao rolar + barra de progresso ---------- */
  var topo = document.getElementById('topo');
  var progresso = document.getElementById('progresso');
  function aoRolar() {
    var y = window.scrollY;
    if (topo) topo.classList.toggle('rolou', y > 40);
    if (progresso && !temST) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progresso.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    }
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();
  if (temST && progresso && !reduzido) {
    gsap.to(progresso, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });
  }

  /* ---------- typewriter ---------- */
  var tw = document.getElementById('typewriter');
  if (tw && !reduzido) {
    var palavras = ['palco', 'noivas', 'debutantes', 'social', 'formaturas', 'ensaios'];
    var pi = 0, ci = palavras[0].length, apagando = false;
    (function tick() {
      var palavra = palavras[pi];
      if (!apagando) {
        ci++;
        tw.textContent = palavra.slice(0, ci);
        if (ci >= palavra.length) { apagando = true; return setTimeout(tick, 1700); }
        return setTimeout(tick, 85);
      }
      ci--;
      tw.textContent = palavra.slice(0, ci);
      if (ci <= 0) { apagando = false; pi = (pi + 1) % palavras.length; return setTimeout(tick, 320); }
      setTimeout(tick, 42);
    })();
  }

  /* ---------- scramble suave nos títulos ---------- */
  if (fino && !reduzido) {
    var letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÂÊÔÃÕÇ';
    document.querySelectorAll('.scramble').forEach(function (el) {
      var original = el.textContent;
      var rodando = false;
      el.addEventListener('mouseenter', function () {
        if (rodando) return;
        rodando = true;
        var quadro = 0;
        var total = 16;
        (function passo() {
          quadro++;
          var reveladas = Math.floor((quadro / total) * original.length);
          var saida = '';
          for (var i = 0; i < original.length; i++) {
            if (original[i] === ' ' || i < reveladas) saida += original[i];
            else saida += letras[Math.floor(Math.random() * letras.length)];
          }
          el.textContent = saida;
          if (quadro < total) setTimeout(passo, 32);
          else { el.textContent = original; rodando = false; }
        })();
      });
    });
  }

  /* ---------- botões magnéticos + ripple ---------- */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (reduzido) return;
      var r = btn.getBoundingClientRect();
      var onda = document.createElement('span');
      onda.className = 'ripple-onda';
      var tamanho = Math.max(r.width, r.height) * 2.2;
      onda.style.width = onda.style.height = tamanho + 'px';
      onda.style.left = (e.clientX - r.left) + 'px';
      onda.style.top = (e.clientY - r.top) + 'px';
      btn.appendChild(onda);
      setTimeout(function () { onda.remove(); }, 700);
    });
    if (fino && !reduzido) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        if (temGsap) gsap.to(btn, { x: x * 0.28, y: y * 0.38, duration: 0.4, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', function () {
        if (temGsap) gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      });
    }
  });

  /* ---------- flip cards: toque/clique/teclado + tilt ---------- */
  document.querySelectorAll('.flip').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (!fino) card.classList.toggle('virado');
    });
    card.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a')) {
        e.preventDefault();
        card.classList.toggle('virado');
      }
    });
    if (fino && !reduzido && temGsap) {
      var interno = card.querySelector('.flip-interno');
      card.addEventListener('mousemove', function (e) {
        if (card.matches(':hover')) return; // virado: sem tilt para não brigar com o flip
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
        gsap.to(interno, { rotationX: rx, rotationY: ry, transformPerspective: 1100, duration: 0.5, ease: 'power2.out' });
      });
      card.addEventListener('mouseleave', function () {
        gsap.to(interno, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' });
      });
    }
  });

  /* ---------- spotlight que segue o cursor ---------- */
  if (fino && !reduzido) {
    document.querySelectorAll('.spotlight').forEach(function (secao) {
      secao.addEventListener('mousemove', function (e) {
        var r = secao.getBoundingClientRect();
        secao.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        secao.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- cursor custom (desktop) ---------- */
  if (fino && !reduzido) {
    var ponto = document.getElementById('cursor-ponto');
    var anel = document.getElementById('cursor-anel');
    var mx = -100, my = -100, ax = -100, ay = -100;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      ponto.style.transform = 'translate(' + (mx - 3.5) + 'px,' + (my - 3.5) + 'px)';
    }, { passive: true });
    (function seguir() {
      ax += (mx - ax) * 0.16;
      ay += (my - ay) * 0.16;
      var metade = anel.offsetWidth / 2;
      anel.style.transform = 'translate(' + (ax - metade) + 'px,' + (ay - metade) + 'px)';
      requestAnimationFrame(seguir);
    })();
    document.querySelectorAll('.foto').forEach(function (f) {
      f.addEventListener('mouseenter', function () { anel.classList.add('ver'); });
      f.addEventListener('mouseleave', function () { anel.classList.remove('ver'); });
    });
    document.querySelectorAll('a, button, .flip').forEach(function (el) {
      el.addEventListener('mouseenter', function () { anel.classList.add('link'); });
      el.addEventListener('mouseleave', function () { anel.classList.remove('link'); });
    });
  }

  /* ---------- partículas douradas leves (hero/CTA) ---------- */
  if (!reduzido) {
    document.querySelectorAll('[data-particulas]').forEach(function (canvas) {
      var ctx = canvas.getContext('2d');
      var pai = canvas.parentElement;
      var particulas = [];
      var rodando = false, raf = null;
      function dimensionar() {
        canvas.width = pai.clientWidth;
        canvas.height = pai.clientHeight;
      }
      function criar() {
        particulas = [];
        var qtd = Math.min(42, Math.floor(canvas.width / 32));
        for (var i = 0; i < qtd; i++) {
          particulas.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: 0.8 + Math.random() * 2.1,
            vx: (Math.random() - 0.5) * 0.22,
            vy: -0.12 - Math.random() * 0.3,
            fase: Math.random() * Math.PI * 2
          });
        }
      }
      function desenhar(t) {
        if (!rodando) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particulas.forEach(function (p) {
          p.x += p.vx + Math.sin(t / 1600 + p.fase) * 0.12;
          p.y += p.vy;
          if (p.y < -6) { p.y = canvas.height + 6; p.x = Math.random() * canvas.width; }
          if (p.x < -6) p.x = canvas.width + 6;
          if (p.x > canvas.width + 6) p.x = -6;
          var brilho = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t / 900 + p.fase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(196,154,92,' + brilho.toFixed(3) + ')';
          ctx.fill();
        });
        raf = requestAnimationFrame(desenhar);
      }
      dimensionar(); criar();
      window.addEventListener('resize', function () { dimensionar(); criar(); });
      new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting && !rodando) { rodando = true; raf = requestAnimationFrame(desenhar); }
          else if (!e.isIntersecting && rodando) { rodando = false; cancelAnimationFrame(raf); }
        });
      }, { threshold: 0.05 }).observe(pai);
    });
  }

  /* ---------- cortina nas âncoras ---------- */
  var cortina = document.getElementById('cortina');
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var alvo = document.querySelector(link.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault();
      if (reduzido || !temGsap) { alvo.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth' }); return; }
      var letra = cortina.querySelector('span');
      var tl = gsap.timeline();
      tl.set(cortina, { visibility: 'visible', transformOrigin: 'bottom' })
        .to(cortina, { scaleY: 1, duration: 0.45, ease: 'power3.inOut' })
        .to(letra, { opacity: 1, duration: 0.2 }, '-=0.15')
        .add(function () {
          var destino = link.getAttribute('href') === '#inicio' ? 0
            : alvo.getBoundingClientRect().top + window.scrollY - 70;
          window.scrollTo(0, destino);
          if (temST) ScrollTrigger.refresh();
        })
        .to(letra, { opacity: 0, duration: 0.2, delay: 0.12 })
        .set(cortina, { transformOrigin: 'top' })
        .to(cortina, { scaleY: 0, duration: 0.5, ease: 'power3.inOut' })
        .set(cortina, { visibility: 'hidden' });
    });
  });

  /* ---------- lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxLegenda = document.getElementById('lightbox-legenda');
  function fecharLightbox() {
    if (temGsap && !reduzido) {
      gsap.to(lightbox, {
        opacity: 0, duration: 0.3, onComplete: function () {
          lightbox.hidden = true; lightbox.style.opacity = '';
          lightboxImg.src = ''; document.body.style.overflow = '';
        }
      });
    } else {
      lightbox.hidden = true; lightboxImg.src = ''; document.body.style.overflow = '';
    }
  }
  document.querySelectorAll('.foto').forEach(function (fig) {
    fig.addEventListener('click', function () {
      var img = fig.querySelector('img');
      var legenda = fig.querySelector('figcaption');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxLegenda.textContent = legenda ? legenda.textContent : '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (temGsap && !reduzido) {
        gsap.fromTo(lightbox, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        gsap.fromTo(lightboxImg, { scale: 0.92, y: 24 }, { scale: 1, y: 0, duration: 0.55, ease: 'power3.out' });
      }
    });
  });
  document.getElementById('lightbox-fechar').addEventListener('click', fecharLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) fecharLightbox(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) fecharLightbox(); });

  /* ---------- GSAP: entrada, reveals, parallax, scrub, horizontal ---------- */
  if (temGsap && !reduzido) {
    // split text do título
    var titulo = document.querySelector('.hero h1.split');
    if (titulo) {
      var palavras = titulo.textContent.trim().split(/\s+/);
      titulo.innerHTML = palavras.map(function (p) {
        return '<span class="palavra"><span>' + p + '</span></span>';
      }).join(' ');
    }
    var tlHero = gsap.timeline({ delay: 0.55, defaults: { ease: 'power3.out' } });
    tlHero
      .from('.hero h1 .palavra > span', { yPercent: 115, duration: 0.95, stagger: 0.055 })
      .from('.hero-entrada', { y: 34, opacity: 0, duration: 0.85, stagger: 0.1 }, '-=0.55')
      .from('.hero-badge', { scale: 0.7, opacity: 0, duration: 0.6, ease: 'back.out(1.8)' }, '-=0.4');

    if (temST) {
      // reveals com stagger por seção
      gsap.utils.toArray('.reveal').forEach(function (el) {
        gsap.from(el, {
          y: 44, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
      // linha dourada scrubbing
      gsap.utils.toArray('.linha-ouro').forEach(function (linha) {
        gsap.to(linha, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: linha, start: 'top 92%', end: 'top 45%', scrub: 0.4 }
        });
      });
      // parallax hero + sobre
      gsap.to('.hero-foto-moldura img', {
        yPercent: -7, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 }
      });
      gsap.fromTo('.sobre-foto img', { yPercent: -8 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: '#sobre', start: 'top bottom', end: 'bottom top', scrub: 0.5 }
      });
      // texto mascarado: foto anda dentro das letras
      var mascara = document.getElementById('mascara-palavra');
      if (mascara) {
        gsap.fromTo(mascara, { backgroundPosition: '50% 0%' }, {
          backgroundPosition: '50% 100%', ease: 'none',
          scrollTrigger: { trigger: '.mascara', start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        });
        gsap.from(mascara, {
          letterSpacing: '0.22em', opacity: 0.25, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: '.mascara', start: 'top 78%', once: true }
        });
      }
      // galeria horizontal pinada (desktop)
      var mm = gsap.matchMedia();
      mm.add('(min-width: 861px)', function () {
        var trilho = document.getElementById('hscroll-trilho');
        var secao = document.getElementById('trabalhos');
        if (!trilho || !secao) return;
        var distancia = function () { return Math.max(0, trilho.scrollWidth - window.innerWidth); };
        var tween = gsap.to(trilho, {
          x: function () { return -distancia(); },
          ease: 'none',
          scrollTrigger: {
            trigger: secao,
            start: 'top top',
            end: function () { return '+=' + distancia(); },
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });
        // parallax leve nas fotos durante o passeio horizontal
        gsap.utils.toArray('.hscroll .foto img').forEach(function (img) {
          gsap.fromTo(img, { xPercent: -3.5 }, {
            xPercent: 3.5, ease: 'none',
            scrollTrigger: { trigger: img.closest('.foto'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true }
          });
        });
        return function () { gsap.set(trilho, { x: 0 }); };
      });
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }
  } else {
    // sem GSAP ou reduced-motion: tudo visível, linha dourada cheia
    document.querySelectorAll('.linha-ouro').forEach(function (l) { l.style.transform = 'scaleX(1)'; });
  }
})();

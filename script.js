// Reveal suave ao rolar
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visivel');
      observador.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observador.observe(el));

// Parallax leve na foto do hero (só desktop, respeita reduced-motion)
const fotoHero = document.querySelector('.hero-foto img');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fotoHero && !semMovimento && window.innerWidth > 860) {
  let agendado = false;
  window.addEventListener('scroll', () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY, 600);
      fotoHero.style.transform = `translateY(${y * 0.05}px)`;
      agendado = false;
    });
  }, { passive: true });
}

// Lightbox simples da galeria
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxLegenda = document.getElementById('lightbox-legenda');

function fecharLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.style.overflow = '';
}

document.querySelectorAll('.galeria .foto').forEach((fig) => {
  fig.addEventListener('click', () => {
    const img = fig.querySelector('img');
    const legenda = fig.querySelector('figcaption');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxLegenda.textContent = legenda ? legenda.textContent : '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  });
});

document.getElementById('lightbox-fechar').addEventListener('click', fecharLightbox);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) fecharLightbox(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.hidden) fecharLightbox(); });

/* ═══════════════════════════════════════════
   SUN STERIFAAB — MAIN JAVASCRIPT
═══════════════════════════════════════════ */

'use strict';

// ─── HERO SLIDESHOW ──────────────────────────
(function initHeroSlider() {
  const slides      = document.querySelectorAll('.hero-slide');
  const dots        = document.querySelectorAll('.hero-dot');
  const prevBtn     = document.getElementById('heroPrev');
  const nextBtn     = document.getElementById('heroNext');
  const heroBgImg   = document.querySelector('.hero-bg-img');
  let current       = 0;
  let timer         = null;
  const INTERVAL    = 5500;

  if (!slides.length) return;

  // Trigger parallax zoom on load
  requestAnimationFrame(() => {
    setTimeout(() => heroBgImg && heroBgImg.classList.add('zoomed'), 100);
  });

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current] && dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current] && dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(next, INTERVAL);
  }

  prevBtn && prevBtn.addEventListener('click', () => { prev(); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { next(); startAuto(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); startAuto(); }));

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { next(); startAuto(); }
    if (e.key === 'ArrowLeft')  { prev(); startAuto(); }
  });

  // Touch swipe on hero
  let heroTouchX = 0;
  const heroEl = document.getElementById('home');
  if (heroEl) {
    heroEl.addEventListener('touchstart', e => { heroTouchX = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const diff = heroTouchX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); startAuto(); }
    }, { passive: true });
  }

  startAuto();
})();

// ─── NAV SCROLL ─────────────────────────────
const navbar = document.getElementById('navbar');
const floatingCTA = document.getElementById('floatingCTA');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Hide floating CTA near footer
  const footer = document.getElementById('footer');
  if (footer) {
    const rect = footer.getBoundingClientRect();
    const nearFooter = rect.top < window.innerHeight + 80;
    floatingCTA.classList.toggle('hide', nearFooter);
  }
}, { passive: true });

// ─── MOBILE DRAWER ──────────────────────────
const hamburger     = document.getElementById('hamburger');
const mobileDrawer  = document.getElementById('mobileDrawer');
const drawerOverlay = document.getElementById('drawerOverlay');
const drawerClose   = document.getElementById('drawerClose');
const drawerLinks   = document.querySelectorAll('.drawer-link, .drawer-cta');

function openDrawer() {
  mobileDrawer.classList.add('open');
  drawerOverlay.classList.add('active');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  mobileDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  mobileDrawer.classList.remove('open');
  drawerOverlay.classList.remove('active');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  mobileDrawer.classList.contains('open') ? closeDrawer() : openDrawer();
});
drawerClose.addEventListener('click', closeDrawer);
drawerOverlay.addEventListener('click', closeDrawer);
drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));

// ESC to close
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDrawer();
});

// ─── COUNTER ANIMATION ──────────────────────
const statNumbers = document.querySelectorAll('.stat-number');
let countersStarted = false;

function animateCounters() {
  if (countersStarted) return;
  countersStarted = true;

  statNumbers.forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || (target >= 98 ? '%' : '+');
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}

// ─── INTERSECTION OBSERVER (Scroll animations) ──
const fadeEls = document.querySelectorAll(
  '.stat-item, .product-card, .cert-card, .feature-row, .hero-content, .hero-image-wrap, .testi-card'
);

const statsSection = document.getElementById('stats');

const observerOpts = { threshold: 0.15 };

const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, observerOpts);

fadeEls.forEach((el, i) => {
  el.classList.add('fade-in');
  el.style.transitionDelay = `${(i % 6) * 0.07}s`;
  fadeObserver.observe(el);
});

const statsObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    animateCounters();
    statsObserver.disconnect();
  }
}, { threshold: 0.3 });

if (statsSection) statsObserver.observe(statsSection);

// ─── PRODUCT CARD SLIDER (Touch + Dots) ─────
function initSlider(trackId, dotsId, prevId, nextId, isAutoplay) {
  const track = document.getElementById(trackId);
  const dotsContainer = document.getElementById(dotsId);
  if (!track) return;

  const cards = track.querySelectorAll('.slide-card, .testi-card');
  let current = 0;
  let autoplayTimer = null;
  let touchStartX = 0;
  let touchDiff = 0;

  function getVisibleCount() {
    const w = window.innerWidth;
    if (trackId === 'sliderTrack') {
      if (w >= 1024) return 3;
      if (w >= 640) return 2;
      return 1;
    }
    return w >= 1024 ? 3 : 1;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  // Build dots
  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const max = getMaxIndex() + 1 - (getVisibleCount() - 1);
    const count = Math.max(1, cards.length - getVisibleCount() + 1);
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.classList.add('dot');
      btn.setAttribute('aria-label', `Slide ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(btn);
    }
    updateDots();
  }

  function updateDots() {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    const max = getMaxIndex();
    current = Math.max(0, Math.min(index, max));
    const cardEl = cards[0];
    const gap = 20;
    const cardW = cardEl.offsetWidth + gap;
    track.style.transform = `translateX(-${current * cardW}px)`;
    updateDots();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // Buttons
  const prevBtn = document.getElementById(prevId);
  const nextBtn = document.getElementById(nextId);
  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Autoplay (desktop only)
  function startAutoplay() {
    if (!isAutoplay || window.innerWidth < 1024) return;
    autoplayTimer = setInterval(() => {
      if (current >= getMaxIndex()) { current = -1; }
      next();
    }, 4000);
  }
  function stopAutoplay() { clearInterval(autoplayTimer); }

  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);

  // Touch swipe
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    touchDiff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(touchDiff) > 40) {
      touchDiff > 0 ? next() : prev();
    }
  }, { passive: true });

  // Keyboard
  track.setAttribute('tabindex', '0');
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft')  prev();
  });

  // Init
  buildDots();
  startAutoplay();

  // Rebuild on resize
  window.addEventListener('resize', debounce(() => {
    buildDots();
    goTo(current);
  }, 200));
}

initSlider('sliderTrack', 'sliderDots', 'sliderPrev', 'sliderNext', true);

// Testimonials slider (no autoplay)
function initTestiSlider() {
  const track = document.getElementById('testiTrack');
  const dots  = document.getElementById('testiDots');
  if (!track) return;

  const cards = track.querySelectorAll('.testi-card');
  let current = 0;
  let touchStartX = 0;

  function getVisible() { return window.innerWidth >= 1024 ? 3 : 1; }
  function getMax()     { return Math.max(0, cards.length - getVisible()); }

  function buildDots() {
    if (!dots) return;
    dots.innerHTML = '';
    const count = getMax() + 1;
    for (let i = 0; i < count; i++) {
      const d = document.createElement('button');
      d.classList.add('dot');
      d.setAttribute('aria-label', `Testimonial ${i + 1}`);
      d.addEventListener('click', () => goTo(i));
      dots.appendChild(d);
    }
    updateDots();
  }

  function updateDots() {
    dots && dots.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function goTo(i) {
    current = Math.max(0, Math.min(i, getMax()));
    const w = cards[0].offsetWidth + 20;
    track.style.transform = `translateX(-${current * w}px)`;
    updateDots();
  }

  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? goTo(current + 1) : goTo(current - 1);
  }, { passive: true });

  buildDots();
  window.addEventListener('resize', debounce(() => { buildDots(); goTo(current); }, 200));
}
initTestiSlider();

// ─── FOOTER ACCORDION (Mobile) ───────────────
const footerToggles = document.querySelectorAll('.footer-col-toggle');
footerToggles.forEach(btn => {
  btn.addEventListener('click', () => {
    if (window.innerWidth >= 768) return; // desktop: always visible
    const list = btn.nextElementSibling;
    const isOpen = list.classList.contains('open');
    // close all
    document.querySelectorAll('.footer-links').forEach(l => l.classList.remove('open'));
    document.querySelectorAll('.footer-col-toggle').forEach(b => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
    if (!isOpen) {
      list.classList.add('open');
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// ─── CONTACT FORM ────────────────────────────
const quoteForm = document.getElementById('quoteForm');
const toast     = document.getElementById('toast');

if (quoteForm) {
  quoteForm.addEventListener('submit', function(e) {
    e.preventDefault();

    // Basic validation
    const requiredInputs = quoteForm.querySelectorAll('[required]');
    let valid = true;
    requiredInputs.forEach(input => {
      if (!input.value.trim()) {
        input.style.borderColor = '#EF4444';
        valid = false;
        input.addEventListener('input', () => { input.style.borderColor = ''; }, { once: true });
      }
    });

    if (!valid) return;

    // Simulate submission
    const submitBtn = quoteForm.querySelector('.form-submit');
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    setTimeout(() => {
      quoteForm.reset();
      submitBtn.textContent = 'Send Inquiry →';
      submitBtn.disabled = false;
      showToast();
    }, 1200);
  });
}

function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ─── SMOOTH SCROLL for anchor links ──────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href').slice(1);
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
});

// ─── UTILITY ─────────────────────────────────
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ─── CURSOR GLOW (desktop only) ──────────────
(function initCursorGlow() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  let mouseX = -200, mouseY = -200;
  let curX   = -200, curY   = -200;
  const EASE = 0.14; // trail smoothness

  function lerp(a, b, t) { return a + (b - a) * t; }

  (function tick() {
    curX = lerp(curX, mouseX, EASE);
    curY = lerp(curY, mouseY, EASE);
    glow.style.left = curX + 'px';
    glow.style.top  = curY + 'px';
    requestAnimationFrame(tick);
  })();

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.classList.remove('hidden');
  }, { passive: true });

  document.addEventListener('mouseleave', () => glow.classList.add('hidden'));

  // Expand on interactive elements
  const hoverSel = 'a, button, [role="button"], .product-card, .stat-item, .cert-card, .industry-pill, .slide-card, .testi-card, .social-btn, input, select, textarea';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverSel)) glow.classList.add('is-hovering');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverSel)) glow.classList.remove('is-hovering');
  });

  // Squeeze on click
  document.addEventListener('mousedown', () => glow.classList.add('is-clicking'));
  document.addEventListener('mouseup',   () => glow.classList.remove('is-clicking'));
})();



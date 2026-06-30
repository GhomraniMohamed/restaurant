/**
 * Les Palmiers Restaurant — script.js
 * ====================================
 * Handles: loader, navbar scroll, dark mode, mobile menu,
 * menu tabs, gallery lightbox, testimonials slider,
 * reveal animations, stat counters, form validation,
 * scroll-to-top, and nav active links.
 */

'use strict';

/* ============================================================
   UTILITY HELPERS
   ============================================================ */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/* ============================================================
   1. LOADING SCREEN
   ============================================================ */
window.addEventListener('load', () => {
  const loader = $('#loader');
  if (!loader) return;
  // Wait slightly longer than CSS animation (1.8s)
  setTimeout(() => {
    loader.classList.add('hidden');
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 2100);
});

/* ============================================================
   2. SET CURRENT YEAR IN FOOTER
   ============================================================ */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* Set minimum date for reservation to today */
const dateInput = $('#res-date');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

/* ============================================================
   3. STICKY / TRANSPARENT NAVBAR + ACTIVE LINKS
   ============================================================ */
const navbar = $('#navbar');
const navLinks = $$('.nav-links a');
const sections = $$('main > section[id], main section[id]');

function updateNavbar() {
  const scrolled = window.scrollY > 60;
  navbar.classList.toggle('scrolled', scrolled);
}

function updateActiveLink() {
  const scrollPos = window.scrollY + 120;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const id     = section.getAttribute('id');
    if (scrollPos >= top && scrollPos < bottom) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}

window.addEventListener('scroll', () => {
  updateNavbar();
  updateActiveLink();
  handleReveal();
  handleScrollTopVisibility();
}, { passive: true });

updateNavbar();
updateActiveLink();

/* ============================================================
   4. DARK MODE TOGGLE
   ============================================================ */
const darkBtn   = $('#darkModeToggle');
const darkIcon  = darkBtn ? darkBtn.querySelector('i') : null;
const savedTheme = localStorage.getItem('lp-theme') || 'light';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (darkIcon) {
    darkIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
  localStorage.setItem('lp-theme', theme);
}

applyTheme(savedTheme);

if (darkBtn) {
  darkBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

/* ============================================================
   5. MOBILE HAMBURGER MENU
   ============================================================ */
const hamburger  = $('#hamburger');
const mobileMenu = $('#mobileMenu');
const mobileLinks = $$('.mobile-link');

function toggleMobileMenu(open) {
  hamburger.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', !open);
  hamburger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    toggleMobileMenu(!isOpen);
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)) {
      toggleMobileMenu(false);
    }
  });
}

/* ============================================================
   6. SMOOTH SCROLL (for older browsers)
   ============================================================ */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href   = anchor.getAttribute('href');
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navH   = navbar ? navbar.offsetHeight : 0;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   7. MENU CATEGORY TABS
   ============================================================ */
const tabBtns  = $$('.tab-btn');
const menuCards = $$('.menu-card');

function showCategory(cat) {
  menuCards.forEach(card => {
    const match = card.dataset.cat === cat;
    card.classList.toggle('visible', match);
    // re-trigger reveal animation when tab switches
    if (match) {
      card.classList.remove('visible-anim');
      requestAnimationFrame(() => card.classList.add('visible-anim'));
    }
  });

  tabBtns.forEach(btn => {
    const active = btn.dataset.cat === cat;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active);
  });
}

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => showCategory(btn.dataset.cat));
});

// Show first category on load
showCategory('starters');

/* ============================================================
   8. GALLERY LIGHTBOX
   ============================================================ */
const galleryItems  = $$('.masonry-item');
const lightbox      = $('#lightbox');
const lightboxImg   = $('#lightboxImg');
const lightboxCaption = $('#lightboxCaption');
const lightboxClose = $('#lightboxClose');
const lightboxPrev  = $('#lightboxPrev');
const lightboxNext  = $('#lightboxNext');

let currentLbIndex = 0;

function openLightbox(index) {
  currentLbIndex = index;
  const item = galleryItems[index];
  lightboxImg.src = item.dataset.src;
  lightboxImg.alt = item.querySelector('img').alt;
  lightboxCaption.textContent = item.dataset.caption || '';
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  galleryItems[currentLbIndex].focus();
}

function navigateLightbox(dir) {
  currentLbIndex = (currentLbIndex + dir + galleryItems.length) % galleryItems.length;
  const item = galleryItems[currentLbIndex];
  lightboxImg.style.opacity = '0';
  setTimeout(() => {
    lightboxImg.src = item.dataset.src;
    lightboxImg.alt = item.querySelector('img').alt;
    lightboxCaption.textContent = item.dataset.caption || '';
    lightboxImg.style.opacity = '1';
  }, 200);
}

lightboxImg.style.transition = 'opacity 0.25s ease';

galleryItems.forEach((item, i) => {
  item.addEventListener('click', () => openLightbox(i));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
lightboxNext.addEventListener('click', () => navigateLightbox(1));

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});

/* ============================================================
   9. TESTIMONIALS SLIDER
   ============================================================ */
const track  = $('#tSliderTrack');
const tCards = $$('.tcard', track);
const tPrev  = $('#tPrev');
const tNext  = $('#tNext');
const dotsContainer = $('#tDots');

let tCurrent = 0;
let tAutoInterval;

// Build dots
tCards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'tslider-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Go to review ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});

function goToSlide(index) {
  tCurrent = (index + tCards.length) % tCards.length;
  track.style.transform = `translateX(-${tCurrent * 100}%)`;
  $$('.tslider-dot', dotsContainer).forEach((d, i) => d.classList.toggle('active', i === tCurrent));
}

tPrev.addEventListener('click', () => { goToSlide(tCurrent - 1); resetAuto(); });
tNext.addEventListener('click', () => { goToSlide(tCurrent + 1); resetAuto(); });

function startAuto() {
  tAutoInterval = setInterval(() => goToSlide(tCurrent + 1), 5500);
}
function resetAuto() {
  clearInterval(tAutoInterval);
  startAuto();
}

startAuto();

// Pause on hover
if (track) {
  track.addEventListener('mouseenter', () => clearInterval(tAutoInterval));
  track.addEventListener('mouseleave', startAuto);
}

/* ============================================================
   10. REVEAL ON SCROLL (IntersectionObserver)
   ============================================================ */
const revealEls = $$('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

function handleReveal() {
  // Fallback for browsers without IntersectionObserver (legacy)
  if (!window.IntersectionObserver) {
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) el.classList.add('visible');
    });
  }
}

/* ============================================================
   11. ANIMATED STAT COUNTERS
   ============================================================ */
const statNums = $$('.stat-num');

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000; // ms
  const step = 16; // ~60fps
  const increment = (target / duration) * step;
  let current = 0;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      el.textContent = target.toLocaleString();
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current).toLocaleString();
    }
  }, step);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

statNums.forEach(n => statObserver.observe(n));

/* ============================================================
   12. RESERVATION FORM VALIDATION & SUBMISSION
   ============================================================ */
const resForm  = $('#reservationForm');
const formNote = $('#formNote');

if (resForm) {
  resForm.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('[required]', resForm);
    let valid = true;

    fields.forEach(field => {
      field.style.borderColor = '';
      if (!field.value.trim()) {
        field.style.borderColor = '#e05c5c';
        valid = false;
      }
    });

    // Basic email check
    const emailField = $('#res-email');
    if (emailField && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
      emailField.style.borderColor = '#e05c5c';
      valid = false;
    }

    if (!valid) {
      formNote.style.color = '#e05c5c';
      formNote.textContent = 'Please fill in all required fields correctly.';
      return;
    }

    // Simulate submission
    const btn = resForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      resForm.reset();
      btn.textContent = 'Confirm Reservation';
      btn.disabled = false;
      formNote.style.color = '#C9A84C';
      formNote.textContent = '✓ Your reservation request has been received. We will confirm shortly!';
      setTimeout(() => { formNote.textContent = ''; }, 6000);
    }, 1600);
  });
}

/* ============================================================
   13. NEWSLETTER FORM
   ============================================================ */
const newsletterForm = $('#newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input[type="email"]');
    if (input && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      input.value = '';
      input.placeholder = '✓ Subscribed! Thank you.';
      setTimeout(() => { input.placeholder = 'Your email address'; }, 4000);
    }
  });
}

/* ============================================================
   14. SCROLL-TO-TOP BUTTON
   ============================================================ */
const scrollTopBtn = $('#scrollTop');

function handleScrollTopVisibility() {
  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  }
}

if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   15. LAZY IMAGE LOADING (IntersectionObserver polyfill)
   ============================================================ */
// Native loading="lazy" is set on all images; this is an enhancement.
if ('loading' in HTMLImageElement.prototype === false) {
  $$('img[loading="lazy"]').forEach(img => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.src = e.target.dataset.src || e.target.src;
          obs.unobserve(e.target);
        }
      });
    });
    obs.observe(img);
  });
}

/* ============================================================
   INIT COMPLETE
   ============================================================ */
console.log('%c Les Palmiers Restaurant ', 'background:#1A2B1F;color:#C9A84C;font-size:14px;padding:6px 12px;border-radius:4px;');
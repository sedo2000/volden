const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

const body = document.body;
const site = $('#site');
const main = $('#main');
const intro = $('#intro');
const skipIntro = $('#skipIntro');
const lightbox = $('#lightbox');
let introFinished = !intro;
let lightboxOpen = false;
let introTimer;
let lightboxTimer;

function syncOverlays() {
  const introActive = Boolean(intro && !introFinished);
  const shouldLock = introActive || lightboxOpen;
  body.classList.toggle('is-locked', shouldLock);

  if (site) {
    if (shouldLock) {
      site.setAttribute('inert', '');
      site.setAttribute('aria-hidden', 'true');
    } else {
      site.removeAttribute('inert');
      site.removeAttribute('aria-hidden');
    }
  }
}

function finishIntro(focusMain = false) {
  if (!intro || introFinished) return;
  introFinished = true;
  window.clearTimeout(introTimer);
  intro.classList.add('is-complete');
  syncOverlays();

  window.setTimeout(() => {
    intro.hidden = true;
    if (focusMain && main) main.focus({ preventScroll: true });
  }, reducedMotion.matches ? 0 : 1100);
}

if (intro) {
  syncOverlays();
  if (reducedMotion.matches) {
    finishIntro();
  } else {
    introTimer = window.setTimeout(() => finishIntro(), 6200);
    skipIntro?.addEventListener('click', () => finishIntro(true));
    intro.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') finishIntro(true);
    });
  }
  reducedMotion.addEventListener?.('change', (event) => {
    if (event.matches) finishIntro();
  });
}

// Mobile navigation.
const menuToggle = $('.menu-toggle');
const mobileNav = $('#mobileNav');

function setMenu(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.classList.toggle('is-open', open);
}

menuToggle?.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

$$('a', mobileNav || document.createElement('div')).forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

window.matchMedia('(min-width: 761px)').addEventListener?.('change', (event) => {
  if (event.matches) setMenu(false);
});

// Same-page navigation keeps the experience smooth without a page reload.
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', href);
  });
});

// Scroll-triggered editorial reveals.
const revealItems = $$('[data-reveal]');
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  document.documentElement.classList.add('reveal-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
}

reducedMotion.addEventListener?.('change', (event) => {
  if (!event.matches) return;
  document.documentElement.classList.remove('reveal-ready');
  revealItems.forEach((item) => item.classList.add('is-visible'));
});

// Keep the primary navigation oriented to the section in view.
const desktopLinks = $$('.desktop-nav a');
const observedSections = desktopLinks
  .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
  .filter(Boolean);

if ('IntersectionObserver' in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      desktopLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

// A single, restrained glitch on the hero mark; never on the photograph.
const heroWordmark = $('.hero__wordmark');
let glitchTimer;
heroWordmark?.addEventListener('mouseenter', () => {
  if (reducedMotion.matches) return;
  window.clearTimeout(glitchTimer);
  heroWordmark.classList.remove('is-glitching');
  void heroWordmark.offsetWidth;
  heroWordmark.classList.add('is-glitching');
  glitchTimer = window.setTimeout(() => heroWordmark.classList.remove('is-glitching'), 220);
});

// Fullscreen archive viewer with keyboard navigation and focus containment.
const galleryItems = $$('[data-gallery-item]').map((button) => {
  const image = $('img', button);
  return {
    button,
    src: image?.getAttribute('src') || '',
    alt: image?.getAttribute('alt') || '',
    title: button.dataset.title || 'VOLDEN archive',
    meta: button.dataset.meta || 'VISUAL EXPERIMENT',
  };
});
const lightboxImage = $('#lightboxImage');
const lightboxTitle = $('#lightboxTitle');
const lightboxMeta = $('#lightboxMeta');
const lightboxCounter = $('#lightboxCounter');
const lightboxClose = $('.lightbox__close');
let activeGalleryIndex = 0;
let lastGalleryTrigger = null;

function renderLightbox(index) {
  if (!galleryItems.length) return;
  activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeGalleryIndex];
  if (lightboxImage) {
    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt;
  }
  if (lightboxTitle) lightboxTitle.textContent = item.title;
  if (lightboxMeta) lightboxMeta.textContent = item.meta;
  if (lightboxCounter) lightboxCounter.textContent = `${String(activeGalleryIndex + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
}

function openLightbox(index, trigger) {
  if (!lightbox || !galleryItems.length) return;
  window.clearTimeout(lightboxTimer);
  lastGalleryTrigger = trigger || document.activeElement;
  lightboxOpen = true;
  renderLightbox(index);
  lightbox.hidden = false;
  syncOverlays();
  window.requestAnimationFrame(() => lightbox.classList.add('is-open'));
  lightboxClose?.focus({ preventScroll: true });
}

function closeLightbox() {
  if (!lightbox || !lightboxOpen) return;
  lightboxOpen = false;
  lightbox.classList.remove('is-open');
  syncOverlays();
  lightboxTimer = window.setTimeout(() => {
    lightbox.hidden = true;
    if (lastGalleryTrigger instanceof HTMLElement) lastGalleryTrigger.focus({ preventScroll: true });
  }, reducedMotion.matches ? 0 : 250);
}

galleryItems.forEach((item, index) => {
  item.button.addEventListener('click', () => openLightbox(index, item.button));
});

lightbox?.addEventListener('click', (event) => {
  if (event.target.closest('[data-lightbox-close]')) closeLightbox();
});
$('#lightboxPrev')?.addEventListener('click', () => renderLightbox(activeGalleryIndex - 1));
$('#lightboxNext')?.addEventListener('click', () => renderLightbox(activeGalleryIndex + 1));

document.addEventListener('keydown', (event) => {
  if (lightboxOpen && lightbox) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderLightbox(activeGalleryIndex + 1);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderLightbox(activeGalleryIndex - 1);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = $$('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])', lightbox);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }
  if (event.key === 'Escape') setMenu(false);
});

// Desktop-only custom cursor. Touch devices keep the native interaction model.
const cursorDot = $('.cursor-dot');
const cursorRing = $('.cursor-ring');
let cursorEnabled = false;
let cursorInitialized = false;

function disableCursor() {
  cursorEnabled = false;
  body.classList.remove('has-cursor', 'cursor-active', 'cursor-hover');
}

function enableCursor() {
  if (!finePointer.matches || reducedMotion.matches || !cursorDot || !cursorRing) {
    disableCursor();
    return;
  }
  cursorEnabled = true;
  body.classList.add('has-cursor');
  if (cursorInitialized) return;
  cursorInitialized = true;

  document.addEventListener('mousemove', (event) => {
    if (!cursorEnabled) return;
    const { clientX: x, clientY: y } = event;
    cursorDot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    cursorRing.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    body.classList.add('cursor-active');
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => body.classList.remove('cursor-active'));
  document.documentElement.addEventListener('mouseenter', () => {
    if (cursorEnabled) body.classList.add('cursor-active');
  });
  $$('a, button').forEach((element) => {
    element.addEventListener('mouseenter', () => {
      if (cursorEnabled) body.classList.add('cursor-hover');
    });
    element.addEventListener('mouseleave', () => body.classList.remove('cursor-hover'));
  });
}

enableCursor();
finePointer.addEventListener?.('change', enableCursor);
reducedMotion.addEventListener?.('change', (event) => {
  if (event.matches) disableCursor();
  else enableCursor();
});

const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

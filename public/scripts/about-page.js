/* ==========================================================================
   Travel to Mangistau — /about Page Controller (3D Prado 120 + Global UX)
   ========================================================================== */

import { initTripPlanner } from './planner.js?v=18';
import { initAktauLiveBar } from './expedition-widgets.js?v=24';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Hero-Aware Solid Header + Progress Fallback */
function initScrollFallbacks() {
  const header = document.getElementById('site-header');
  const hero = document.querySelector('.hero, .tour-hero');
  const progress = document.getElementById('scroll-progress');
  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (header) {
      if (!hero) {
        header.classList.add('is-scrolled');
      } else {
        const headerH = header.offsetHeight || 72;
        header.classList.toggle('is-scrolled', hero.getBoundingClientRect().bottom <= headerH + 16);
      }
    }
    if (!supportsScrollTimeline && progress) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, y / scrollable)})`;
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* 2. Mobile Nav Drawer */
function initMobileNav() {
  const dialog = document.getElementById('mobile-nav-dialog');
  const openBtn = document.getElementById('open-mobile-nav');
  const closeBtn = document.getElementById('close-mobile-nav');

  openBtn?.addEventListener('click', () => dialog?.showModal());
  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* 3. Global Back-to-Top */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  const ring = btn?.querySelector('.back-to-top__progress');
  if (!btn) return;
  const CIRC = 132;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    btn.classList.toggle('is-visible', y > 420);
    if (ring) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      ring.style.strokeDashoffset = String(CIRC * (1 - Math.min(1, Math.max(0, y / scrollable))));
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  });
}

/* 4. Global Quick-Contact Widget */
function initQuickContact() {
  const root = document.getElementById('quick-contact');
  const trigger = document.getElementById('quick-contact-trigger');
  const menu = document.getElementById('quick-contact-menu');
  const chatIcon = document.getElementById('qc-icon-chat');
  const closeIcon = document.getElementById('qc-icon-close');
  if (!root || !trigger || !menu) return;

  const setOpen = (open) => {
    root.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    if (chatIcon) chatIcon.hidden = open;
    if (closeIcon) closeIcon.hidden = !open;
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!root.classList.contains('is-open'));
  });
  document.addEventListener('click', (e) => {
    if (root.classList.contains('is-open') && !root.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      trigger.focus();
    }
  });
}

/* 5. Lazy-Load 3D Prado 120 Only When Scrolled Near #expedition-rig */
function initLazyPrado3D() {
  const stage = document.getElementById('prado-3d-stage');
  if (!stage) return;

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    import('./prado-3d.js?v=25')
      .then(({ initPrado3D }) => initPrado3D(stage))
      .catch((err) => {
        console.error('Failed to load 3D Prado showcase:', err);
      });
  };

  if (window.location.hash === '#expedition-rig' || typeof IntersectionObserver === 'undefined') {
    load();
    return;
  }

  const rigSection = document.getElementById('expedition-rig') || stage;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    },
    { rootMargin: '320px 0px' }
  );
  observer.observe(rigSection);

  // Also trigger immediately if user taps any control button before observer fires
  rigSection.addEventListener('pointerdown', load, { once: true, passive: true });
}

initScrollFallbacks();
initAktauLiveBar();
initLazyPrado3D();
initTripPlanner();
initMobileNav();
initBackToTop();
initQuickContact();

/* ==========================================================================
   Travel to Mangistau — Shared Tours Catalog & Tour Detail Page Interactivity
   ========================================================================== */

import { initTripPlanner } from './planner.js?v=18';
import { initTourRouteMap } from './tour-map.js?v=23';
import { initGroupDepartures, initAktauLiveBar } from './expedition-widgets.js?v=23';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function bindBackdropDismiss(dialog) {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* 1. Hero-Aware Solid Header + Top Progress Bar Fallback */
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

/* 2. Multi-Route Tabs (5-Day, 3-Day, 2-Day) */
function initRouteTabs() {
  const tabs = document.querySelectorAll('[data-itinerary-tab]');
  const panels = document.querySelectorAll('[data-itinerary-panel]');
  if (!tabs.length || !panels.length) return;

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = btn.getAttribute('data-itinerary-tab');
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      panels.forEach((p) => {
        p.hidden = p.getAttribute('data-itinerary-panel') !== idx;
      });
    });
  });
}

/* 3. Catalog Duration Filters (/tours) */
function initCatalogFilters() {
  const filterBtns = document.querySelectorAll('[data-route-filter]');
  const cards = document.querySelectorAll('[data-route-category]');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-route-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        const cat = card.getAttribute('data-route-category');
        card.hidden = filter !== 'all' && cat !== filter;
      });
    });
  });
}

/* 4. Mobile Menu Drawer */
function initMobileNav() {
  const dialog = document.getElementById('mobile-nav-dialog');
  const openBtn = document.getElementById('open-mobile-nav');
  const closeBtn = document.getElementById('close-mobile-nav');

  openBtn?.addEventListener('click', () => dialog?.showModal());
  closeBtn?.addEventListener('click', () => dialog?.close());
  bindBackdropDismiss(dialog);
}

/* 6. Global Back-to-Top */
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

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  });
}

/* 7. Global Quick-Contact Widget */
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

initScrollFallbacks();
initRouteTabs();
initCatalogFilters();
initTourRouteMap();
initGroupDepartures();
initAktauLiveBar();
initMobileNav();
initTripPlanner();
initBackToTop();
initQuickContact();

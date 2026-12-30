/* ==========================================================================
   Travel to Mangistau — /faq Interactive Search & Category Filter Controller
   ========================================================================== */

import { initTripPlanner } from './planner.js?v=18';
import { initSeasonAndPacking, initAktauLiveBar } from './expedition-widgets.js?v=25';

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

/* 2. Live Search + Category Filter */
function initFaqFilters() {
  const input = document.getElementById('faq-search-input');
  const clearBtn = document.getElementById('faq-search-clear');
  const catBtns = document.querySelectorAll('[data-faq-cat]');
  const sections = document.querySelectorAll('[data-faq-section]');
  const countEl = document.getElementById('faq-visible-count');
  const emptyEl = document.getElementById('faq-empty-state');
  const resetBtn = document.getElementById('faq-reset-filters');

  let activeCat = 'all';

  const apply = () => {
    const q = (input?.value || '').trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = !q;

    let visibleTotal = 0;

    sections.forEach((sec) => {
      const secId = sec.getAttribute('data-faq-section');
      const catMatch = activeCat === 'all' || secId === activeCat;
      const items = sec.querySelectorAll('.faq-item');
      let secVisible = 0;

      items.forEach((item) => {
        const text = (item.textContent || '').toLowerCase();
        const show = catMatch && (!q || text.includes(q));
        item.hidden = !show;
        if (show) {
          secVisible += 1;
          visibleTotal += 1;
          if (q) item.open = true;
        }
      });

      sec.hidden = secVisible === 0;
    });

    if (countEl) countEl.textContent = String(visibleTotal);
    if (emptyEl) emptyEl.hidden = visibleTotal > 0;
  };

  catBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.getAttribute('data-faq-cat') || 'all';
      catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
  });

  input?.addEventListener('input', apply);

  clearBtn?.addEventListener('click', () => {
    if (input) input.value = '';
    apply();
    input?.focus();
  });

  resetBtn?.addEventListener('click', () => {
    if (input) input.value = '';
    activeCat = 'all';
    catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-faq-cat') === 'all')));
    apply();
  });

  apply();
}

/* 3. Mobile Nav Drawer */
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

/* 4. Global Back-to-Top */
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

/* 5. Global Quick-Contact Widget */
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
initSeasonAndPacking();
initAktauLiveBar();
initFaqFilters();
initTripPlanner();
initMobileNav();
initBackToTop();
initQuickContact();

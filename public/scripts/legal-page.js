/* ==========================================================================
   Travel to Mangistau — /privacy Page Controller
   Accessible 4-tab switcher with URL hash sync + 1-tap IBAN/SWIFT copy
   ========================================================================== */

import { initTripPlanner } from './planner.js?v=17';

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

/* 2. Accessible 4-Tab Switcher with Hash Deep-Linking */
function initLegalTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-legal-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-legal-panel]'));
  if (!tabs.length || !panels.length) return;

  const activate = (id, pushHash = false) => {
    const valid = tabs.some((t) => t.getAttribute('data-legal-tab') === id);
    const targetId = valid ? id : tabs[0].getAttribute('data-legal-tab');

    tabs.forEach((t) => {
      const on = t.getAttribute('data-legal-tab') === targetId;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });

    panels.forEach((p) => {
      p.hidden = p.getAttribute('data-legal-panel') !== targetId;
    });

    if (pushHash && targetId) {
      history.replaceState(null, '', `#${targetId}`);
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activate(tab.getAttribute('data-legal-tab'), true);
    });
  });

  const initialHash = window.location.hash.replace(/^#/, '');
  activate(initialHash || 'payment-refund', false);

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (h) activate(h, false);
  });
}

/* 3. 1-Tap Copy for IBAN / SWIFT / IIN */
function initCopyButtons() {
  document.querySelectorAll('[data-copy-val]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy-val') || '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        btn.classList.add('is-copied');
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = orig;
        }, 1600);
      } catch {
        /* Clipboard unavailable */
      }
    });
  });
}

/* 4. Mobile Nav Drawer */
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

/* 5. Global Back-to-Top */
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

/* 6. Global Quick-Contact Widget */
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
initLegalTabs();
initCopyButtons();
initTripPlanner();
initMobileNav();
initBackToTop();
initQuickContact();

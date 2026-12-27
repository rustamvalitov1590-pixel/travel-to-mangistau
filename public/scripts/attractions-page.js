/* ==========================================================================
   Travel to Mangistau — /attractions Page Controller
   Category filters, 3-photo card switcher, photo lightbox, custom route trigger
   ========================================================================== */

import { initTripPlanner } from './planner.js?v=15';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* 2. Category Filters */
function initCategoryFilters() {
  const btns = document.querySelectorAll('[data-place-filter]');
  const cards = document.querySelectorAll('[data-place-category]');
  const countEl = document.getElementById('places-visible-count');
  const sacredNote = document.getElementById('attractions-sacred-note');
  if (!btns.length) return;

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-place-filter') || 'all';
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      let visible = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute('data-place-category');
        const show = filter === 'all' || cat === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (countEl) countEl.textContent = String(visible);
      if (sacredNote) sacredNote.hidden = filter !== 'all' && filter !== 'sacred';
    });
  });
}

/* 3. Per-Card Photo Thumbnails + Expandable Long Copy */
function initCardInteractions(openLightbox) {
  document.querySelectorAll('.place-card').forEach((card) => {
    const mainImg = card.querySelector('.place-card__img');
    const stageBtn = card.querySelector('.place-card__stage');
    const thumbs = Array.from(card.querySelectorAll('.place-thumb'));
    const title = card.querySelector('.place-card__title')?.textContent?.trim() || 'Mangystau';

    const photoList = thumbs.length
      ? thumbs.map((t) => ({
          src: t.getAttribute('data-thumb-src') || '',
          alt: t.getAttribute('data-thumb-alt') || title,
          caption: title,
        }))
      : mainImg
        ? [{ src: mainImg.getAttribute('src') || '', alt: mainImg.alt || title, caption: title }]
        : [];

    let activeIdx = 0;

    thumbs.forEach((thumb, idx) => {
      thumb.addEventListener('click', () => {
        activeIdx = idx;
        thumbs.forEach((t, i) => t.classList.toggle('is-active', i === idx));
        if (mainImg && photoList[idx]) {
          mainImg.src = photoList[idx].src;
          mainImg.alt = photoList[idx].alt;
        }
      });
    });

    stageBtn?.addEventListener('click', () => {
      if (photoList.length) openLightbox(photoList, activeIdx);
    });

    const toggleBtn = card.querySelector('.place-card__toggle');
    const textWrap = card.querySelector('.place-card__text');
    if (toggleBtn && textWrap) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = textWrap.classList.toggle('is-collapsed');
        toggleBtn.textContent = collapsed ? 'Read full story' : 'Show less';
      });
    }
  });
}

/* 4. Curated Photo Gallery + Fullscreen Lightbox */
function initPhotoLightbox() {
  const dialog = document.getElementById('photo-lightbox');
  const closeBtn = document.getElementById('close-photo-lightbox');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const imgEl = document.getElementById('lightbox-img');
  const titleEl = document.getElementById('lightbox-title');

  if (!dialog || !imgEl) return () => {};

  let list = [];
  let index = 0;

  const render = () => {
    const item = list[index];
    if (!item) return;
    imgEl.src = item.src;
    imgEl.alt = item.alt || item.caption || 'Mangystau photo';
    if (titleEl) {
      titleEl.textContent = `${item.caption || 'Mangystau'} · ${index + 1} / ${list.length}`;
    }
    const multi = list.length > 1;
    if (prevBtn) prevBtn.hidden = !multi;
    if (nextBtn) nextBtn.hidden = !multi;
  };

  const openLightbox = (items, startIdx = 0) => {
    list = items;
    index = Math.max(0, Math.min(startIdx, items.length - 1));
    render();
    dialog.showModal();
  };

  const step = (dir) => {
    if (list.length < 2) return;
    index = (index + dir + list.length) % list.length;
    render();
  };

  prevBtn?.addEventListener('click', () => step(-1));
  nextBtn?.addEventListener('click', () => step(1));
  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  // Bind bottom gallery tiles
  const galleryTiles = Array.from(document.querySelectorAll('[data-gallery-tile]'));
  const galleryList = galleryTiles.map((tile) => ({
    src: tile.getAttribute('data-gallery-src') || '',
    alt: tile.getAttribute('data-gallery-alt') || 'Mangystau',
    caption: tile.getAttribute('data-gallery-cap') || 'Mangystau',
  }));

  galleryTiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => openLightbox(galleryList, idx));
  });

  return openLightbox;
}

/* 5. "Add to Custom Route" Buttons -> Pre-fill Trip Planner */
function initCustomPlaceButtons(openPlannerWith) {
  document.querySelectorAll('[data-custom-place]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const place = btn.getAttribute('data-custom-place') || '';
      openPlannerWith({
        days: 'custom',
        notes: place ? `Must-see place: ${place}` : '',
      });
    });
  });
}

/* 6. Mobile Nav Drawer */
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

/* 7. Global Back-to-Top */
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

/* 8. Global Quick-Contact Widget */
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
initCategoryFilters();
const openLightbox = initPhotoLightbox();
initCardInteractions(openLightbox);
const openPlannerWith = initTripPlanner();
initCustomPlaceButtons(openPlannerWith);
initMobileNav();
initBackToTop();
initQuickContact();

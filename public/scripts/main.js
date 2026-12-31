/* ==========================================================================
   Travel to Mangistau — Interactive Terrain (19 Places), Quiz, Live Reviews & Modals
   ========================================================================== */

import {
  WHATSAPP_NUMBER,
  TOUR_PRICING,
  LANDMARKS,
} from './data.js?v=25';
import { initTripPlanner } from './planner.js?v=19';
import {
  initVideoLightbox,
  renderVideoStories,
  initReviewsShowcase,
  initReviewModal,
} from './reviews-ui.js?v=26';
import { initAktauLiveBar } from './expedition-widgets.js?v=26';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* 1. Hero-Aware Solid Header + Scroll-Timeline Fallbacks */
function initScrollFallbacks() {
  const header = document.getElementById('site-header');
  const hero = document.querySelector('.hero, .tour-hero');
  const progress = document.getElementById('scroll-progress');
  const heroMedia = document.getElementById('hero-media-wrap');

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
        const pastHero = hero.getBoundingClientRect().bottom <= headerH + 16;
        header.classList.toggle('is-scrolled', pastHero);
      }
    }

    if (!supportsScrollTimeline) {
      if (progress) {
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progress.style.transform = `scaleX(${Math.min(1, y / scrollable)})`;
      }

      if (heroMedia && !REDUCED_MOTION && y < window.innerHeight * 1.2) {
        const ratio = y / window.innerHeight;
        heroMedia.style.transform = `translateY(${ratio * 16}%) scale(${1 + ratio * 0.08})`;
      }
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

/* 2. Progressive Scroll Reveals */
function initScrollReveals() {
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('has-reveal');
  const targets = document.querySelectorAll('[data-reveal]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* 3. Dynamic 19-Location Mangystau Terrain Scrollytelling + Category Tabs */
function initTerrainShowcase() {
  const mobileStrip = document.getElementById('terrain-mobile-strip');
  const desktopFrames = document.getElementById('terrain-desktop-frames');
  const desktopSteps = document.getElementById('terrain-desktop-steps');
  const captionName = document.getElementById('terrain-caption-name');
  const captionCount = document.getElementById('terrain-caption-count');
  const tabBtns = document.querySelectorAll('[data-terrain-tab]');
  const sacredNote = document.getElementById('terrain-sacred-note');

  if (!mobileStrip || !desktopFrames || !desktopSteps) return;

  let activeObserver = null;

  const filterPlaces = (tab) => {
    if (tab === 'highlights') return LANDMARKS.filter((p) => p.highlight);
    if (tab === 'all') return LANDMARKS;
    return LANDMARKS.filter((p) => p.category === tab);
  };

  const renderCategory = (tab) => {
    const items = filterPlaces(tab);
    const total = items.length;
    const pad = (n) => String(n).padStart(2, '0');

    if (sacredNote) {
      sacredNote.hidden = tab !== 'sacred' && tab !== 'all';
    }

    // Mobile horizontal snap filmstrip
    mobileStrip.innerHTML = items
      .map(
        (p, i) => `
      <article class="terrain-slide">
        <img src="${p.img}" alt="${escapeHtml(p.alt)}" class="terrain-slide__img" width="${p.width}" height="${p.height}" loading="lazy" />
        <div class="terrain-slide__body">
          <span class="terrain-slide__num">${pad(i + 1)} / ${pad(total)}</span>
          <h3 class="terrain-slide__title">${escapeHtml(p.title)}</h3>
          <p class="terrain-slide__desc">${escapeHtml(p.desc)}</p>
        </div>
      </article>`
      )
      .join('');
    mobileStrip.scrollLeft = 0;

    // Desktop sticky frame stack
    desktopFrames.innerHTML = items
      .map(
        (p, i) => `
      <img
        src="${p.img}"
        alt="${escapeHtml(p.alt)}"
        class="terrain-frame__img${i === 0 ? ' is-active' : ''}"
        data-terrain-img="${i}"
        width="${p.width}"
        height="${p.height}"
        loading="lazy"
      />`
      )
      .join('');

    // Desktop step list
    desktopSteps.innerHTML = items
      .map(
        (p, i) => `
      <button type="button" class="terrain-step${i === 0 ? ' is-active' : ''}" data-terrain-step="${i}" aria-current="${i === 0 ? 'true' : 'false'}">
        <span class="terrain-step__num">${pad(i + 1)}</span>
        <span class="terrain-step__title">${escapeHtml(p.title)}</span>
        <span class="terrain-step__desc">${escapeHtml(p.desc)}</span>
      </button>`
      )
      .join('');

    const stepEls = Array.from(desktopSteps.querySelectorAll('[data-terrain-step]'));
    const imgEls = Array.from(desktopFrames.querySelectorAll('[data-terrain-img]'));

    const activate = (idx) => {
      stepEls.forEach((el, i) => {
        const on = i === idx;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-current', on ? 'true' : 'false');
      });
      imgEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      if (captionName && items[idx]) captionName.textContent = items[idx].title;
      if (captionCount) captionCount.textContent = `${pad(idx + 1)} / ${pad(total)}`;
    };

    activate(0);

    stepEls.forEach((el, idx) => {
      el.addEventListener('click', () => activate(idx));
      el.addEventListener('mouseenter', () => {
        if (window.matchMedia('(min-width: 60rem)').matches) activate(idx);
      });
    });

    if (activeObserver) activeObserver.disconnect();
    if ('IntersectionObserver' in window) {
      activeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute('data-terrain-step'));
              if (!Number.isNaN(idx)) activate(idx);
            }
          });
        },
        { rootMargin: '-38% 0px -45% 0px', threshold: 0 }
      );
      stepEls.forEach((el) => activeObserver.observe(el));
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-terrain-tab') || 'highlights';
      tabBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCategory(tab);
    });
  });

  renderCategory('highlights');
}

/* 4. Interactive 4-Step High-Conversion Expedition Quiz */
function initExpeditionQuiz(openPlannerWith) {
  const stepLabel = document.getElementById('quiz-step-label');
  const progressFill = document.getElementById('quiz-progress-fill');
  const questionEl = document.getElementById('quiz-question');
  const optionsEl = document.getElementById('quiz-options');
  const backBtn = document.getElementById('quiz-back-btn');
  const stepView = document.getElementById('quiz-step-view');
  const resultView = document.getElementById('quiz-result-view');

  if (!stepView || !resultView || !optionsEl) return;

  const STEPS = [
    {
      key: 'duration',
      question: 'How many days do you have for Mangystau?',
      options: [
        { value: 'short', title: '1–2 Days', sub: 'Quick weekend or express escape from Aktau' },
        { value: 'mid', title: '3–4 Days', sub: 'The signature desert & canyon highlights' },
        { value: 'long', title: '5–6 Days', sub: 'Deep off-road loop with hidden canyons' },
        { value: 'grand', title: '7–8+ Days', sub: 'Full peninsula crossing from Caspian to Ustyurt' },
      ],
    },
    {
      key: 'focus',
      question: 'What draws you to Mangystau most?',
      options: [
        { value: 'canyons', title: 'Alien Canyons & Cliffs', sub: 'Bozzhyra Fangs, Kyzylkup, Airakty, Tuzbair' },
        { value: 'sacred', title: 'Sacred Mosques & Heritage', sub: 'Beket-Ata, Shakpak-Ata, Karaman-Ata, Shopan-Ata' },
        { value: 'photo', title: 'Photography & Wild Camp', sub: 'Golden-hour ridges, Milky Way & zero crowds' },
        { value: 'everything', title: 'The Full Mix', sub: 'Canyons, sacred sites, salt flats & desert oases' },
      ],
    },
    {
      key: 'party',
      question: 'Who is riding in the 4×4 with you?',
      options: [
        { value: '1', title: 'Solo Explorer', sub: '1 traveler — private or join a group' },
        { value: '2', title: 'Couple / 2 Friends', sub: '2 travelers — flexible pace & stops' },
        { value: '4', title: 'Friends or Family (3–4)', sub: 'Best per-person rate for one full 4×4 SUV' },
        { value: '5+', title: 'Group of 5+ Guests', sub: 'Multi-vehicle private expedition convoy' },
      ],
    },
    {
      key: 'comfort',
      question: 'How do you like to travel in the desert?',
      options: [
        { value: 'basic', title: 'Authentic Wild Camp', sub: 'Basic 4×4 · Heated tents & field kitchen' },
        { value: 'plus', title: 'Comfort + Starlink', sub: 'Plus 4×4 · Camp shower, 220V, transfers & Starlink' },
        { value: 'group', title: 'Join a Shared Group', sub: 'Guaranteed departure, meet fellow travelers' },
        { value: 'custom', title: 'Custom / Hotel Mix', sub: 'Tailor-made pace, custom stops or guesthouses' },
      ],
    },
  ];

  const FOCUS_STOPS = {
    canyons: ['Bozzhyra Fangs', 'Kyzylkup Cliffs', 'Airakty Castles', 'Tuzbair Salt Flats'],
    sacred: ['Beket-Ata Mosque', 'Shakpak-Ata Mosque', 'Karaman-Ata', 'Kenti Baba & Shopan-Ata'],
    photo: ['Bozzhyra Sunrise Rim', 'Karynzharyk Mesas', 'Ybykty Slot Canyon', 'Airakty Starlit Camp'],
    everything: ['Bozzhyra Fangs', 'Kyzylkup Cliffs', 'Mount Sherkala', 'Beket-Ata & Torysh'],
  };

  let currentStep = 0;
  const answers = {};

  const computeRecommendation = () => {
    const daysMap = { short: 2, mid: 4, long: 5, grand: 8 };
    const isCustom = answers.comfort === 'custom' || answers.party === '5+' || answers.focus === 'sacred';
    const recDays = daysMap[answers.duration] || 4;
    const travelers = answers.party === '1' ? 1 : answers.party === '2' ? 2 : 4;
    const tier = answers.comfort === 'plus' ? 'plus' : answers.comfort === 'group' ? 'group' : 'basic';

    const tour = TOUR_PRICING[recDays];
    const price = tier === 'group' ? tour.group : tour[tier][travelers];

    return {
      isCustom,
      days: recDays,
      travelers,
      tier,
      title: isCustom ? `Tailor-Made ${recDays}-Day Mangystau Expedition` : tour.name,
      priceText: isCustom ? `Custom Quote (est. from $${price}/person)` : `$${price.toLocaleString('en-US')} / person`,
      stops: FOCUS_STOPS[answers.focus] || FOCUS_STOPS.everything,
      summary: `${
        STEPS[0].options.find((o) => o.value === answers.duration)?.title || ''
      } · ${STEPS[1].options.find((o) => o.value === answers.focus)?.title || ''} · ${
        STEPS[2].options.find((o) => o.value === answers.party)?.title || ''
      } · ${STEPS[3].options.find((o) => o.value === answers.comfort)?.title || ''}`,
    };
  };

  const renderResult = () => {
    stepView.hidden = true;
    resultView.hidden = false;
    if (stepLabel) stepLabel.textContent = 'Your Expedition Match';
    if (progressFill) progressFill.style.transform = 'scaleX(1)';

    const rec = computeRecommendation();
    const waText = encodeURIComponent(
      `Hello Eduard! I took the Mangystau route quiz:\n` +
        `• Recommended: ${rec.title}\n` +
        `• Preferences: ${rec.summary}\n` +
        `• Key stops: ${rec.stops.join(', ')}\n` +
        `Could you share an itinerary and availability?`
    );

    resultView.innerHTML = `
      <div class="quiz-result-box">
        <div class="quiz-result-head">
          <div>
            <p class="kicker" style="margin-bottom: 0.35rem;">Best Match for Your Trip</p>
            <h3 class="quiz-result-title">${escapeHtml(rec.title)}</h3>
          </div>
          <strong class="quiz-result-price">${escapeHtml(rec.priceText)}</strong>
        </div>
        <p style="color: var(--ink-light-muted); font-size: 0.94rem;">${escapeHtml(rec.summary)}</p>
        <div class="quiz-result-stops">
          ${rec.stops.map((s) => `<span class="quiz-stop-tag">${escapeHtml(s)}</span>`).join('')}
        </div>
      </div>
      <div class="hero__actions">
        <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
          Get Itinerary on WhatsApp
        </a>
        <button type="button" id="quiz-open-planner" class="btn btn--outline-light">Customize &amp; Quote</button>
        <button type="button" id="quiz-retake" class="quiz-back">Retake Quiz</button>
      </div>
    `;

    document.getElementById('quiz-open-planner')?.addEventListener('click', () => {
      openPlannerWith({
        days: rec.isCustom ? 'custom' : String(rec.days),
        tier: rec.tier,
        travelers: rec.travelers,
        notes: `Quiz match: ${rec.summary}. Must-see: ${rec.stops.join(', ')}.`,
      });
    });

    document.getElementById('quiz-retake')?.addEventListener('click', () => {
      currentStep = 0;
      renderStep();
    });
  };

  const renderStep = () => {
    stepView.hidden = false;
    resultView.hidden = true;
    const step = STEPS[currentStep];
    if (stepLabel) stepLabel.textContent = `Step ${currentStep + 1} of ${STEPS.length}`;
    if (progressFill) progressFill.style.transform = `scaleX(${(currentStep + 1) / STEPS.length})`;
    if (questionEl) questionEl.textContent = step.question;
    if (backBtn) backBtn.hidden = currentStep === 0;

    optionsEl.innerHTML = step.options
      .map(
        (opt) => `
      <button type="button" class="quiz-option" data-quiz-val="${opt.value}" aria-pressed="${answers[step.key] === opt.value}">
        <span class="quiz-option__title">${escapeHtml(opt.title)}</span>
        <span class="quiz-option__sub">${escapeHtml(opt.sub)}</span>
      </button>`
      )
      .join('');

    optionsEl.querySelectorAll('[data-quiz-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[step.key] = btn.getAttribute('data-quiz-val');
        if (currentStep < STEPS.length - 1) {
          currentStep += 1;
          renderStep();
        } else {
          renderResult();
        }
      });
    });
  };

  backBtn?.addEventListener('click', () => {
    if (currentStep > 0) {
      currentStep -= 1;
      renderStep();
    }
  });

  renderStep();
}

/* 5–6. Reviews Showcase & Leave-a-Review Modal — imported from ./reviews-ui.js */

/* 7. Accessible Hero Video Play / Pause */
function initHeroVideo() {
  const video = document.getElementById('hero-video');
  const toggleBtn = document.getElementById('hero-motion-toggle');
  const pauseIcon = document.getElementById('hero-pause-icon');
  const playIcon = document.getElementById('hero-play-icon');

  if (!video || !toggleBtn) return;

  // Enforce every attribute mobile Safari/Chrome require for muted inline autoplay
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');

  let userPaused = REDUCED_MOTION;

  const updateIcons = (isPlaying) => {
    if (pauseIcon) pauseIcon.hidden = !isPlaying;
    if (playIcon) playIcon.hidden = isPlaying;
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause background video' : 'Play background video');
  };

  const tryPlay = () => {
    if (userPaused) return;
    video.muted = true;
    const p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(() => updateIcons(true)).catch(() => {
        updateIcons(false);
      });
    }
  };

  const cleanupTouchFallback = () => {
    window.removeEventListener('touchstart', kickOnFirstTouch);
    window.removeEventListener('touchend', kickOnFirstTouch);
    window.removeEventListener('pointerdown', kickOnFirstTouch);
  };

  video.addEventListener('playing', () => {
    updateIcons(true);
    cleanupTouchFallback();
  });
  video.addEventListener('pause', () => updateIcons(false));
  video.addEventListener('loadedmetadata', tryPlay);
  video.addEventListener('loadeddata', tryPlay);
  video.addEventListener('canplay', tryPlay);

  if (userPaused) {
    video.pause();
    updateIcons(false);
  } else {
    tryPlay();
  }

  // Fallback for iOS Low Power Mode: first tap/scroll gesture starts playback seamlessly
  function kickOnFirstTouch() {
    if (!userPaused && video.paused) tryPlay();
  }
  if (!userPaused) {
    window.addEventListener('touchstart', kickOnFirstTouch, { passive: true });
    window.addEventListener('touchend', kickOnFirstTouch, { passive: true });
    window.addEventListener('pointerdown', kickOnFirstTouch, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !userPaused && video.paused) tryPlay();
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (video.paused) {
      userPaused = false;
      tryPlay();
    } else {
      userPaused = true;
      video.pause();
      updateIcons(false);
    }
  });
}

/* 8. Tour Duration Filters */
function initRouteFilters() {
  const filterBtns = document.querySelectorAll('[data-route-filter]');
  const cards = document.querySelectorAll('[data-route-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-route-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        const category = card.getAttribute('data-route-category');
        const show = filter === 'all' || category === filter;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });
}

function bindBackdropDismiss(dialog) {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* 9. Mobile Navigation Drawer */
function initMobileNav() {
  const dialog = document.getElementById('mobile-nav-dialog');
  const openBtn = document.getElementById('open-mobile-nav');
  const closeBtn = document.getElementById('close-mobile-nav');

  openBtn?.addEventListener('click', () => dialog?.showModal());
  closeBtn?.addEventListener('click', () => dialog?.close());
  bindBackdropDismiss(dialog);

  dialog?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => dialog.close());
  });
}

/* 10. Trip Configurator Modal — imported from ./planner.js */

/* 11. Universal Video Lightbox (YouTube + Kinescope) — imported from ./reviews-ui.js */

/* 12. Global Back-to-Top Button */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  const ring = btn?.querySelector('.back-to-top__progress');
  if (!btn) return;

  const CIRCUMFERENCE = 132;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    btn.classList.toggle('is-visible', y > 420);

    if (ring) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, y / scrollable));
      ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - pct));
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

/* 13. Global Quick-Contact Widget */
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

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    setOpen(!root.classList.contains('is-open'));
  });

  document.addEventListener('click', (event) => {
    if (root.classList.contains('is-open') && !root.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      trigger.focus();
    }
  });
}

/* Boot */
initScrollFallbacks();
initScrollReveals();
initTerrainShowcase();
const openPlannerWith = initTripPlanner();
initExpeditionQuiz(openPlannerWith);
renderVideoStories('home-video-reel');
initReviewsShowcase({ batchSize: 6 });
initReviewModal();
initHeroVideo();
initRouteFilters();
initAktauLiveBar();
initMobileNav();
initVideoLightbox();
initBackToTop();
initQuickContact();

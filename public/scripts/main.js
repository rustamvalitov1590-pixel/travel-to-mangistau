/* ==========================================================================
   Travel to Mangistau — Awwwards Scroll Choreography & Interactive Logic
   ========================================================================== */

const TOUR_PRICING = {
  8: { name: '8-Day Hidden Gem', basic: { 1: 2094, 2: 1248, 3: 907, 4: 808 }, plus: { 1: 3000, 2: 1750, 3: 1250, 4: 1000 }, group: 1350 },
  7: { name: '7-Day Discovery Tour', basic: { 1: 1830, 2: 1091, 3: 792, 4: 705 }, plus: { 1: 2650, 2: 1550, 3: 1120, 4: 900 }, group: 1180 },
  6: { name: '6-Day Adventure Tour', basic: { 1: 1565, 2: 934, 3: 676, 4: 604 }, plus: { 1: 2300, 2: 1350, 3: 980, 4: 800 }, group: 1020 },
  5: { name: '5-Day Wild Side Tour', basic: { 1: 1300, 2: 774, 3: 561, 4: 501 }, plus: { 1: 1900, 2: 1100, 3: 800, 4: 650 }, group: 860 },
  4: { name: '4-Day Intensive Tour', basic: { 1: 1037, 2: 617, 3: 447, 4: 397 }, plus: { 1: 1500, 2: 880, 3: 630, 4: 500 }, group: 690 },
  3: { name: '3-Day Desert Tour', basic: { 1: 772, 2: 458, 3: 332, 4: 296 }, plus: { 1: 1100, 2: 640, 3: 460, 4: 350 }, group: 520 },
  2: { name: '2-Day Weekend Escape', basic: { 1: 507, 2: 301, 3: 218, 4: 193 }, plus: { 1: 720, 2: 420, 3: 300, 4: 230 }, group: 350 },
  1: { name: '1-Day Express Tour', basic: { 1: 242, 2: 141, 3: 101, 4: 90 }, plus: { 1: 350, 2: 205, 3: 145, 4: 110 }, group: 180 },
};

const WHATSAPP_NUMBER = '77024663322';
const YOUTUBE_FILM_ID = 'NoTJzGBtMyg';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Native Scroll-Timeline Fallbacks (Progress Ribbon + Header + Hero Parallax) */
function initScrollFallbacks() {
  const header = document.getElementById('site-header');
  const progress = document.getElementById('scroll-progress');
  const heroMedia = document.getElementById('hero-media-wrap');

  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

  if (supportsScrollTimeline) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 36);

    if (progress) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, y / scrollable)})`;
    }

    if (heroMedia && !REDUCED_MOTION && y < window.innerHeight * 1.2) {
      const ratio = y / window.innerHeight;
      heroMedia.style.transform = `translateY(${ratio * 16}%) scale(${1 + ratio * 0.08})`;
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
}

/* 2. Progressive Choreographed Scroll Reveals */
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
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* 3. Desktop Sticky Scrollytelling Stage for Mangystau Terrain */
function initTerrainScrollytelling() {
  const steps = Array.from(document.querySelectorAll('[data-terrain-step]'));
  const frames = Array.from(document.querySelectorAll('[data-terrain-img]'));
  const captionName = document.getElementById('terrain-caption-name');
  const captionCount = document.getElementById('terrain-caption-count');

  if (!steps.length || !frames.length) return;

  const activate = (index) => {
    steps.forEach((step, i) => {
      const active = i === index;
      step.classList.toggle('is-active', active);
      step.setAttribute('aria-current', active ? 'true' : 'false');
    });
    frames.forEach((img, i) => img.classList.toggle('is-active', i === index));

    const activeStep = steps[index];
    if (captionName && activeStep) {
      captionName.textContent = activeStep.getAttribute('data-terrain-title') || '';
    }
    if (captionCount) {
      captionCount.textContent = `0${index + 1} / 0${steps.length}`;
    }
  };

  steps.forEach((step, idx) => {
    step.addEventListener('click', () => activate(idx));
    step.addEventListener('mouseenter', () => {
      if (window.matchMedia('(min-width: 60rem)').matches) activate(idx);
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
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

    steps.forEach((step) => observer.observe(step));
  }
}

/* 4. Accessible Hero Video Play / Pause */
function initHeroVideo() {
  const video = document.getElementById('hero-video');
  const toggleBtn = document.getElementById('hero-motion-toggle');
  const pauseIcon = document.getElementById('hero-pause-icon');
  const playIcon = document.getElementById('hero-play-icon');

  if (!video || !toggleBtn) return;

  let paused = REDUCED_MOTION;

  const sync = () => {
    if (paused) {
      video.pause();
      if (pauseIcon) pauseIcon.hidden = true;
      if (playIcon) playIcon.hidden = false;
      toggleBtn.setAttribute('aria-label', 'Play background video');
    } else {
      video.play().catch(() => {});
      if (pauseIcon) pauseIcon.hidden = false;
      if (playIcon) playIcon.hidden = true;
      toggleBtn.setAttribute('aria-label', 'Pause background video');
    }
  };

  sync();
  toggleBtn.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
}

/* 5. Tour Duration Filters */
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

/* 6. Backdrop Tap Dismiss for Native Dialogs */
function bindBackdropDismiss(dialog) {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* 7. Mobile Full-Screen Navigation Drawer */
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

/* 8. Bottom-Sheet Trip Planner with Tactile Pill Controls & Live Price Calculator */
function initTripPlanner() {
  const dialog = document.getElementById('expedition-dialog');
  const closeBtn = document.getElementById('close-planner-dialog');
  const cancelBtn = document.getElementById('cancel-planner-dialog');
  const form = document.getElementById('expedition-planner-form');
  const daysSelect = document.getElementById('planner-days');
  const dateInput = document.getElementById('planner-date');
  const nameInput = document.getElementById('planner-name');
  const estimateEl = document.getElementById('planner-estimate');
  const emailBtn = document.getElementById('planner-email-btn');
  const tierBtns = document.querySelectorAll('[data-tier-choice]');
  const travelerBtns = document.querySelectorAll('[data-traveler-choice]');

  if (!dialog || !form) return;

  let selectedTier = 'basic';
  let selectedTravelers = 2;

  const TIER_LABELS = {
    basic: 'Basic Private (4×4)',
    plus: 'Plus Private (+Starlink & Shower)',
    group: 'Group Tour',
  };

  const updateEstimate = () => {
    const days = Number(daysSelect.value);
    const tour = TOUR_PRICING[days];
    if (!tour) return;

    const price = selectedTier === 'group' ? tour.group : tour[selectedTier][selectedTravelers];
    estimateEl.textContent = `$${price.toLocaleString('en-US')} / person`;
  };

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTier = btn.getAttribute('data-tier-choice') || 'basic';
      tierBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateEstimate();
    });
  });

  travelerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTravelers = Number(btn.getAttribute('data-traveler-choice')) || 2;
      travelerBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateEstimate();
    });
  });

  daysSelect?.addEventListener('change', updateEstimate);
  updateEstimate();

  const buildMessage = () => {
    const days = Number(daysSelect.value);
    const tour = TOUR_PRICING[days]?.name || `${days}-Day Tour`;
    const date = dateInput.value || 'Flexible dates';
    const name = nameInput.value.trim() || 'Explorer';
    return (
      `Hello Eduard! My name is ${name}.\n` +
      `I want to plan the ${tour} (${TIER_LABELS[selectedTier]}).\n` +
      `Travelers: ${selectedTravelers}\n` +
      `Start date: ${date}\n` +
      `Estimated price: ${estimateEl.textContent}`
    );
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`, '_blank', 'noopener,noreferrer');
  });

  emailBtn?.addEventListener('click', () => {
    const subject = encodeURIComponent(`Mangystau 4x4 Tour — ${daysSelect.value}-Day`);
    window.location.href = `mailto:traveltomangistau@gmail.com?subject=${subject}&body=${encodeURIComponent(buildMessage())}`;
  });

  document.querySelectorAll('[data-open-planner]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset-days');
      if (preset && daysSelect) {
        daysSelect.value = preset;
        updateEstimate();
      }
      const mobileNav = document.getElementById('mobile-nav-dialog');
      if (mobileNav?.open) mobileNav.close();
      dialog.showModal();
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  cancelBtn?.addEventListener('click', () => dialog.close());
  bindBackdropDismiss(dialog);
}

/* 9. Film Lightbox */
function initFilmDialog() {
  const dialog = document.getElementById('film-dialog');
  const openBtn = document.getElementById('open-film-dialog');
  const closeBtn = document.getElementById('close-film-dialog');
  const slot = document.getElementById('film-iframe-slot');

  if (!dialog || !slot) return;

  openBtn?.addEventListener('click', () => {
    slot.innerHTML = `<iframe src="https://www.youtube.com/embed/${YOUTUBE_FILM_ID}?autoplay=1&rel=0" title="Mangystau 4x4 Expedition Film" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    dialog.showModal();
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    slot.innerHTML = '';
  });
  bindBackdropDismiss(dialog);
}

initScrollFallbacks();
initScrollReveals();
initTerrainScrollytelling();
initHeroVideo();
initRouteFilters();
initMobileNav();
initTripPlanner();
initFilmDialog();

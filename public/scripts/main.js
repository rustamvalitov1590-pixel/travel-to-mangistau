/* ==========================================================================
   Travel to Mangistau — Lightweight Interactive Logic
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

/* 1. Header Scroll Fallback (only when native CSS scroll-driven animations aren't supported) */
function initHeaderScrollFallback() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

  if (supportsScrollTimeline) return;

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* 2. Accessible Hero Video Play / Pause Control */
function initHeroVideo() {
  const video = document.getElementById('hero-video');
  const toggleBtn = document.getElementById('hero-motion-toggle');
  const pauseIcon = document.getElementById('hero-pause-icon');
  const playIcon = document.getElementById('hero-play-icon');

  if (!video || !toggleBtn) return;

  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* 3. Tour Length Filter */
function initRouteFilters() {
  const filterBtns = document.querySelectorAll('[data-route-filter]');
  const cards = document.querySelectorAll('[data-route-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-route-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        const category = card.getAttribute('data-route-category');
        card.hidden = filter !== 'all' && category !== filter;
      });
    });
  });
}

/* 4. Backdrop tap dismiss for native <dialog> */
function bindBackdropDismiss(dialog) {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* 5. Mobile Navigation Drawer */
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

/* 6. Trip Planner Modal (Always Closable via ×, Close button, Backdrop, or Esc) */
function initTripPlanner() {
  const dialog = document.getElementById('expedition-dialog');
  const closeBtn = document.getElementById('close-planner-dialog');
  const cancelBtn = document.getElementById('cancel-planner-dialog');
  const form = document.getElementById('expedition-planner-form');
  const daysSelect = document.getElementById('planner-days');
  const tierSelect = document.getElementById('planner-tier');
  const travelersSelect = document.getElementById('planner-travelers');
  const dateInput = document.getElementById('planner-date');
  const nameInput = document.getElementById('planner-name');
  const estimateEl = document.getElementById('planner-estimate');
  const emailBtn = document.getElementById('planner-email-btn');

  if (!dialog || !form) return;

  const updateEstimate = () => {
    const days = Number(daysSelect.value);
    const tier = tierSelect.value;
    const travelers = Math.min(4, Math.max(1, Number(travelersSelect.value)));
    const tour = TOUR_PRICING[days];
    if (!tour) return;

    const price = tier === 'group' ? tour.group : tour[tier][travelers];
    estimateEl.textContent = `$${price.toLocaleString('en-US')} / person`;
  };

  [daysSelect, tierSelect, travelersSelect].forEach((el) =>
    el?.addEventListener('change', updateEstimate)
  );
  updateEstimate();

  const buildMessage = () => {
    const days = Number(daysSelect.value);
    const tour = TOUR_PRICING[days]?.name || `${days}-Day Tour`;
    const tier = tierSelect.options[tierSelect.selectedIndex]?.text || tierSelect.value;
    const travelers = travelersSelect.value;
    const date = dateInput.value || 'Flexible dates';
    const name = nameInput.value.trim() || 'Traveler';
    return (
      `Hello Eduard! My name is ${name}.\n` +
      `I am interested in the ${tour} (${tier}).\n` +
      `Travelers: ${travelers}\n` +
      `Preferred date: ${date}\n` +
      `Estimated price: ${estimateEl.textContent}`
    );
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`, '_blank', 'noopener,noreferrer');
  });

  emailBtn?.addEventListener('click', () => {
    const subject = encodeURIComponent(`Mangystau Tour Inquiry — ${daysSelect.value}-Day`);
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

/* 7. Film Lightbox Modal */
function initFilmDialog() {
  const dialog = document.getElementById('film-dialog');
  const openBtn = document.getElementById('open-film-dialog');
  const closeBtn = document.getElementById('close-film-dialog');
  const slot = document.getElementById('film-iframe-slot');

  if (!dialog || !slot) return;

  openBtn?.addEventListener('click', () => {
    slot.innerHTML = `<iframe src="https://www.youtube.com/embed/${YOUTUBE_FILM_ID}?autoplay=1&rel=0" title="Mangystau Jeep Expedition Film" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    dialog.showModal();
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    slot.innerHTML = '';
  });
  bindBackdropDismiss(dialog);
}

initHeaderScrollFallback();
initHeroVideo();
initRouteFilters();
initMobileNav();
initTripPlanner();
initFilmDialog();

/* ==========================================================================
   Travel to Mangistau — Shared 4x4 Trip Configurator
   - Tactile +/- Traveler Stepper (1–16 guests, automatic 4x4 SUV convoy calculation)
   - Native Calendar Date Picker (opens on click, blocks past dates)
   - Seasonal Guard: Open March–November, closed Winter (Dec–Feb) due to cold & winds
   ========================================================================== */

import { WHATSAPP_NUMBER, TOUR_PRICING } from './data.js?v=25';

const MIN_TRAVELERS = 1;
const MAX_TRAVELERS = 16;
const WINTER_MONTHS = new Set([12, 1, 2]);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return { year: y, month: m, day: d, date: dt };
}

function getTodayLocal() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Returns the earliest bookable date in YYYY-MM-DD:
 * - If today is in open season (Mar–Nov): today.
 * - If today is in winter off-season (Dec–Feb): March 1 of the upcoming spring.
 */
function getEarliestBookableDate(today = getTodayLocal()) {
  const m = today.getMonth() + 1;
  if (m === 12) return `${today.getFullYear() + 1}-03-01`;
  if (m === 1 || m === 2) return `${today.getFullYear()}-03-01`;
  return formatISODate(today);
}

/**
 * Returns quick-switch spring/autumn peak season dates strictly in the future.
 */
function getPeakSuggestions(today = getTodayLocal()) {
  const y = today.getFullYear();
  const springThisYear = new Date(y, 3, 15); // Apr 15
  const autumnThisYear = new Date(y, 8, 15); // Sep 15
  const springYear = springThisYear >= today ? y : y + 1;
  const autumnYear = autumnThisYear >= today ? y : y + 1;
  return [
    { iso: `${springYear}-04-15`, label: `Apr 15, ${springYear} (Spring)` },
    { iso: `${autumnYear}-09-15`, label: `Sep 15, ${autumnYear} (Autumn)` },
  ];
}

function getSeasonGuidance(month) {
  if (month >= 4 && month <= 6) {
    return 'Peak spring season — mild days, wildflowers & clear canyon skies.';
  }
  if (month === 9 || month === 10) {
    return 'Peak autumn season — golden light, crisp mornings & comfortable desert heat.';
  }
  if (month === 7 || month === 8) {
    return 'Summer season — warm desert days, early starts & starlit nights.';
  }
  return 'Shoulder season (Mar / Nov) — quiet trails & fresh steppe air; bring a warm jacket.';
}

function initScrollableTabRails() {
  const rails = document.querySelectorAll('.filter-bar, .legal-tabs-bar');
  if (!rails.length) return;

  const updateRailFades = (rail) => {
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    if (maxScroll <= 3) {
      rail.classList.remove('is-scroll-left', 'is-scroll-right');
      return;
    }
    rail.classList.toggle('is-scroll-left', rail.scrollLeft > 4);
    rail.classList.toggle('is-scroll-right', rail.scrollLeft < maxScroll - 4);
  };

  rails.forEach((rail) => {
    if (rail.dataset.railInit === '1') return;
    rail.dataset.railInit = '1';

    rail.addEventListener('scroll', () => updateRailFades(rail), { passive: true });
    rail.addEventListener('click', (event) => {
      const btn = event.target.closest?.('.filter-btn, .legal-tab');
      if (!btn || rail.scrollWidth <= rail.clientWidth + 3) return;
      const railRect = rail.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const targetLeft =
        rail.scrollLeft + (btnRect.left - railRect.left) - (railRect.width - btnRect.width) / 2;
      rail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    });

    updateRailFades(rail);
  });

  const refreshAll = () => rails.forEach(updateRailFades);
  window.addEventListener('resize', refreshAll, { passive: true });
  requestAnimationFrame(refreshAll);
  document.fonts?.ready?.then(refreshAll).catch(() => {});
}

export function initTripPlanner() {
  initScrollableTabRails();
  const dialog = document.getElementById('expedition-dialog');
  const closeBtn = document.getElementById('close-planner-dialog');
  const cancelBtn = document.getElementById('cancel-planner-dialog');
  const form = document.getElementById('expedition-planner-form');
  const daysSelect = document.getElementById('planner-days');
  const customFieldWrap = document.getElementById('planner-custom-wrap');
  const customNotesInput = document.getElementById('planner-custom-notes');
  const dateInput = document.getElementById('planner-date');
  const dateFieldWrap = document.getElementById('planner-date-wrap');
  const dateTriggerBtn = document.getElementById('planner-date-trigger');
  const dateHintEl = document.getElementById('planner-date-hint');
  const dateAlertEl = document.getElementById('planner-date-alert');
  const nameInput = document.getElementById('planner-name');
  const estimateEl = document.getElementById('planner-estimate');
  const estimateSubEl = document.getElementById('planner-estimate-sub');
  const emailBtn = document.getElementById('planner-email-btn');
  const consentInput = document.getElementById('planner-consent');
  const consentWrap = document.getElementById('planner-consent-wrap');
  const consentError = document.getElementById('planner-consent-error');
  const tierBtns = document.querySelectorAll('[data-tier-choice]');

  // Stepper elements
  const decBtn = document.getElementById('planner-travelers-dec');
  const incBtn = document.getElementById('planner-travelers-inc');
  const countEl = document.getElementById('planner-travelers-count');
  const metaEl = document.getElementById('planner-travelers-meta');
  const hiddenInput = document.getElementById('planner-travelers');

  if (!dialog || !form) return () => {};

  let selectedTier = 'basic';
  let selectedTravelers = 2;

  const TIER_LABELS = {
    basic: 'Basic 4×4',
    plus: 'Plus 4×4 (+Starlink & Shower)',
    group: 'Group Tour',
  };

  /* ------------------------------------------------------------------------
     Date Restrictions & Native Calendar Trigger
     ------------------------------------------------------------------------ */
  const today = getTodayLocal();
  const todayIso = formatISODate(today);
  const earliestBookable = getEarliestBookableDate(today);
  const maxBookable = `${today.getFullYear() + 2}-11-30`;

  if (dateInput) {
    dateInput.min = earliestBookable;
    dateInput.max = maxBookable;
  }

  const openNativeCalendar = () => {
    if (!dateInput) return;
    dateInput.focus();
    if (typeof dateInput.showPicker === 'function') {
      try {
        dateInput.showPicker();
      } catch {
        /* Fallback: browser opens native picker on focus/click */
      }
    }
  };

  dateTriggerBtn?.addEventListener('click', (event) => {
    event.preventDefault();
    openNativeCalendar();
  });

  dateInput?.addEventListener('click', () => {
    if (typeof dateInput.showPicker === 'function') {
      try {
        dateInput.showPicker();
      } catch {
        /* Ignore if browser already triggered picker */
      }
    }
  });

  dateFieldWrap?.addEventListener('click', (event) => {
    if (event.target === dateFieldWrap) openNativeCalendar();
  });

  const validateDate = () => {
    if (!dateInput) return true;
    const raw = dateInput.value.trim();

    if (!raw) {
      dateInput.setCustomValidity('');
      dateFieldWrap?.classList.remove('is-invalid');
      if (dateAlertEl) {
        dateAlertEl.hidden = true;
        dateAlertEl.innerHTML = '';
      }
      if (dateHintEl) {
        dateHintEl.textContent = 'Expedition season: March – November (closed Dec – Feb due to winter cold & winds).';
        dateHintEl.classList.remove('is-good');
      }
      return true;
    }

    const parsed = parseISODate(raw);
    if (!parsed) {
      dateInput.setCustomValidity('Please select a valid calendar date.');
      dateFieldWrap?.classList.add('is-invalid');
      return false;
    }

    // 1. Block past dates
    if (raw < todayIso) {
      const msg = 'Past dates cannot be selected. Please pick an upcoming date between March and November.';
      dateInput.setCustomValidity(msg);
      dateFieldWrap?.classList.add('is-invalid');
      if (dateAlertEl) {
        dateAlertEl.hidden = false;
        dateAlertEl.innerHTML = `<span>${msg}</span>`;
      }
      return false;
    }

    // 2. Block winter off-season (Dec, Jan, Feb)
    if (WINTER_MONTHS.has(parsed.month)) {
      const suggestions = getPeakSuggestions(today);
      const msg =
        'Winter off-season (Dec – Feb): Mangystau expeditions are closed due to freezing temperatures and strong steppe winds. Choose a date between March and November.';
      dateInput.setCustomValidity(msg);
      dateFieldWrap?.classList.add('is-invalid');
      if (dateAlertEl) {
        dateAlertEl.hidden = false;
        dateAlertEl.innerHTML = `
          <span>${msg}</span>
          <div class="date-alert__picks">
            ${suggestions
              .map(
                (s) =>
                  `<button type="button" class="date-pick-chip" data-quick-date="${s.iso}">Switch to ${s.label}</button>`
              )
              .join('')}
          </div>
        `;
        dateAlertEl.querySelectorAll('[data-quick-date]').forEach((btn) => {
          btn.addEventListener('click', () => {
            dateInput.value = btn.getAttribute('data-quick-date') || '';
            validateDate();
          });
        });
      }
      return false;
    }

    // Valid open-season date (Mar–Nov, today or later)
    dateInput.setCustomValidity('');
    dateFieldWrap?.classList.remove('is-invalid');
    if (dateAlertEl) {
      dateAlertEl.hidden = true;
      dateAlertEl.innerHTML = '';
    }
    if (dateHintEl) {
      dateHintEl.textContent = getSeasonGuidance(parsed.month);
      dateHintEl.classList.add('is-good');
    }
    return true;
  };

  dateInput?.addEventListener('change', validateDate);
  dateInput?.addEventListener('input', validateDate);
  validateDate();

  /* ------------------------------------------------------------------------
     Travelers +/- Stepper & Price Estimator
     ------------------------------------------------------------------------ */
  const syncControls = () => {
    tierBtns.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.getAttribute('data-tier-choice') === selectedTier))
    );

    if (countEl) {
      countEl.textContent = `${selectedTravelers} ${selectedTravelers === 1 ? 'traveler' : 'travelers'}`;
    }
    if (metaEl) {
      const cars = Math.ceil(selectedTravelers / 4);
      metaEl.textContent =
        selectedTier === 'group'
          ? 'Shared 4×4 · Guaranteed departure'
          : `${cars} × 4×4 SUV${cars > 1 ? 's' : ''} (max 4 per car)`;
    }
    if (hiddenInput) hiddenInput.value = String(selectedTravelers);
    if (decBtn) decBtn.disabled = selectedTravelers <= MIN_TRAVELERS;
    if (incBtn) incBtn.disabled = selectedTravelers >= MAX_TRAVELERS;
  };

  const updateEstimate = () => {
    const val = daysSelect?.value || '4';
    const isCustom = val === 'custom';
    if (customFieldWrap) customFieldWrap.hidden = !isCustom;

    if (isCustom) {
      if (estimateEl) estimateEl.textContent = 'Custom Quote';
      if (estimateSubEl) {
        const cars = Math.ceil(selectedTravelers / 4);
        estimateSubEl.textContent = `${selectedTravelers} ${selectedTravelers === 1 ? 'guest' : 'guests'} · ${cars} × 4×4 SUV${cars > 1 ? 's' : ''}`;
      }
      return;
    }

    const days = Number(val);
    const tour = TOUR_PRICING[days];
    if (!tour) return;

    if (selectedTier === 'group') {
      const perPerson = tour.group;
      if (estimateEl) estimateEl.textContent = `$${perPerson.toLocaleString('en-US')} / person`;
      if (estimateSubEl) {
        estimateSubEl.textContent =
          selectedTravelers > 1
            ? `Total for ${selectedTravelers}: $${(perPerson * selectedTravelers).toLocaleString('en-US')}`
            : 'Guaranteed group departure';
      }
      return;
    }

    if (selectedTravelers <= 4) {
      const perPerson = tour[selectedTier][selectedTravelers];
      if (estimateEl) estimateEl.textContent = `$${perPerson.toLocaleString('en-US')} / person`;
      if (estimateSubEl) {
        estimateSubEl.textContent = `1 × 4×4 SUV · Total $${(perPerson * selectedTravelers).toLocaleString('en-US')}`;
      }
    } else {
      const cars = Math.ceil(selectedTravelers / 4);
      const baseRate = tour[selectedTier][4];
      if (estimateEl) estimateEl.textContent = `from $${baseRate.toLocaleString('en-US')} / person`;
      if (estimateSubEl) {
        estimateSubEl.textContent = `${cars} × 4×4 SUV convoy for ${selectedTravelers} guests`;
      }
    }
  };

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTier = btn.getAttribute('data-tier-choice') || 'basic';
      syncControls();
      updateEstimate();
    });
  });

  decBtn?.addEventListener('click', () => {
    if (selectedTravelers > MIN_TRAVELERS) {
      selectedTravelers -= 1;
      syncControls();
      updateEstimate();
    }
  });

  incBtn?.addEventListener('click', () => {
    if (selectedTravelers < MAX_TRAVELERS) {
      selectedTravelers += 1;
      syncControls();
      updateEstimate();
    }
  });

  daysSelect?.addEventListener('change', updateEstimate);
  syncControls();
  updateEstimate();

  /* ------------------------------------------------------------------------
     Message Builder & Form Submission (Blocked if Past or Winter Date)
     ------------------------------------------------------------------------ */
  const buildMessage = () => {
    const val = daysSelect.value;
    const isCustom = val === 'custom';
    const tourName = isCustom
      ? 'Tailor-Made Custom Expedition'
      : TOUR_PRICING[Number(val)]?.name || `${val}-Day Tour`;
    const date = dateInput?.value || 'Flexible dates (Mar–Nov season)';
    const name = nameInput?.value.trim() || 'Explorer';
    const notes = customNotesInput?.value.trim();
    const cars = Math.ceil(selectedTravelers / 4);
    const partyLabel =
      selectedTier === 'group'
        ? `${selectedTravelers}`
        : `${selectedTravelers} (${cars} × 4×4 SUV${cars > 1 ? 's' : ''})`;

    return (
      `Hello Eduard! My name is ${name}.\n` +
      `Route: ${tourName} (${TIER_LABELS[selectedTier]})\n` +
      `Travelers: ${partyLabel}\n` +
      `Start date: ${date}\n` +
      `Estimated price: ${estimateEl?.textContent || 'Quote requested'}` +
      (notes ? `\nWishes & notes: ${notes}` : '')
    );
  };

  const clearConsentError = () => {
    consentWrap?.classList.remove('is-invalid');
    if (consentError) consentError.hidden = true;
  };

  const validateConsent = () => {
    if (!consentInput) return true;
    if (consentInput.checked) {
      clearConsentError();
      return true;
    }
    consentWrap?.classList.add('is-invalid');
    if (consentError) consentError.hidden = false;
    consentInput.focus();
    consentWrap?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return false;
  };

  consentInput?.addEventListener('change', () => {
    if (consentInput.checked) clearConsentError();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateDate()) {
      dateInput?.focus();
      dateAlertEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (!validateConsent()) return;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`,
      '_blank',
      'noopener,noreferrer'
    );
  });

  emailBtn?.addEventListener('click', () => {
    if (!validateDate()) {
      dateInput?.focus();
      dateAlertEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (!validateConsent()) return;
    const subject = encodeURIComponent(
      `Mangystau 4x4 Expedition Inquiry — ${daysSelect.value === 'custom' ? 'Custom Route' : `${daysSelect.value}-Day`}`
    );
    window.location.href = `mailto:traveltomangistau@gmail.com?subject=${subject}&body=${encodeURIComponent(buildMessage())}`;
  });

  const openPlannerWith = ({ days, tier, travelers, notes } = {}) => {
    if (days && daysSelect) daysSelect.value = days;
    if (tier) selectedTier = tier;
    if (typeof travelers === 'number' && !Number.isNaN(travelers)) {
      selectedTravelers = Math.min(MAX_TRAVELERS, Math.max(MIN_TRAVELERS, travelers));
    }
    if (notes && customNotesInput) customNotesInput.value = notes;
    syncControls();
    updateEstimate();
    validateDate();
    clearConsentError();
    const mobileNav = document.getElementById('mobile-nav-dialog');
    if (mobileNav?.open) mobileNav.close();
    dialog.showModal();
  };

  document.querySelectorAll('[data-open-planner]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openPlannerWith({
        days: btn.getAttribute('data-preset-days') || undefined,
        tier: btn.getAttribute('data-preset-tier') || undefined,
      });
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  cancelBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  return openPlannerWith;
}

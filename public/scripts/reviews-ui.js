/* ==========================================================================
   Travel to Mangistau — Shared Video Stories Lightbox, Live Reviews & Review Form
   Used on both Homepage (/) and dedicated Reviews page (/reviews)
   ========================================================================== */

import {
  YOUTUBE_FILM_ID,
  REVIEWS_READ_API,
  REVIEWS_SUBMIT_WEBHOOK,
  VIDEO_REVIEWS,
  STATIC_REVIEWS,
} from './data.js?v=25';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function bindBackdropDismiss(dialog) {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* ==========================================================================
   1. Universal Cinema Video Lightbox (YouTube + Kinescope, 16:9 & 9:16 Portrait)
   ========================================================================== */
export function initVideoLightbox() {
  const dialog = document.getElementById('film-dialog');
  const closeBtn = document.getElementById('close-film-dialog');
  const slot = document.getElementById('film-iframe-slot');
  const titleEl = document.getElementById('film-dialog-title');

  if (!dialog || !slot) return () => {};

  const openVideo = ({
    provider = 'youtube',
    id = YOUTUBE_FILM_ID,
    title = 'Mangystau 4×4 Film',
    orientation = 'landscape',
  } = {}) => {
    if (titleEl) titleEl.textContent = title;
    dialog.classList.toggle('is-portrait', orientation === 'portrait');

    if (provider === 'kinescope') {
      slot.innerHTML = `<iframe src="https://kinescope.io/embed/${encodeURIComponent(id)}?autoplay=1&amp;playsinline=1" title="${escapeHtml(title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;" allowfullscreen></iframe>`;
    } else {
      slot.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&amp;rel=0&amp;playsinline=1" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }
    dialog.showModal();
  };

  // Hero "Watch Film" trigger (homepage)
  document.getElementById('open-film-dialog')?.addEventListener('click', () => {
    openVideo({
      provider: 'youtube',
      id: YOUTUBE_FILM_ID,
      title: 'Italian Travel Blogger Explores Mangystau',
      orientation: 'landscape',
    });
  });

  // Any static or dynamic [data-video-id] trigger
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest?.('[data-video-id]');
    if (!trigger) return;
    openVideo({
      provider: trigger.getAttribute('data-video-provider') || 'youtube',
      id: trigger.getAttribute('data-video-id') || YOUTUBE_FILM_ID,
      title: trigger.getAttribute('data-video-title') || 'Mangystau Traveler Video',
      orientation: trigger.getAttribute('data-video-orientation') || 'landscape',
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    slot.innerHTML = '';
    dialog.classList.remove('is-portrait');
  });
  bindBackdropDismiss(dialog);

  return openVideo;
}

/* ==========================================================================
   2. Video Testimonials Strip (Homepage compact reel & /reviews full grid)
   ========================================================================== */
export function renderVideoStories(containerId, { excludeFeatured = false } = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const items = excludeFeatured ? VIDEO_REVIEWS.filter((v) => !v.featured) : VIDEO_REVIEWS;

  container.innerHTML = items
    .map(
      (v) => `
    <button
      type="button"
      class="video-story${v.featured ? ' video-story--featured' : ''}"
      data-video-provider="${v.provider}"
      data-video-id="${v.id}"
      data-video-title="${escapeHtml(v.title)}"
      data-video-orientation="${v.orientation || 'landscape'}"
      aria-label="Play video: ${escapeHtml(v.title)}"
    >
      <img
        src="${v.poster}"
        alt="${escapeHtml(v.alt)}"
        class="video-story__img"
        style="object-position: ${escapeHtml(v.posterPos || 'center 24%')}"
        loading="lazy"
      />
      <span class="video-story__badge">${escapeHtml(v.badge)}</span>
      <span class="video-story__play" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="7 5 20 12 7 19 7 5" />
        </svg>
      </span>
      <span class="video-story__body">
        <span class="video-story__title">${escapeHtml(v.title)}</span>
        <span class="video-story__sub">${escapeHtml(v.subtitle)}</span>
      </span>
    </button>`
    )
    .join('');
}

/* ==========================================================================
   3. Live Reviews Showcase (Google Sheets API + 19 Verified Static Reviews)
   ========================================================================== */
export function initReviewsShowcase({ batchSize = 6 } = {}) {
  const grid = document.getElementById('reviews-grid');
  const loadMoreBtn = document.getElementById('reviews-load-more');
  const countEl = document.getElementById('reviews-count-note');
  const statTotalEl = document.getElementById('stat-reviews-total');
  const statAvgEl = document.getElementById('stat-reviews-avg');
  const statRouteEl = document.getElementById('stat-reviews-route');
  const statGuideEl = document.getElementById('stat-reviews-guide');
  const statFoodEl = document.getElementById('stat-reviews-food');

  if (!grid) return;

  let allReviews = [...STATIC_REVIEWS];
  let shown = 0;

  const stars = (n) => {
    const val = Math.min(5, Math.max(1, parseInt(n, 10) || 5));
    return '★'.repeat(val) + '☆'.repeat(5 - val);
  };

  const updateStats = () => {
    if (!statTotalEl && !statAvgEl) return;
    const n = allReviews.length || 1;
    const avgOf = (key) =>
      (allReviews.reduce((sum, r) => sum + (Number(r[key]) || 5), 0) / n).toFixed(1);
    const rAvg = avgOf('route_rating');
    const gAvg = avgOf('guide_rating');
    const fAvg = avgOf('food_rating');
    const overall = ((Number(rAvg) + Number(gAvg) + Number(fAvg)) / 3).toFixed(1);

    if (statTotalEl) statTotalEl.textContent = `${allReviews.length}`;
    if (statAvgEl) statAvgEl.textContent = overall;
    if (statRouteEl) statRouteEl.textContent = `${rAvg} / 5`;
    if (statGuideEl) statGuideEl.textContent = `${gAvg} / 5`;
    if (statFoodEl) statFoodEl.textContent = `${fAvg} / 5`;
  };

  const renderBatch = () => {
    const slice = allReviews.slice(shown, shown + batchSize);
    slice.forEach((rev) => {
      const fullText = (rev.text || rev.review || '').trim();
      if (!fullText) return;
      const isLong = fullText.length > 230;
      const shortText = isLong ? `${fullText.slice(0, 230).trimEnd()}…` : fullText;

      const card = document.createElement('article');
      card.className = 'review-card';
      card.innerHTML = `
        <div class="review-card__top">
          <span class="review-card__stars" aria-label="5 out of 5 stars">${stars(rev.guide_rating || 5)}</span>
          <span class="review-card__scores">Route ${rev.route_rating || 5}/5 · Guide ${rev.guide_rating || 5}/5 · Food ${rev.food_rating || 5}/5</span>
        </div>
        <p class="review-card__text">${escapeHtml(shortText)}</p>
        ${isLong ? '<button type="button" class="review-card__more">Read full story</button>' : ''}
        <p class="review-card__author">${escapeHtml(rev.author || rev.name || 'Traveler')}</p>
      `;

      if (isLong) {
        const textP = card.querySelector('.review-card__text');
        const btn = card.querySelector('.review-card__more');
        let expanded = false;
        btn?.addEventListener('click', () => {
          expanded = !expanded;
          if (textP) textP.textContent = expanded ? fullText : shortText;
          btn.textContent = expanded ? 'Show less' : 'Read full story';
        });
      }

      grid.appendChild(card);
    });

    shown += slice.length;
    if (countEl) {
      countEl.textContent = `Showing ${Math.min(shown, allReviews.length)} of ${allReviews.length} verified guest reviews`;
    }
    if (loadMoreBtn) {
      loadMoreBtn.hidden = shown >= allReviews.length;
    }
    updateStats();
  };

  loadMoreBtn?.addEventListener('click', renderBatch);

  // Instant paint with static verified reviews, then prepend newer live Google Sheets entries
  renderBatch();

  fetch(REVIEWS_READ_API)
    .then((res) => (res.ok ? res.json() : null))
    .then((live) => {
      if (Array.isArray(live) && live.length > 0) {
        const newestFirst = [...live].reverse();
        const existingKeys = new Set(
          STATIC_REVIEWS.map((r) => `${r.author}:${(r.text || '').slice(0, 30)}`)
        );
        const uniqueLive = newestFirst.filter(
          (r) => !existingKeys.has(`${r.author || r.name}:${(r.text || r.review || '').slice(0, 30)}`)
        );
        if (uniqueLive.length > 0) {
          allReviews = [...uniqueLive, ...STATIC_REVIEWS];
          grid.innerHTML = '';
          shown = 0;
          renderBatch();
        }
      }
    })
    .catch(() => {
      /* Offline or blocked: verified static reviews remain visible */
    });
}

/* ==========================================================================
   4. Reusable Review Submission Binding (Works for Modal AND Inline Form)
   ========================================================================== */
export function bindReviewForm({
  rootEl,
  formId,
  statusId,
  submitBtnId,
  resetBtnId,
  nameInputId,
  emailInputId,
  textInputId,
}) {
  const form = document.getElementById(formId);
  const statusEl = document.getElementById(statusId);
  const submitBtn = document.getElementById(submitBtnId);
  const resetBtn = document.getElementById(resetBtnId);
  const scope = rootEl || form;

  if (!form || !scope) return;

  const ratings = { route: 5, guide: 5, food: 5 };

  scope.querySelectorAll('[data-star-group]').forEach((group) => {
    const key = group.getAttribute('data-star-group');
    const btns = group.querySelectorAll('[data-star-val]');

    const paint = (val) => {
      btns.forEach((b) => {
        const n = Number(b.getAttribute('data-star-val'));
        b.classList.toggle('is-on', n <= val);
      });
    };

    paint(5);
    btns.forEach((b) => {
      b.addEventListener('click', () => {
        const val = Number(b.getAttribute('data-star-val')) || 5;
        ratings[key] = val;
        paint(val);
      });
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    const payload = {
      name: document.getElementById(nameInputId)?.value.trim() || '',
      email: document.getElementById(emailInputId)?.value.trim() || '',
      review: document.getElementById(textInputId)?.value.trim() || '',
      route_rating: ratings.route,
      guide_rating: ratings.guide,
      food_rating: ratings.food,
      lang: 'EN',
    };

    try {
      const res = await fetch(REVIEWS_SUBMIT_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Webhook error');
      form.hidden = true;
      if (statusEl) statusEl.hidden = false;
      form.reset();
    } catch {
      alert('Could not send your review right now. Please try again in a moment.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publish Review';
      }
    }
  });

  resetBtn?.addEventListener('click', () => {
    if (statusEl) statusEl.hidden = true;
    form.hidden = false;
  });
}

export function initReviewModal() {
  const dialog = document.getElementById('review-dialog');
  const openBtn = document.getElementById('open-review-dialog');
  const closeBtn = document.getElementById('close-review-dialog');
  const cancelBtn = document.getElementById('cancel-review-dialog');
  const form = document.getElementById('review-submit-form');
  const statusEl = document.getElementById('review-submit-status');

  if (!dialog || !form) return;

  bindReviewForm({
    rootEl: dialog,
    formId: 'review-submit-form',
    statusId: 'review-submit-status',
    submitBtnId: 'review-submit-btn',
    resetBtnId: 'review-write-another',
    nameInputId: 'rev-name',
    emailInputId: 'rev-email',
    textInputId: 'rev-text',
  });

  openBtn?.addEventListener('click', () => {
    if (statusEl) statusEl.hidden = true;
    form.hidden = false;
    dialog.showModal();
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  cancelBtn?.addEventListener('click', () => dialog.close());
  bindBackdropDismiss(dialog);
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOURS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/tours-data.json'), 'utf8'));
const OUT_DIR = path.join(ROOT, 'public/tours');
fs.mkdirSync(OUT_DIR, { recursive: true });

const ASSET_V = '12';

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getInclusions(days) {
  if (days === 1) {
    return {
      basic: [
        'Comfortable 4×4 SUV with air conditioning',
        'Experienced local off-road driver-guide',
        'Lunch & bottled drinking water',
        'Mandatory travel insurance',
        'Entrance tickets to all landmarks',
      ],
      plus: [
        'Everything in Basic Private',
        'Hotel / Airport pickup & drop-off in Aktau',
        'Local English-speaking specialist guide',
        '220V power outlet in vehicle',
        'Starlink satellite internet on the route',
      ],
      group: [
        'Guaranteed departure — even for 1 participant',
        'Comfortable 4×4 SUV with air conditioning',
        'Lunch & bottled drinking water',
        'Mandatory travel insurance',
        'Entrance tickets to all landmarks',
      ],
    };
  }
  return {
    basic: [
      'Comfortable 4×4 SUV with air conditioning',
      'Full camping gear (tent, sleeping mat, sleeping bag, chair, tableware)',
      'Three field-cooked meals daily (excl. Day 1 breakfast & last-day dinner)',
      'Bottled drinking water throughout the route',
      'Mandatory travel insurance & all entrance tickets',
    ],
    plus: [
      'Everything in Basic Private',
      'Aktau airport transfers (arrival & departure)',
      'Upgraded sleep kit (inflatable mattress & pillow)',
      'Hot camp shower & private toilet cabin',
      '220V power outlet & high-speed Starlink internet',
      'Dedicated English-speaking local guide',
    ],
    group: [
      'Guaranteed departure — even for 1 participant',
      'Comfortable 4×4 SUV with air conditioning',
      'Full camping gear & wind-sheltered tents',
      'Three field-cooked meals daily & bottled water',
      'Mandatory travel insurance & all entrance tickets',
    ],
  };
}

function renderSharedHead({ title, description, keywords, canonical, ogImage, ogAlt, jsonLd }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="keywords" content="${esc(keywords)}" />
  <meta name="author" content="Eduard Chuishbaev — Travel to Mangistau" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="google-site-verification" content="5HoiZVF5J_bxrgXJn5o5nFZ5pqMsOC05vXt81dhmdiE" />
  <meta name="yandex-verification" content="a34e08b857d6dcae" />
  <link rel="canonical" href="${esc(canonical)}" />

  <meta name="geo.region" content="KZ-MAN" />
  <meta name="geo.placename" content="Aktau, Mangystau, Kazakhstan" />
  <meta name="geo.position" content="43.6532;51.1975" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Travel to Mangistau" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="https://traveltomangistau.kz${esc(ogImage)}" />
  <meta property="og:image:alt" content="${esc(ogAlt)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="https://traveltomangistau.kz${esc(ogImage)}" />

  <meta name="theme-color" content="#0a0b09" />
  <link rel="icon" type="image/png" href="/favicon.png" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />

  <link rel="stylesheet" href="/styles/tokens.css?v=${ASSET_V}" />
  <link rel="stylesheet" href="/styles/main.css?v=14" />
  <link rel="stylesheet" href="/styles/tours.css?v=${ASSET_V}" />

  <script defer src="/scripts/analytics.js?v=${ASSET_V}"></script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

function renderSharedChrome(defaultDays = '4') {
  const header = `
  <div id="scroll-progress" class="scroll-progress" aria-hidden="true"></div>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <header id="site-header" class="site-header">
    <div class="site-header__inner">
      <a href="/" class="brand" aria-label="Travel to Mangistau — Home">
        <img src="/assets/images/logo-travel-to-mangistau.webp" alt="Travel to Mangistau 4x4 expedition emblem" class="brand__mark" width="38" height="38" />
        <span class="brand__name">Travel to Mangistau</span>
      </a>

      <nav class="nav-desktop" aria-label="Primary navigation">
        <a class="nav-desktop__link" href="/attractions">19 Places</a>
        <a class="nav-desktop__link" href="/#quiz">Route Quiz</a>
        <a class="nav-desktop__link" href="/tours">4×4 Tours</a>
        <a class="nav-desktop__link" href="/#about">The Guide</a>
        <a class="nav-desktop__link" href="/reviews">Reviews</a>
      </nav>

      <div class="header-right">
        <button type="button" class="btn btn--primary btn--compact header-cta" data-open-planner data-preset-days="${esc(defaultDays)}">
          Book 4×4
        </button>
        <button type="button" id="open-mobile-nav" class="menu-toggle" aria-label="Open menu" aria-controls="mobile-nav-dialog">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="4" y1="8" x2="20" y2="8" />
            <line x1="4" y1="16" x2="20" y2="16" />
          </svg>
        </button>
      </div>
    </div>
  </header>`;

  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="/" class="brand">
            <img src="/assets/images/logo-travel-to-mangistau.webp" alt="Travel to Mangistau logo" class="brand__mark" width="36" height="36" loading="lazy" />
            <span class="brand__name">Travel to Mangistau</span>
          </a>
          <p style="margin-top: 0.9rem; font-size: 0.9rem; max-width: 21rem;">
            Private, group, and tailor-made 4×4 Jeep expeditions across Mangystau, Western Kazakhstan.
          </p>
        </div>

        <div>
          <h3 class="footer-col__title">Explore</h3>
          <ul class="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/tours">All 8 Mangystau Tours</a></li>
            <li><a href="/attractions">19 Mangystau Places</a></li>
            <li><a href="/#quiz">30-Second Route Quiz</a></li>
            <li><a href="/reviews">Traveler Reviews</a></li>
            <li><a href="/faq">FAQ (31 Answers)</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-col__title">Base Camp — Aktau</h3>
          <ul class="footer-links">
            <li><a href="tel:+77024663322">+7 702 466 3322</a></li>
            <li><a href="mailto:traveltomangistau@gmail.com">traveltomangistau@gmail.com</a></li>
            <li>Aktau, 11 microdistrict, building 5, office 58</li>
            <li><a href="https://wa.me/77024663322" target="_blank" rel="noopener noreferrer">WhatsApp</a> · <a href="https://www.youtube.com/@Traveltomangistau" target="_blank" rel="noopener noreferrer">YouTube</a></li>
            <li><a href="/privacy">Payment, Privacy &amp; Terms</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Travel to Mangistau. All rights reserved.</span>
        <span>
          Aktau, Kazakhstan · Design &amp; Code by
          <a href="https://rustycodes.vercel.app" target="_blank" rel="noopener noreferrer" style="color: var(--ink-light); text-decoration: underline; text-underline-offset: 3px;">RustyCodes</a>
        </span>
      </div>
    </div>
  </footer>

  <dialog id="mobile-nav-dialog" class="nav-dialog" aria-label="Navigation menu">
    <div class="nav-dialog__inner">
      <div class="nav-dialog__top">
        <span class="brand">
          <img src="/assets/images/logo-travel-to-mangistau.webp" alt="Travel to Mangistau" class="brand__mark" width="36" height="36" />
          <span class="brand__name">Travel to Mangistau</span>
        </span>
        <button type="button" id="close-mobile-nav" class="modal-close" aria-label="Close menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav aria-label="Mobile menu links">
        <ul class="nav-dialog__list">
          <li><a class="nav-dialog__link" href="/">Home <span>01</span></a></li>
          <li><a class="nav-dialog__link" href="/tours">4×4 Tours <span>02</span></a></li>
          <li><a class="nav-dialog__link" href="/attractions">19 Places <span>03</span></a></li>
          <li><a class="nav-dialog__link" href="/#quiz">Route Quiz <span>04</span></a></li>
          <li><a class="nav-dialog__link" href="/reviews">Reviews <span>05</span></a></li>
        </ul>
      </nav>

      <div class="nav-dialog__footer">
        <button type="button" class="btn btn--primary" data-open-planner data-preset-days="${esc(defaultDays)}">Configure Your 4×4</button>
        <a href="https://wa.me/77024663322" target="_blank" rel="noopener noreferrer" class="btn btn--glass">WhatsApp +7 702 466 3322</a>
      </div>
    </div>
  </dialog>

  <dialog id="expedition-dialog" class="sheet-dialog" aria-labelledby="planner-title">
    <div class="sheet-dialog__head">
      <h2 id="planner-title" class="sheet-dialog__title">Configure Your 4×4 Trip</h2>
      <button type="button" id="close-planner-dialog" class="modal-close" aria-label="Close trip planner">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>

    <form id="expedition-planner-form" class="sheet-dialog__body" novalidate>
      <div class="field">
        <label for="planner-days">Route Selection</label>
        <select id="planner-days" name="days">
          <option value="custom"${defaultDays === 'custom' ? ' selected' : ''}>Custom / Tailor-Made Expedition</option>
          ${TOURS.map((t) => `<option value="${t.days}"${String(t.days) === String(defaultDays) ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}
        </select>
      </div>

      <div id="planner-custom-wrap" class="field" hidden>
        <label for="planner-custom-notes">Desired Days, Places &amp; Wishes</label>
        <textarea id="planner-custom-notes" name="notes" placeholder="e.g., 5 days, Bozzhyra sunrise + Beket-Ata &amp; Shakpak-Ata mosques"></textarea>
      </div>

      <div class="field">
        <span class="field__label">Package</span>
        <div class="seg-group" role="group" aria-label="Choose package">
          <button type="button" class="seg-btn" data-tier-choice="basic" aria-pressed="true">Basic 4×4</button>
          <button type="button" class="seg-btn" data-tier-choice="plus" aria-pressed="false">Plus 4×4</button>
          <button type="button" class="seg-btn" data-tier-choice="group" aria-pressed="false">Group</button>
        </div>
      </div>

      <div class="field">
        <span class="field__label">Travelers</span>
        <div class="stepper" role="group" aria-label="Number of travelers">
          <button type="button" id="planner-travelers-dec" class="stepper__btn" aria-label="Decrease travelers">−</button>
          <div class="stepper__readout" aria-live="polite">
            <span id="planner-travelers-count" class="stepper__value">2 travelers</span>
            <span id="planner-travelers-meta" class="stepper__meta">1 × 4×4 SUV (max 4 per car)</span>
          </div>
          <button type="button" id="planner-travelers-inc" class="stepper__btn" aria-label="Increase travelers">+</button>
          <input type="hidden" id="planner-travelers" name="travelers" value="2" />
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="planner-date">Start Date (Mar – Nov)</label>
          <div id="planner-date-wrap" class="date-field">
            <input id="planner-date" name="date" type="date" />
            <button type="button" id="planner-date-trigger" class="date-field__btn" aria-label="Open calendar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
          </div>
        </div>
        <div class="field">
          <label for="planner-name">Your Name</label>
          <input id="planner-name" name="name" type="text" placeholder="Alex" autocomplete="name" />
        </div>
      </div>

      <p id="planner-date-hint" class="field__hint">Expedition season: March – November (closed Dec – Feb due to winter cold &amp; winds).</p>
      <div id="planner-date-alert" class="date-alert" role="alert" hidden></div>

      <div class="estimate-box" aria-live="polite">
        <div>
          <span class="estimate-box__label">Estimated Rate</span>
          <span id="planner-estimate-sub" class="estimate-box__sub">1 × 4×4 SUV</span>
        </div>
        <strong id="planner-estimate" class="estimate-box__price">—</strong>
      </div>

      <div class="sheet-actions">
        <button type="submit" class="btn btn--primary">Send via WhatsApp</button>
        <button type="button" id="planner-email-btn" class="btn btn--glass">Send via Email</button>
      </div>

      <button type="button" id="cancel-planner-dialog" class="sheet-cancel">Close</button>
    </form>
  </dialog>

  <div class="floating-dock">
    <button type="button" id="back-to-top" class="back-to-top" aria-label="Back to top" title="Back to top">
      <svg class="back-to-top__ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="back-to-top__track" cx="24" cy="24" r="21" />
        <circle class="back-to-top__progress" cx="24" cy="24" r="21" />
      </svg>
      <svg class="back-to-top__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    </button>

    <div id="quick-contact" class="quick-contact">
      <div id="quick-contact-menu" class="quick-contact__menu" aria-hidden="true">
        <a href="https://wa.me/77024663322" target="_blank" rel="noopener noreferrer" class="quick-contact__item quick-contact__item--wa">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          <span>WhatsApp</span>
        </a>
        <a href="https://t.me/+77024663322" target="_blank" rel="noopener noreferrer" class="quick-contact__item quick-contact__item--tg">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          <span>Telegram</span>
        </a>
        <a href="tel:+77024663322" class="quick-contact__item quick-contact__item--tel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          <span>+7 702 466 3322</span>
        </a>
        <a href="mailto:traveltomangistau@gmail.com" class="quick-contact__item quick-contact__item--mail">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22,6 12,13 2,6" /></svg>
          <span>Email</span>
        </a>
      </div>

      <button type="button" id="quick-contact-trigger" class="quick-contact__trigger" aria-label="Quick contact options" aria-expanded="false" aria-controls="quick-contact-menu" title="Quick contact">
        <svg id="qc-icon-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        <svg id="qc-icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" hidden><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
      </button>
    </div>
  </div>

  <script type="module" src="/scripts/tour-page.js?v=14"></script>
</body>
</html>`;

  return { header, footer };
}

/* ==========================================================================
   1. BUILD /tours/index.html (CATALOG PAGE)
   ========================================================================== */
function buildCatalogPage() {
  const canonical = 'https://traveltomangistau.kz/tours';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://traveltomangistau.kz/' },
          { '@type': 'ListItem', position: 2, name: 'Mangystau 4x4 Tours', item: canonical },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Mangystau 4x4 Jeep Expeditions (1 to 8 Days)',
        numberOfItems: TOURS.length,
        itemListElement: TOURS.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.title,
          url: `https://traveltomangistau.kz${t.url}`,
        })),
      },
    ],
  };

  const head = renderSharedHead({
    title: 'All Mangystau 4x4 Jeep Tours (1 to 8 Days) | Travel to Mangistau',
    description:
      'Compare all 8 off-road 4x4 Jeep tours in Mangystau, Kazakhstan from $90 to $808. Day-by-day itineraries, Basic & Plus Private (+Starlink), Group Tours, and custom routes departing Aktau.',
    keywords:
      'Mangystau tours, Mangistau jeep tours catalog, Aktau 4x4 expeditions, Bozzhyra multi-day tour, Kazakhstan desert tour prices, Travel to Mangistau',
    canonical,
    ogImage: '/assets/images/og-mangystau-expedition.jpg',
    ogAlt: 'Mangystau 4x4 Jeep expeditions across chalk canyons and desert cliffs in Kazakhstan',
    jsonLd,
  });

  const { header, footer } = renderSharedChrome('4');

  const cardsHtml = TOURS.map((t) => {
    const cat = t.days >= 4 ? 'deep' : 'short';
    const minPrice = t.pricing.basic['4'];
    const routesBadge =
      t.days === 1
        ? '1 Day · 9 Routes'
        : t.itineraries.length > 1
          ? `${t.days} Days · ${t.itineraries.length} Routes`
          : `${t.days} Days · ${t.days - 1} Nights`;
    return `
      <article class="route-card" data-route-category="${cat}">
        <a href="${t.url}" class="route-card__media" aria-label="View full ${esc(t.title)} itinerary">
          <img src="${t.cardImage}" alt="${esc(t.title)} 4x4 Jeep expedition in Mangystau, Kazakhstan" class="route-card__img" loading="lazy" />
          <span class="route-card__days">${esc(routesBadge)}</span>
        </a>
        <div class="route-card__body">
          <div class="route-card__head">
            <h2 class="route-card__title"><a href="${t.url}">${esc(t.title.replace(/^\d+-Day\s+/i, ''))}</a></h2>
            <span class="route-card__price">from $${minPrice}</span>
          </div>
          <p class="route-card__summary">${esc(t.about.slice(0, 148))}${t.about.length > 148 ? '…' : ''}</p>
          <div class="route-card__actions">
            <a href="${t.url}" class="route-card__link">Full Itinerary</a>
            <button type="button" class="route-card__quote-btn" data-open-planner data-preset-days="${t.days}">Quote</button>
          </div>
        </div>
      </article>`;
  }).join('\n');

  const html = `${head}
<body>
  ${header}
  <main id="main-content">
    <section class="tour-hero" aria-label="Mangystau 4x4 Jeep Tours Catalog">
      <img src="/assets/images/landmark-bozzhyra.webp" alt="Bozzhyra chalk limestone spires in Mangystau, Western Kazakhstan" class="tour-hero__bg" width="1200" height="675" fetchpriority="high" />
      <div class="tour-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>4×4 Tours</span>
        </nav>
        <h1 class="tour-hero__title">Mangystau <span>4×4 Expeditions</span></h1>
        <p class="tour-hero__sub">Eight curated off-road routes from Aktau — from single-day canyon escapes to complete eight-day crossings of the Ustyurt Plateau, plus 100% custom itineraries.</p>
      </div>
    </section>

    <section class="section section--black">
      <div class="container">
        <header class="section-head section-head--row">
          <div>
            <p class="kicker">1 to 8 Days · Departing Aktau</p>
            <h2 class="display-title">All 8 <span>ready routes</span></h2>
          </div>
          <div class="filter-bar" role="group" aria-label="Filter tours by length">
            <button type="button" class="filter-btn" data-route-filter="all" aria-pressed="true">All 8</button>
            <button type="button" class="filter-btn" data-route-filter="deep" aria-pressed="false">4–8 Days</button>
            <button type="button" class="filter-btn" data-route-filter="short" aria-pressed="false">1–3 Days</button>
          </div>
        </header>

        <div class="routes-grid">
          ${cardsHtml}
        </div>

        <div class="custom-banner">
          <div>
            <p class="kicker">100% Personal Itinerary</p>
            <h3 class="custom-banner__title">Want a custom Mangystau route?</h3>
            <p class="custom-banner__text">Tell Eduard your dates, group size, and must-see canyons or underground mosques — we’ll build a private 4×4 expedition around your exact pace.</p>
          </div>
          <button type="button" class="btn btn--primary" data-open-planner data-preset-days="custom">Build Custom Tour</button>
        </div>
      </div>
    </section>

    <section class="section section--basalt">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Three Ways to Ride</p>
          <h2 class="display-title">Compare <span>expedition packages</span></h2>
          <p class="section-lead">Every multi-day tour is available in three transparent tiers so you can choose raw adventure, upgraded camp comfort with Starlink, or a guaranteed shared group.</p>
        </header>

        <div class="packages-grid">
          <article class="pkg-card">
            <span class="pkg-card__tag">Authentic Off-Road</span>
            <h3 class="pkg-card__title">Basic Private</h3>
            <p class="pkg-card__sub">Your own 4×4 SUV (1–4 guests) with full camping gear, three daily field meals, water, insurance, and tickets.</p>
            <ul class="pkg-list">
              ${getInclusions(4).basic.map((i) => `<li>${esc(i)}</li>`).join('')}
            </ul>
            <button type="button" class="btn btn--outline-light" data-open-planner data-preset-tier="basic">Calculate Basic</button>
          </article>

          <article class="pkg-card pkg-card--featured">
            <span class="pkg-card__tag">Most Comfortable</span>
            <h3 class="pkg-card__title">Plus Private</h3>
            <p class="pkg-card__sub">Private 4×4 upgraded with airport transfers, camp shower, private toilet cabin, 220V power, and Starlink internet.</p>
            <ul class="pkg-list">
              ${getInclusions(4).plus.map((i) => `<li>${esc(i)}</li>`).join('')}
            </ul>
            <button type="button" class="btn btn--primary" data-open-planner data-preset-tier="plus">Calculate Plus</button>
          </article>

          <article class="pkg-card">
            <span class="pkg-card__tag">Guaranteed Departure</span>
            <h3 class="pkg-card__title">Group Tour</h3>
            <p class="pkg-card__sub">Join fellow explorers at a fixed per-person rate — guaranteed departure even if you are a solo traveler.</p>
            <ul class="pkg-list">
              ${getInclusions(4).group.map((i) => `<li>${esc(i)}</li>`).join('')}
            </ul>
            <button type="button" class="btn btn--outline-light" data-open-planner data-preset-tier="group">Join a Group</button>
          </article>
        </div>
      </div>
    </section>
  </main>
  ${footer}`;

  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
  console.log('Generated public/tours/index.html');
}

/* ==========================================================================
   2. BUILD /tours/8-day.html ... /tours/1-day.html
   ========================================================================== */
function buildTourPage(tour, idx) {
  const canonical = `https://traveltomangistau.kz${tour.url}`;
  const minPrice = tour.pricing.basic['4'];
  const incl = getInclusions(tour.days);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://traveltomangistau.kz/' },
          { '@type': 'ListItem', position: 2, name: '4x4 Tours', item: 'https://traveltomangistau.kz/tours' },
          { '@type': 'ListItem', position: 3, name: tour.title, item: canonical },
        ],
      },
      {
        '@type': 'TouristTrip',
        name: tour.title,
        description: tour.about,
        touristType: ['Adventure travelers', 'Photographers', 'Small groups', 'Private 4x4 explorers'],
        provider: {
          '@type': 'TravelAgency',
          name: 'Travel to Mangistau',
          url: 'https://traveltomangistau.kz/',
          telephone: '+7-702-466-3322',
        },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'USD',
          lowPrice: String(minPrice),
          highPrice: String(tour.pricing.plus['1']),
          offerCount: 3,
        },
      },
      ...(tour.faqs.length
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: tour.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  const head = renderSharedHead({
    title: `${tour.title} in Mangystau — From $${minPrice} | Travel to Mangistau`,
    description: `${tour.title} (${tour.duration}) departing Aktau, Kazakhstan. ${tour.subtitle}. Private 4x4 Basic & Plus (+Starlink) and Group Tour packages from $${minPrice} per person.`,
    keywords: `${tour.title}, ${tour.days} day Mangystau tour, Mangistau jeep tour ${tour.days} days, Bozzhyra expedition, Aktau off-road tour, Kazakhstan 4x4 trip`,
    canonical,
    ogImage: tour.coverImage,
    ogAlt: `${tour.title} off-road landscape in Mangystau, Kazakhstan`,
    jsonLd,
  });

  const { header, footer } = renderSharedChrome(String(tour.days));

  const hasMultiRoutes = tour.itineraries.length > 1;
  const tabsHtml = hasMultiRoutes
    ? `<div class="filter-bar" role="group" aria-label="Choose route itinerary">
        ${tour.itineraries
          .map(
            (it, i) =>
              `<button type="button" class="filter-btn" data-itinerary-tab="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(it.label)}</button>`
          )
          .join('')}
      </div>`
    : '';

  const itineraryPanelsHtml = tour.itineraries
    .map((it, panelIdx) => {
      const daysHtml = it.days
        .map((day, dIdx) => {
          const badge = tour.days === 1 ? `Route ${String(dIdx + 1).padStart(2, '0')}` : `Day ${String(dIdx + 1).padStart(2, '0')}`;
          const cleanTitle = day.title
            .replace(/^Day\s*\d+\s*[:–—-]?\s*/i, '')
            .replace(/^Route\s*\d+\s*[:–—-]?\s*/i, '')
            .trim() || day.title;

          return `
          <article class="day-card">
            <span class="day-card__badge">${esc(badge)}</span>
            <div class="day-card__content">
              <h3 class="day-card__title">${esc(cleanTitle)}</h3>
              ${
                day.locations.length
                  ? `<div class="day-card__locs">${day.locations.map((loc) => `<span class="loc-pill">${esc(loc)}</span>`).join('')}</div>`
                  : ''
              }
              ${day.description ? `<p class="day-card__desc">${esc(day.description)}</p>` : ''}
            </div>
          </article>`;
        })
        .join('\n');

      return `
      <div class="itinerary-panel" data-itinerary-panel="${panelIdx}"${panelIdx > 0 ? ' hidden' : ''}>
        <div class="itinerary-list">${daysHtml}</div>
      </div>`;
    })
    .join('\n');

  const relatedTours = TOURS.filter((t) => t.days !== tour.days)
    .sort((a, b) => Math.abs(a.days - tour.days) - Math.abs(b.days - tour.days))
    .slice(0, 3);

  const waQuick = encodeURIComponent(`Hello Eduard! I'm interested in the ${tour.title} (${tour.duration}). Could you share availability?`);

  const html = `${head}
<body>
  ${header}
  <main id="main-content">
    <!-- Tour Hero -->
    <section class="tour-hero" aria-label="${esc(tour.title)}">
      <img src="${tour.coverImage}" alt="${esc(tour.title)} landscape in Mangystau, Western Kazakhstan" class="tour-hero__bg" fetchpriority="high" />
      <div class="tour-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><a href="/tours">4×4 Tours</a><span aria-hidden="true">/</span><span>${esc(tour.duration)}</span>
        </nav>
        <h1 class="tour-hero__title">${esc(tour.title)}</h1>
        <p class="tour-hero__sub">${esc(tour.subtitle)}</p>
        <div class="hero__actions" style="margin-top: 0.4rem;">
          <button type="button" class="btn btn--primary" data-open-planner data-preset-days="${tour.days}">Book This Route</button>
          <a href="https://wa.me/77024663322?text=${waQuick}" target="_blank" rel="noopener noreferrer" class="btn btn--glass">Ask on WhatsApp</a>
        </div>
      </div>
    </section>

    <!-- Quick Facts Strip -->
    <section class="tour-facts" aria-label="Expedition key facts">
      <div class="container">
        <dl class="tour-facts__grid">
          <div class="tour-fact">
            <dt class="tour-fact__label">Duration</dt>
            <dd class="tour-fact__val">${esc(tour.duration)}</dd>
          </div>
          <div class="tour-fact">
            <dt class="tour-fact__label">Starting From</dt>
            <dd class="tour-fact__val tour-fact__val--accent">$${minPrice} / person</dd>
          </div>
          <div class="tour-fact">
            <dt class="tour-fact__label">Difficulty</dt>
            <dd class="tour-fact__val">${esc(tour.difficulty)}</dd>
          </div>
          <div class="tour-fact">
            <dt class="tour-fact__label">Best Season</dt>
            <dd class="tour-fact__val">${esc(tour.season)}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- Overview & Highlights -->
    <section class="section section--chalk">
      <div class="container">
        <div class="overview-grid">
          <div class="overview-text">
            <p class="kicker">About This Expedition</p>
            <h2 class="display-title">What awaits <span>on the track</span></h2>
            <p>${esc(tour.about)}</p>
            <div style="margin-top: 0.5rem;">
              <a href="#packages" class="btn btn--dark">View 3 Packages &amp; Prices</a>
            </div>
          </div>

          <div class="highlights-box">
            <p class="kicker">Route Highlights</p>
            <ul class="highlights-list">
              ${tour.highlights.map((h) => `<li>${esc(h)}</li>`).join('\n              ')}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Full Day-by-Day Itinerary -->
    <section id="itinerary" class="section section--black">
      <div class="container">
        <header class="section-head section-head--row">
          <div>
            <p class="kicker">${tour.days === 1 ? '9 Express Options from Aktau' : 'Step-by-Step Route Plan'}</p>
            <h2 class="display-title">${tour.days === 1 ? 'Choose your <span>1-day route</span>' : 'Day-by-day <span>itinerary</span>'}</h2>
          </div>
          ${tabsHtml}
        </header>

        ${itineraryPanelsHtml}
      </div>
    </section>

    <!-- 3 Transparent Packages -->
    <section id="packages" class="section section--basalt">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Transparent Pricing (USD)</p>
          <h2 class="display-title">Choose your <span>package</span></h2>
          <p class="section-lead">All rates are per person for the full ${esc(tour.duration.toLowerCase())} trip departing Aktau. Private tours use one 4×4 SUV for up to 4 guests.</p>
        </header>

        <div class="packages-grid">
          <!-- Basic Private -->
          <article class="pkg-card">
            <span class="pkg-card__tag">Authentic 4×4 Private</span>
            <h3 class="pkg-card__title">Basic Private</h3>
            <p class="pkg-card__price">from $${tour.pricing.basic['4'].toLocaleString('en-US')} <small>/ person</small></p>
            <div class="price-tiers">
              <div class="price-tier"><span>1 person</span><strong>$${tour.pricing.basic['1'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>2 people</span><strong>$${tour.pricing.basic['2'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>3 people</span><strong>$${tour.pricing.basic['3'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>4 people</span><strong>$${tour.pricing.basic['4'].toLocaleString('en-US')}</strong></div>
            </div>
            <ul class="pkg-list">
              ${incl.basic.map((i) => `<li>${esc(i)}</li>`).join('\n              ')}
            </ul>
            <button type="button" class="btn btn--outline-light" data-open-planner data-preset-days="${tour.days}" data-preset-tier="basic">Book Basic Private</button>
          </article>

          <!-- Plus Private -->
          <article class="pkg-card pkg-card--featured">
            <span class="pkg-card__tag">Upgraded Comfort + Starlink</span>
            <h3 class="pkg-card__title">Plus Private</h3>
            <p class="pkg-card__price">from $${tour.pricing.plus['4'].toLocaleString('en-US')} <small>/ person</small></p>
            <div class="price-tiers">
              <div class="price-tier"><span>1 person</span><strong>$${tour.pricing.plus['1'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>2 people</span><strong>$${tour.pricing.plus['2'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>3 people</span><strong>$${tour.pricing.plus['3'].toLocaleString('en-US')}</strong></div>
              <div class="price-tier"><span>4 people</span><strong>$${tour.pricing.plus['4'].toLocaleString('en-US')}</strong></div>
            </div>
            <ul class="pkg-list">
              ${incl.plus.map((i) => `<li>${esc(i)}</li>`).join('\n              ')}
            </ul>
            <button type="button" class="btn btn--primary" data-open-planner data-preset-days="${tour.days}" data-preset-tier="plus">Book Plus Private</button>
          </article>

          <!-- Group Tour -->
          <article class="pkg-card">
            <span class="pkg-card__tag">Shared 4×4 · Guaranteed</span>
            <h3 class="pkg-card__title">Group Tour</h3>
            <p class="pkg-card__price">$${tour.pricing.group.toLocaleString('en-US')} <small>/ person</small></p>
            <p class="pkg-card__sub">Guaranteed departure — even for a single traveler. Join fellow explorers and share the trail.</p>
            <ul class="pkg-list">
              ${incl.group.map((i) => `<li>${esc(i)}</li>`).join('\n              ')}
            </ul>
            <button type="button" class="btn btn--outline-light" data-open-planner data-preset-days="${tour.days}" data-preset-tier="group">Join Group Tour</button>
          </article>
        </div>

        <div class="custom-banner">
          <div>
            <p class="kicker">Need Adjustments?</p>
            <h3 class="custom-banner__title">Customize this ${tour.days}-day route</h3>
            <p class="custom-banner__text">Want extra photography stops, underground mosques, hotel nights, or a different pickup schedule? Eduard can adapt any day of this itinerary for your group.</p>
          </div>
          <button type="button" class="btn btn--primary" data-open-planner data-preset-days="custom">Request Custom Route</button>
        </div>
      </div>
    </section>

    <!-- Tour FAQ -->
    <section id="faq" class="section section--black">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Before You Pack</p>
          <h2 class="display-title">Common <span>questions</span></h2>
        </header>

        <div class="faq-list">
          ${tour.faqs
            .map(
              (f, i) => `
          <details class="faq-item"${i === 0 ? ' open' : ''}>
            <summary>${esc(f.q)}</summary>
            <div class="faq-item__body">${esc(f.a)}</div>
          </details>`
            )
            .join('\n')}
        </div>
      </div>
    </section>

    <!-- Other Expedition Durations -->
    <section class="section section--basalt">
      <div class="container">
        <header class="section-head section-head--row">
          <div>
            <p class="kicker">Explore More Durations</p>
            <h2 class="display-title">Other <span>Mangystau routes</span></h2>
          </div>
          <a href="/tours" class="btn btn--outline-light">View All 8 Tours</a>
        </header>

        <div class="related-grid">
          ${relatedTours
            .map(
              (rt) => `
          <a href="${rt.url}" class="related-card">
            <span class="related-card__meta">${esc(rt.duration)}</span>
            <h3 class="related-card__title">${esc(rt.title)}</h3>
            <span class="related-card__price">from $${rt.pricing.basic['4']} / person →</span>
          </a>`
            )
            .join('\n')}
        </div>
      </div>
    </section>
  </main>
  ${footer}`;

  fs.writeFileSync(path.join(OUT_DIR, `${tour.slug}.html`), html, 'utf8');
  console.log(`Generated public/tours/${tour.slug}.html`);
}

buildCatalogPage();
TOURS.forEach(buildTourPage);
console.log('Done generating all 9 tour pages!');

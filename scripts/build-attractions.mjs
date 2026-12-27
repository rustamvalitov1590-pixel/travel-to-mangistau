import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ATTRACTIONS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/attractions-data.json'), 'utf8'));
const ASSET_V = '15';

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const CAT_LABELS = {
  canyons: 'Canyon & Cliffs',
  sacred: 'Sacred Mosque & Heritage',
  oases: 'Salt, Cave & Oasis',
};

const canyonsCount = ATTRACTIONS.filter((a) => a.category === 'canyons').length;
const sacredCount = ATTRACTIONS.filter((a) => a.category === 'sacred').length;
const oasesCount = ATTRACTIONS.filter((a) => a.category === 'oases').length;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://traveltomangistau.kz/' },
        { '@type': 'ListItem', position: 2, name: '19 Mangystau Attractions', item: 'https://traveltomangistau.kz/attractions' },
      ],
    },
    {
      '@type': 'ItemList',
      name: '19 Top Mangystau Landmarks, Canyons & Underground Mosques in Kazakhstan',
      numberOfItems: ATTRACTIONS.length,
      itemListElement: ATTRACTIONS.map((a, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'TouristAttraction',
          name: a.title,
          description: a.paragraphs[0] || '',
          image: `https://traveltomangistau.kz${a.mainImg}`,
          url: `https://traveltomangistau.kz/attractions#${a.id}`,
        },
      })),
    },
  ],
};

const cardsHtml = ATTRACTIONS.map((a, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  const gallery = a.gallery && a.gallery.length ? a.gallery : [a.mainImg];
  const hasMultipleParas = a.paragraphs.length > 1;
  const catLabel = CAT_LABELS[a.category] || 'Mangystau Landmark';

  const thumbsHtml =
    gallery.length > 1
      ? `<div class="place-card__thumbs" role="group" aria-label="${esc(a.title)} photo angles">
          ${gallery
            .map(
              (src, i) => `
            <button
              type="button"
              class="place-thumb${i === 0 ? ' is-active' : ''}"
              data-thumb-src="${src}"
              data-thumb-alt="${esc(a.title)} view ${i + 1} in Mangystau, Kazakhstan"
              aria-label="View photo ${i + 1} of ${esc(a.title)}"
            >
              <img src="${src}" alt="${esc(a.title)} thumbnail ${i + 1}" loading="lazy" />
            </button>`
            )
            .join('')}
        </div>`
      : '';

  const tourLinksHtml = a.tours
    .map((t) => `<a href="${t.url}" class="tour-pill">${esc(t.label)} Tour</a>`)
    .join('');

  return `
      <article id="${esc(a.id)}" class="place-card" data-place-category="${esc(a.category)}">
        <div class="place-card__media">
          <button type="button" class="place-card__stage" aria-label="Open fullscreen photo gallery for ${esc(a.title)}">
            <img
              src="${a.mainImg}"
              alt="${esc(a.title)} landscape in Mangystau, Western Kazakhstan"
              class="place-card__img"
              loading="lazy"
            />
            <span class="place-card__badge">${esc(catLabel)}</span>
            <span class="place-card__zoom" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            </span>
          </button>
          ${thumbsHtml}
        </div>

        <div class="place-card__body">
          <div class="place-card__meta">
            <span class="place-card__num">${num} / ${ATTRACTIONS.length}</span>
            <span class="place-card__tag">${esc(a.tag)}</span>
          </div>

          <h2 class="place-card__title">${esc(a.title)}</h2>

          <div class="place-card__text${hasMultipleParas ? ' is-collapsed' : ''}">
            ${a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n            ')}
          </div>

          ${hasMultipleParas ? '<button type="button" class="place-card__toggle">Read full story</button>' : ''}

          <div class="place-card__tours">
            <span class="place-card__tours-label">${a.tours.length ? 'Visit on these 4×4 expeditions:' : 'Available on tailor-made routes:'}</span>
            <div class="tour-pills">
              ${tourLinksHtml}
              <button type="button" class="tour-pill tour-pill--custom" data-custom-place="${esc(a.title)}">+ Add to Custom Route</button>
            </div>
          </div>
        </div>
      </article>`;
}).join('\n');

// Curated bottom gallery: secondary angles from across Mangystau (up to 24 best shots)
const galleryItems = [];
ATTRACTIONS.forEach((a) => {
  const extras = (a.gallery || []).slice(1);
  if (extras[0]) {
    galleryItems.push({ src: extras[0], cap: a.title, alt: `${a.title} off-road view in Mangystau` });
  }
});
ATTRACTIONS.forEach((a) => {
  const extras = (a.gallery || []).slice(2);
  if (extras[0] && galleryItems.length < 24) {
    galleryItems.push({ src: extras[0], cap: a.title, alt: `${a.title} expedition photography in Kazakhstan` });
  }
});

const galleryHtml = galleryItems
  .map(
    (g) => `
        <button
          type="button"
          class="gallery-tile"
          data-gallery-tile
          data-gallery-src="${g.src}"
          data-gallery-alt="${esc(g.alt)}"
          data-gallery-cap="${esc(g.cap)}"
          aria-label="Inspect photo: ${esc(g.cap)}"
        >
          <img src="${g.src}" alt="${esc(g.alt)}" loading="lazy" />
          <span class="gallery-tile__cap">${esc(g.cap)}</span>
        </button>`
  )
  .join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <!-- Primary SEO -->
  <title>19 Mangystau Attractions, Canyons &amp; Underground Mosques | Travel to Mangistau</title>
  <meta name="description" content="Explore all 19 landmarks of Mangystau, Kazakhstan: Bozzhyra Fangs, Kyzylkup Tiramisu Cliffs, Mount Sherkala, Beket-Ata &amp; Shakpak-Ata underground mosques, Tuzbair salt flats, Torysh Valley of Balls, and photo gallery." />
  <meta name="keywords" content="Mangystau attractions, Bozzhyra Kazakhstan, Kyzylkup canyon, Beket-Ata underground mosque, Shakpak-Ata, Karaman-Ata, Mount Sherkala, Torysh Valley of Balls, Tuzbair salt marsh, Zhygylgan, Airakty, Ybykty canyon, Karagiye depression" />
  <meta name="author" content="Eduard Chuishbaev — Travel to Mangistau" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="google-site-verification" content="5HoiZVF5J_bxrgXJn5o5nFZ5pqMsOC05vXt81dhmdiE" />
  <meta name="yandex-verification" content="a34e08b857d6dcae" />
  <link rel="canonical" href="https://traveltomangistau.kz/attractions" />

  <!-- Local Geo SEO -->
  <meta name="geo.region" content="KZ-MAN" />
  <meta name="geo.placename" content="Aktau, Mangystau, Kazakhstan" />
  <meta name="geo.position" content="43.6532;51.1975" />

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Travel to Mangistau" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:url" content="https://traveltomangistau.kz/attractions" />
  <meta property="og:title" content="19 Mangystau Attractions, Canyons &amp; Sacred Mosques | Travel to Mangistau" />
  <meta property="og:description" content="Complete off-road field guide to Mangystau’s 19 most dramatic canyons, salt flats, desert oases, and ancient underground mosques." />
  <meta property="og:image" content="https://traveltomangistau.kz/assets/images/landmark-bozzhyra.webp" />
  <meta property="og:image:alt" content="Bozzhyra limestone spires in Mangystau, Western Kazakhstan" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="19 Mangystau Attractions &amp; Landmarks | Travel to Mangistau" />
  <meta name="twitter:description" content="Explore Bozzhyra, Kyzylkup, Beket-Ata, Sherkala, Torysh, Tuzbair, and 13 more hidden places across Mangystau." />
  <meta name="twitter:image" content="https://traveltomangistau.kz/assets/images/landmark-bozzhyra.webp" />

  <!-- Theme & Favicon -->
  <meta name="theme-color" content="#0a0b09" />
  <link rel="icon" type="image/png" href="/favicon.png" />

  <!-- Fonts & Styles -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <link rel="stylesheet" href="/styles/tokens.css?v=${ASSET_V}" />
  <link rel="stylesheet" href="/styles/main.css?v=${ASSET_V}" />
  <link rel="stylesheet" href="/styles/tours.css?v=${ASSET_V}" />
  <link rel="stylesheet" href="/styles/attractions.css?v=${ASSET_V}" />

  <script defer src="/scripts/analytics.js?v=${ASSET_V}"></script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <div id="scroll-progress" class="scroll-progress" aria-hidden="true"></div>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <!-- Global Header -->
  <header id="site-header" class="site-header">
    <div class="site-header__inner">
      <a href="/" class="brand" aria-label="Travel to Mangistau — Home">
        <img src="/assets/images/logo-travel-to-mangistau.webp" alt="Travel to Mangistau 4x4 expedition emblem" class="brand__mark" width="38" height="38" />
        <span class="brand__name">Travel to Mangistau</span>
      </a>

      <nav class="nav-desktop" aria-label="Primary navigation">
        <a class="nav-desktop__link" href="/attractions" aria-current="page">19 Places</a>
        <a class="nav-desktop__link" href="/#quiz">Route Quiz</a>
        <a class="nav-desktop__link" href="/tours">4×4 Tours</a>
        <a class="nav-desktop__link" href="/#about">The Guide</a>
        <a class="nav-desktop__link" href="/reviews">Reviews</a>
      </nav>

      <div class="header-right">
        <button type="button" class="btn btn--primary btn--compact header-cta" data-open-planner data-preset-days="4">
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
  </header>

  <main id="main-content">
    <!-- Hero -->
    <section class="tour-hero" aria-label="19 Mangystau Attractions and Landmarks">
      <img
        src="/assets/images/landmark-bozzhyra.webp"
        alt="Chalk limestone spires of Bozzhyra Tract in Mangystau, Kazakhstan"
        class="tour-hero__bg"
        width="1200"
        height="675"
        fetchpriority="high"
      />
      <div class="tour-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>19 Attractions</span>
        </nav>
        <h1 class="tour-hero__title">19 Wild Places of <span>Mangystau</span></h1>
        <p class="tour-hero__sub">Ancient seabeds, crimson chalk canyons, sacred rock-hewn Sufi mosques, blinding salt flats, and hidden Caspian oases — every location reachable by 4×4 from Aktau.</p>
        <div class="hero__actions" style="margin-top: 0.4rem;">
          <a href="/tours" class="btn btn--primary">Explore All 8 Tours</a>
          <a href="#gallery" class="btn btn--glass">Expedition Gallery</a>
        </div>
      </div>
    </section>

    <!-- All 19 Attractions Directory -->
    <section class="section section--black" aria-label="Complete list of 19 Mangystau landmarks">
      <div class="container">
        <div class="places-toolbar">
          <div class="filter-bar" role="group" aria-label="Filter attractions by category">
            <button type="button" class="filter-btn" data-place-filter="all" aria-pressed="true">All 19</button>
            <button type="button" class="filter-btn" data-place-filter="canyons" aria-pressed="false">Canyons &amp; Cliffs (${canyonsCount})</button>
            <button type="button" class="filter-btn" data-place-filter="sacred" aria-pressed="false">Sacred Mosques (${sacredCount})</button>
            <button type="button" class="filter-btn" data-place-filter="oases" aria-pressed="false">Salt, Caves &amp; Oases (${oasesCount})</button>
          </div>
          <p class="places-count">Showing <strong id="places-visible-count">${ATTRACTIONS.length}</strong> Mangystau landmarks</p>
        </div>

        <div class="places-stack">
          ${cardsHtml}
        </div>

        <p id="attractions-sacred-note" class="terrain-note">
          Planning a deeper spiritual &amp; historical pilgrimage? Custom Mangystau itineraries can also include <strong>Shopan-Ata</strong> and <strong>Sultan Epe</strong> underground mosques.
        </p>

        <div class="custom-banner">
          <div>
            <p class="kicker">Pick Your Own Stops</p>
            <h2 class="custom-banner__title">Want to combine your favorite places?</h2>
            <p class="custom-banner__text">Tell Eduard which canyons, salt flats, and sacred mosques are on your bucket list — we’ll design a private 4×4 expedition at your exact pace.</p>
          </div>
          <button type="button" class="btn btn--primary" data-open-planner data-preset-days="custom">Build Custom Route</button>
        </div>
      </div>
    </section>

    <!-- Curated Expedition Photo Gallery -->
    <section id="gallery" class="section section--basalt" aria-label="Mangystau expedition photo gallery">
      <div class="container">
        <header class="section-head">
          <p class="kicker">From Our 4×4 Expeditions</p>
          <h2 class="display-title">Mangystau <span>in focus</span></h2>
          <p class="section-lead">Tap any frame to inspect full-screen — real expedition views across canyons, camps, and sacred steppe monuments.</p>
        </header>

        <div class="gallery-grid">
          ${galleryHtml}
        </div>
      </div>
    </section>
  </main>

  <!-- Global Footer -->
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
            <li><a href="/attractions">19 Mangystau Attractions</a></li>
            <li><a href="/tours">All 8 Mangystau Tours</a></li>
            <li><a href="/#quiz">30-Second Route Quiz</a></li>
            <li><a href="/reviews">Traveler Reviews &amp; Videos</a></li>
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

  <!-- Mobile Nav Drawer -->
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
          <li><a class="nav-dialog__link" href="/attractions">19 Places <span>02</span></a></li>
          <li><a class="nav-dialog__link" href="/tours">4×4 Tours <span>03</span></a></li>
          <li><a class="nav-dialog__link" href="/#quiz">Route Quiz <span>04</span></a></li>
          <li><a class="nav-dialog__link" href="/reviews">Reviews <span>05</span></a></li>
        </ul>
      </nav>

      <div class="nav-dialog__footer">
        <button type="button" class="btn btn--primary" data-open-planner data-preset-days="4">Configure Your 4×4</button>
        <a href="https://wa.me/77024663322" target="_blank" rel="noopener noreferrer" class="btn btn--glass">WhatsApp +7 702 466 3322</a>
      </div>
    </div>
  </dialog>

  <!-- Shared 4x4 Trip Configurator Dialog -->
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
          <option value="custom">Custom / Tailor-Made Expedition</option>
          <option value="8">8-Day Hidden Gem Expedition</option>
          <option value="7">7-Day Discovery Tour</option>
          <option value="6">6-Day Adventure Tour</option>
          <option value="5">5-Day Wild Side Tour</option>
          <option value="4" selected>4-Day Intensive Tour</option>
          <option value="3">3-Day Desert Tour</option>
          <option value="2">2-Day Weekend Tour</option>
          <option value="1">1-Day Express Tour</option>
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
          <span id="planner-estimate-sub" class="estimate-box__sub">1 × 4×4 SUV · Total $1,234</span>
        </div>
        <strong id="planner-estimate" class="estimate-box__price">$617 / person</strong>
      </div>

      <div class="sheet-actions">
        <button type="submit" class="btn btn--primary">Send via WhatsApp</button>
        <button type="button" id="planner-email-btn" class="btn btn--glass">Send via Email</button>
      </div>

      <button type="button" id="cancel-planner-dialog" class="sheet-cancel">Close</button>
    </form>
  </dialog>

  <!-- Fullscreen Photo Lightbox -->
  <dialog id="photo-lightbox" class="photo-lightbox" aria-label="Photo lightbox">
    <div class="film-dialog__bar">
      <span id="lightbox-title" class="film-dialog__title">Mangystau</span>
      <button type="button" id="close-photo-lightbox" class="modal-close" aria-label="Close photo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
    <div class="photo-lightbox__stage">
      <img id="lightbox-img" src="" alt="" />
      <button type="button" id="lightbox-prev" class="photo-lightbox__nav photo-lightbox__nav--prev" aria-label="Previous photo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button type="button" id="lightbox-next" class="photo-lightbox__nav photo-lightbox__nav--next" aria-label="Next photo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>
  </dialog>

  <!-- Global Floating Dock -->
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

  <script type="module" src="/scripts/attractions-page.js?v=${ASSET_V}"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'public/attractions.html'), html, 'utf8');
console.log(`Generated public/attractions.html (${ATTRACTIONS.length} attractions, ${galleryItems.length} gallery photos)`);

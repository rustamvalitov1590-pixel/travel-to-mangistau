import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TABS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/legal-data.json'), 'utf8'));
const ASSET_V = '17';

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function linkify(safeHtml) {
  return safeHtml
    .replace(/traveltomangistau@gmail\.com/g, '<a href="mailto:traveltomangistau@gmail.com">traveltomangistau@gmail.com</a>')
    .replace(/\+7 702 466 3322/g, '<a href="tel:+77024663322">+7 702 466 3322</a>');
}

function formatLegalBody(raw) {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  let html = '';
  let inList = false;

  const flushList = () => {
    if (inList) {
      html += '</ul>\n';
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.startsWith('• ')) {
      if (!inList) {
        html += '<ul class="legal-bullets">\n';
        inList = true;
      }
      html += `  <li>${linkify(esc(line.slice(2).trim()))}</li>\n`;
    } else if (line.startsWith('* ')) {
      flushList();
      html += `<p class="legal-doc__note">${linkify(esc(line.slice(2).trim()))}</p>\n`;
    } else if (
      /^\d+\.\s+[A-Z]/.test(line) ||
      /^Article\s+\d+/i.test(line) ||
      (/^[A-Z][A-Za-z\s&/-]{3,52}:$/.test(line) && !line.includes('@'))
    ) {
      flushList();
      html += `<h3 class="legal-doc__h3">${esc(line.replace(/:$/, ''))}</h3>\n`;
    } else {
      flushList();
      html += `<p>${linkify(esc(line))}</p>\n`;
    }
  }
  flushList();
  return html;
}

function copyRow(label, value, copyable = false) {
  return `
        <div class="bank-row">
          <span class="bank-row__label">${esc(label)}</span>
          <span class="bank-row__val-wrap">
            <span class="bank-row__val">${linkify(esc(value))}</span>
            ${copyable ? `<button type="button" class="copy-btn" data-copy-val="${esc(value)}">Copy</button>` : ''}
          </span>
        </div>`;
}

const companyDetailsHtml = `
      <div class="bank-grid">
        <div class="bank-card bank-card--wide">
          <h3 class="bank-card__title">Legal Entity — Republic of Kazakhstan</h3>
          <div class="bank-rows">
            ${copyRow('Company Name', 'IE "Travel to Mangystau"')}
            ${copyRow('Director', 'Chuishbaev Eduard Esbolatovich')}
            ${copyRow('IIN', '850907301293', true)}
            ${copyRow('Physical Address', '130000, Aktau, 11 microdistrict, building 5, office 58')}
            ${copyRow('Phone / WhatsApp', '+7 702 466 3322')}
            ${copyRow('Email', 'traveltomangistau@gmail.com')}
          </div>
        </div>

        <div class="bank-card">
          <h3 class="bank-card__title">AO «Kaspi Bank JSC»</h3>
          <div class="bank-rows">
            ${copyRow('City', 'Kazakhstan, Aktau')}
            ${copyRow('BIC', 'CASPKZKA', true)}
            ${copyRow('Kbe', '19')}
            ${copyRow('IBAN (USD)', 'KZ74722C000034340511', true)}
            ${copyRow('IBAN (EUR)', 'KZ74722C000034340511', true)}
            ${copyRow('IBAN (KZT)', 'KZ74722C000034340511', true)}
          </div>
        </div>

        <div class="bank-card">
          <h3 class="bank-card__title">AO «Bereke Bank»</h3>
          <div class="bank-rows">
            ${copyRow('City', 'Kazakhstan, Aktau')}
            ${copyRow('BIC', 'BRKEKZKA', true)}
            ${copyRow('BIN', '93074000137', true)}
            ${copyRow('IBAN (USD)', 'KZ31914082204LZ03745', true)}
            ${copyRow('IBAN (KZT)', 'KZ63914082204US01B7M', true)}
          </div>
        </div>

        <div class="bank-card bank-card--wide">
          <h3 class="bank-card__title">International Wire — USD Correspondent</h3>
          <div class="bank-rows">
            ${copyRow('Beneficiary Bank', 'CITIBANK N.A., New York, USA')}
            ${copyRow('SWIFT', 'CITIUS33', true)}
            ${copyRow('Correspondent Bank', 'Bereke Bank JSC, Almaty, Kazakhstan')}
            ${copyRow('Correspondent SWIFT', 'BRKEKZKA', true)}
          </div>
        </div>
      </div>`;

const tabsButtonsHtml = TABS.map(
  (t, i) => `
          <button
            type="button"
            role="tab"
            id="tab-${esc(t.id)}"
            class="legal-tab"
            data-legal-tab="${esc(t.id)}"
            aria-controls="panel-${esc(t.id)}"
            aria-selected="${i === 0 ? 'true' : 'false'}"
          >${esc(t.label)}</button>`
).join('');

const panelsHtml = TABS.map(
  (t, i) => `
        <section
          id="panel-${esc(t.id)}"
          class="legal-panel"
          role="tabpanel"
          aria-labelledby="tab-${esc(t.id)}"
          data-legal-panel="${esc(t.id)}"
          ${i > 0 ? 'hidden' : ''}
        >
          <article class="legal-doc">
            <h2 class="legal-doc__title">${esc(t.title)}</h2>
            ${t.id === 'company-details' ? companyDetailsHtml : formatLegalBody(t.body)}
          </article>
        </section>`
).join('\n');

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://traveltomangistau.kz/' },
    { '@type': 'ListItem', position: 2, name: 'Privacy, Payment & Legal Terms', item: 'https://traveltomangistau.kz/privacy' },
  ],
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <!-- Primary SEO -->
  <title>Payment &amp; Refund Policy, Privacy &amp; Terms | Travel to Mangistau</title>
  <meta name="description" content="Official Payment &amp; Refund Policy (20% deposit / 80% before departure), Privacy Policy, Booking Terms &amp; Conditions, and verified bank details of IE Travel to Mangystau in Aktau, Kazakhstan." />
  <meta name="author" content="Eduard Chuishbaev — Travel to Mangistau" />
  <meta name="robots" content="index, follow" />
  <meta name="google-site-verification" content="5HoiZVF5J_bxrgXJn5o5nFZ5pqMsOC05vXt81dhmdiE" />
  <meta name="yandex-verification" content="a34e08b857d6dcae" />
  <link rel="canonical" href="https://traveltomangistau.kz/privacy" />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Travel to Mangistau" />
  <meta property="og:url" content="https://traveltomangistau.kz/privacy" />
  <meta property="og:title" content="Payment, Privacy &amp; Legal Terms | Travel to Mangistau" />
  <meta property="og:description" content="Payment &amp; Refund rules, Privacy Policy, Booking Terms &amp; Conditions, and official company bank details for IE Travel to Mangystau." />
  <meta property="og:image" content="https://traveltomangistau.kz/assets/images/og-mangystau-expedition.jpg" />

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
  <link rel="stylesheet" href="/styles/legal.css?v=${ASSET_V}" />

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
        <a class="nav-desktop__link" href="/attractions">19 Places</a>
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
    <section class="tour-hero" aria-label="Legal Information and Policies">
      <img
        src="/assets/images/landmark-tuzbair.webp"
        alt="White chalk cliffs of Tuzbair Salt Marsh in Mangystau, Kazakhstan"
        class="tour-hero__bg"
        width="1280"
        height="960"
        fetchpriority="high"
      />
      <div class="tour-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Legal &amp; Privacy</span>
        </nav>
        <h1 class="tour-hero__title">Legal, Payment &amp; <span>Privacy</span></h1>
        <p class="tour-hero__sub">Transparent booking terms, 20% / 80% payment &amp; refund rules, personal data protection, and official bank details of IE “Travel to Mangystau”.</p>
      </div>
    </section>

    <!-- 4-Tab Legal Document Hub -->
    <section class="section section--black" aria-label="Company policies and legal terms">
      <div class="container">
        <div class="legal-tabs-bar" role="tablist" aria-label="Legal documents">
          ${tabsButtonsHtml}
        </div>

        ${panelsHtml}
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
          <li><a class="nav-dialog__link" href="/reviews">Reviews <span>04</span></a></li>
          <li><a class="nav-dialog__link" href="/faq">FAQ <span>05</span></a></li>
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

  <script type="module" src="/scripts/legal-page.js?v=${ASSET_V}"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'public/privacy.html'), html, 'utf8');
console.log(`Generated public/privacy.html (${TABS.length} legal tabs)`);

/* ==========================================================================
   Travel to Mangistau — Shared Expedition Widgets
   1. Open Group Departures Calendar (Home + /tours)
   2. Mangystau Weather by Month + Interactive Desert Packing Checklist (/faq)
   3. Live Aktau Local Time (UTC+5) + Real-Time Mangystau Weather (Open-Meteo)
   ========================================================================== */

import {
  WHATSAPP_NUMBER,
  GROUP_DEPARTURES,
  MANGYSTAU_CLIMATE_MONTHS,
  MANGYSTAU_SEASONS,
  PACKING_CHECKLIST,
} from './data.js?v=23';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==========================================================================
   1. OPEN GROUP DEPARTURES (Home & /tours)
   ========================================================================== */
export function initGroupDepartures() {
  const root = document.getElementById('group-departures-root');
  if (!root || root.dataset.init === '1') return;
  root.dataset.init = '1';

  const compact = root.dataset.compact === 'true';
  let activeSeason = 'all';

  const render = () => {
    const filtered = GROUP_DEPARTURES.filter(
      (d) => activeSeason === 'all' || d.season === activeSeason
    );
    const list = compact && activeSeason === 'all' ? filtered.slice(0, 4) : filtered;

    const cardsHtml = list
      .map((dep) => {
        const msg = encodeURIComponent(
          `Hi Eduard! I'd like to join the open group departure: ${dep.route} (${dep.dates}, $${dep.price}/person). Are seats still available?`
        );
        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
        const badgeCls = dep.urgent ? 'dep-seat dep-seat--urgent' : 'dep-seat';
        return `
          <article class="dep-card">
            <div class="dep-card__top">
              <span class="dep-card__date">${esc(dep.dates)}</span>
              <span class="${badgeCls}">${esc(dep.status)}</span>
            </div>
            <h3 class="dep-card__title"><a href="${esc(dep.href)}">${esc(dep.route)}</a></h3>
            <p class="dep-card__highlights">${esc(dep.highlights)}</p>
            <div class="dep-card__foot">
              <div class="dep-card__price">
                <strong>$${dep.price.toLocaleString('en-US')}</strong>
                <span>/ person · Group 4×4</span>
              </div>
              <div class="dep-card__actions">
                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary dep-btn">Join Group</a>
                <a href="${esc(dep.href)}" class="dep-link">Itinerary →</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    root.innerHTML = `
      <div class="dep-controls">
        <div class="filter-bar" role="group" aria-label="Filter group departures by season">
          <button type="button" class="filter-btn" data-dep-season="all" aria-pressed="${activeSeason === 'all'}">All 2027 Dates</button>
          <button type="button" class="filter-btn" data-dep-season="spring" aria-pressed="${activeSeason === 'spring'}">Spring (Apr–May)</button>
          <button type="button" class="filter-btn" data-dep-season="summer" aria-pressed="${activeSeason === 'summer'}">Summer (Jun–Aug)</button>
          <button type="button" class="filter-btn" data-dep-season="autumn" aria-pressed="${activeSeason === 'autumn'}">Autumn (Sep–Oct)</button>
        </div>
        <button type="button" class="btn btn--outline-light dep-custom-btn" data-open-planner data-preset-tier="group">
          Request Your Own Date
        </button>
      </div>
      <div class="dep-grid">${cardsHtml}</div>
      <p class="dep-note">
        Traveling solo or as a couple? Join an open 4×4 seat above, or message Eduard to open a new group departure on your dates. Private 4×4 tours depart any day of the year.
      </p>
    `;

    root.querySelectorAll('[data-dep-season]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSeason = btn.getAttribute('data-dep-season') || 'all';
        render();
      });
    });

    // Wire dynamically injected planner button to existing #expedition-dialog if present
    root.querySelector('[data-open-planner]')?.addEventListener('click', () => {
      document.querySelector('header [data-open-planner]')?.click();
    });
  };

  render();
}

/* ==========================================================================
   2. SEASON WEATHER GUIDE + INTERACTIVE DESERT PACKING CHECKLIST (/faq)
   ========================================================================== */
export function initSeasonAndPacking() {
  const root = document.getElementById('season-packing-root');
  if (!root || root.dataset.init === '1') return;
  root.dataset.init = '1';

  const STORAGE_KEY = 'mangistau_packing_v1';
  let checked = {};
  try {
    checked = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    checked = {};
  }

  const totalItems = PACKING_CHECKLIST.reduce((acc, g) => acc + g.items.length, 0);

  const monthsHtml = MANGYSTAU_CLIMATE_MONTHS.map((mo) => {
    const pct = Math.max(12, Math.min(100, Math.round(((mo.day + 6) / 42) * 100)));
    return `
      <div class="climate-col climate-col--${mo.tier}" title="${esc(mo.m)}: ${mo.day}°C day / ${mo.night}°C night — ${esc(mo.note)}">
        <span class="climate-col__hi">${mo.day}°</span>
        <div class="climate-col__track">
          <span class="climate-col__bar" style="height:${pct}%"></span>
        </div>
        <span class="climate-col__lo">${mo.night}°</span>
        <span class="climate-col__month">${esc(mo.m)}</span>
      </div>
    `;
  }).join('');

  const seasonsHtml = MANGYSTAU_SEASONS.map(
    (s) => `
      <article class="season-card">
        <div class="season-card__head">
          <h3 class="season-card__title">${esc(s.name)}</h3>
          <span class="season-card__badge">${esc(s.badge)}</span>
        </div>
        <p class="season-card__temps">${esc(s.temps)}</p>
        <p class="season-card__desc">${esc(s.desc)}</p>
      </article>
    `
  ).join('');

  const groupsHtml = PACKING_CHECKLIST.map(
    (grp) => `
      <article class="pack-card">
        <h3 class="pack-card__title">${esc(grp.category)}</h3>
        <ul class="pack-list">
          ${grp.items
            .map(
              (item) => `
            <li>
              <label class="pack-item">
                <input type="checkbox" class="pack-checkbox" data-pack-id="${esc(item.id)}" ${checked[item.id] ? 'checked' : ''} />
                <span class="pack-item__text">${esc(item.text)}</span>
              </label>
            </li>
          `
            )
            .join('')}
        </ul>
      </article>
    `
  ).join('');

  root.innerHTML = `
    <div class="climate-panel">
      <div class="climate-panel__head">
        <div>
          <p class="kicker">Mangystau Climate · Day / Night °C</p>
          <h2 class="display-title">Best time <span>to explore</span></h2>
        </div>
        <div class="climate-legend" aria-hidden="true">
          <span><i class="legend-dot legend-dot--prime"></i>Peak (Apr–May, Sep–Oct)</span>
          <span><i class="legend-dot legend-dot--hot"></i>Summer</span>
          <span><i class="legend-dot legend-dot--cold"></i>Winter</span>
        </div>
      </div>

      <div class="climate-chart" role="img" aria-label="Average monthly daytime and nighttime temperatures in Mangystau from January to December">
        ${monthsHtml}
      </div>

      <div class="seasons-grid">${seasonsHtml}</div>
    </div>

    <div class="packing-panel">
      <div class="packing-panel__head">
        <div>
          <p class="kicker">Interactive Expedition Checklist</p>
          <h2 class="display-title">What to <span>pack</span></h2>
          <p class="section-lead">We supply the 4×4, tents, warm sleeping bags, mats, camp kitchen, and drinking water. Check off your personal gear below — your progress saves automatically.</p>
        </div>
        <div class="packing-progress">
          <span class="packing-progress__count"><strong id="pack-done-count">0</strong> / ${totalItems} packed</span>
          <div class="packing-progress__bar"><span id="pack-progress-fill" style="width:0%"></span></div>
          <button type="button" id="pack-reset-btn" class="pack-reset-btn">Reset checklist</button>
        </div>
      </div>

      <div class="packing-grid">${groupsHtml}</div>
    </div>
  `;

  const countEl = document.getElementById('pack-done-count');
  const fillEl = document.getElementById('pack-progress-fill');
  const boxes = Array.from(root.querySelectorAll('.pack-checkbox'));

  const syncProgress = () => {
    const done = boxes.filter((b) => b.checked).length;
    if (countEl) countEl.textContent = String(done);
    if (fillEl) fillEl.style.width = `${Math.round((done / totalItems) * 100)}%`;
  };

  boxes.forEach((box) => {
    box.addEventListener('change', () => {
      checked[box.dataset.packId] = box.checked;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
      } catch {}
      syncProgress();
    });
  });

  document.getElementById('pack-reset-btn')?.addEventListener('click', () => {
    checked = {};
    boxes.forEach((b) => {
      b.checked = false;
    });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    syncProgress();
  });

  syncProgress();
}

/* ==========================================================================
   3. LIVE AKTAU LOCAL TIME (UTC+5) + REAL-TIME MANGYSTAU WEATHER (Open-Meteo)
   ========================================================================== */
function weatherLabelFromCode(code) {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code === 45 || code === 48) return 'Desert Haze';
  if (code >= 51 && code <= 67) return 'Light Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 95) return 'Storm';
  return 'Steppe Breeze';
}

export function initAktauLiveBar() {
  const nodes = Array.from(document.querySelectorAll('[data-aktau-live]'));
  if (!nodes.length) return;

  const formatAktauTime = () => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Aqtau',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      const d = new Date(Date.now() + 5 * 3600 * 1000);
      return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
    }
  };

  let weatherStr = '';

  const paint = () => {
    const t = formatAktauTime();
    nodes.forEach((el) => {
      el.innerHTML = `
        <span class="live-dot" aria-hidden="true"></span>
        <span>Aktau, Mangystau</span>
        <strong>${t} UTC+5</strong>
        ${weatherStr ? `<span class="live-sep" aria-hidden="true">·</span><strong>${esc(weatherStr)}</strong>` : ''}
      `;
    });
  };

  paint();
  setInterval(paint, 30000);

  // Fetch free Open-Meteo real-time Aktau weather (zero API keys, 20-min sessionStorage cache)
  const CACHE_KEY = 'mangistau_weather_v1';
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.ts < 20 * 60 * 1000 && cached.text) {
      weatherStr = cached.text;
      paint();
      return;
    }
  } catch {}

  fetch(
    'https://api.open-meteo.com/v1/forecast?latitude=43.6532&longitude=51.1575&current=temperature_2m,wind_speed_10m,weather_code'
  )
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const cur = data?.current;
      if (!cur || typeof cur.temperature_2m !== 'number') return;
      const temp = Math.round(cur.temperature_2m);
      const cond = weatherLabelFromCode(cur.weather_code);
      weatherStr = `${temp > 0 ? '+' : ''}${temp}°C ${cond}`;
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), text: weatherStr }));
      } catch {}
      paint();
    })
    .catch(() => {
      // Offline / restricted environment — silently keep clean live Aktau clock
    });
}

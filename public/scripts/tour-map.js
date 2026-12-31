/* ==========================================================================
   Travel to Mangistau — Interactive Mangystau Expedition Route Map (Leaflet)
   - Self-hosted Leaflet 1.9.4 (zero API keys, portable for Vercel & ps.kz)
   - Real GPS coordinates for all 33 Mangystau landmarks across 1–8 Day tours
   - Switchable Satellite / Dark Radar / Terrain layers + built-in Mangystau
     Caspian coastline & Ustyurt Plateau vector backdrop fallback
   - Multi-route sync (1-Day 9 options; 2/3/5-Day route tabs), Day filters,
     Step-by-step route player, clickable itinerary pills & /tours overview map
   ========================================================================== */

const DAY_COLORS = [
  '#e4572e', // Day 1 — Canyon Orange
  '#e5a93c', // Day 2 — Steppe Gold
  '#38b2ac', // Day 3 — Caspian Teal
  '#d97757', // Day 4 — Terracotta
  '#7c9eff', // Day 5 — Twilight Blue
  '#84cc16', // Day 6 — Oasis Sage
  '#f472b6', // Day 7 — Clay Rose
  '#c084fc', // Day 8 — Desert Dusk
];

const LANDMARK_GEO = {
  aktau: {
    id: 'aktau',
    name: 'Aktau — Caspian Gateway',
    lat: 43.6532,
    lng: 51.1575,
    img: null,
    desc: 'Coastal expedition base on the Caspian Sea — start and finish point for all 4×4 routes.',
    isBase: true,
  },
  karagiye: {
    id: 'karagiye',
    name: 'Karagiye Depression',
    lat: 43.4,
    lng: 51.785,
    img: '/assets/images/landmark-karagiye.webp',
    desc: 'At 132 m below sea level, one of the deepest land depressions on Earth along the Aktau–Ustyurt corridor.',
  },
  zhanaozen: {
    id: 'zhanaozen',
    name: 'Zhanaozen',
    lat: 43.3412,
    lng: 52.8619,
    img: null,
    desc: 'Steppe oasis town en route back from Ustyurt — traditional Kazakh lunch stop and fuel waypoint.',
  },
  senek: {
    id: 'senek',
    name: 'Senek (Tuyesu) Sand Dunes',
    lat: 43.3765,
    lng: 53.3685,
    img: null,
    desc: 'Golden wind-sculpted barchan dunes stretching across the arid steppe near Senek village.',
  },
  shopan_ata: {
    id: 'shopan_ata',
    name: 'Shopan Ata Underground Mosque',
    lat: 43.5419,
    lng: 53.4083,
    img: null,
    desc: 'Ancient 10th–13th century rock-carved Sufi sanctuary surrounded by a vast historical necropolis.',
  },
  beket_ata: {
    id: 'beket_ata',
    name: 'Beket Ata (Oglandy)',
    lat: 43.5964,
    lng: 54.0769,
    img: '/assets/images/landmark-beket-ata.webp',
    desc: 'Mangystau’s most revered cliffside underground mosque carved deep into the white chalk escarpment.',
  },
  onere: {
    id: 'onere',
    name: 'Onere Desert Oasis',
    lat: 43.3625,
    lng: 54.016,
    img: '/assets/images/landmark-onere.webp?v=2',
    desc: 'Unexpected freshwater spring and reed oasis hidden deep in the arid Ustyurt wilderness.',
  },
  karynzharyk: {
    id: 'karynzharyk',
    name: 'Karynzharyk & Five Brothers',
    lat: 42.815,
    lng: 54.155,
    img: '/assets/images/landmark-karynzharyk.webp',
    desc: 'Remote southern Ustyurt salt pan with five solitary rock monoliths rising out of shimmering white flats.',
  },
  bolyoyik: {
    id: 'bolyoyik',
    name: 'Bolyoyik Underground Cave',
    lat: 42.852,
    lng: 53.578,
    img: '/assets/images/landmark-bolyoyik.webp?v=2',
    desc: 'Deep karst cavern hiding a cool subterranean turquoise lake beneath the Mangystau plateau.',
  },
  bozzhyra_ridge: {
    id: 'bozzhyra_ridge',
    name: 'Bozzhyra — Dragon’s Crest & Ridge',
    lat: 43.4188,
    lng: 54.0695,
    img: '/assets/images/landmark-bozzhyra.webp',
    desc: 'Razor-sharp chalk cliff overlook facing the iconic limestone amphitheater of the Ustyurt Plateau.',
  },
  bozzhyra_mars: {
    id: 'bozzhyra_mars',
    name: 'Bozzhyra — Mars Panorama',
    lat: 43.4112,
    lng: 54.059,
    img: '/assets/images/landmark-bozzhyra.webp',
    desc: 'Sweeping Martian-style overlook across eroded chalk mesas, ancient seabed floors, and sheer escarpments.',
  },
  bozzhyra_fangs_upper: {
    id: 'bozzhyra_fangs_upper',
    name: 'Bozzhyra — Upper Fangs Plateau',
    lat: 43.4342,
    lng: 54.0888,
    img: '/assets/images/landmark-bozzhyra.webp',
    desc: 'Vertigo-inducing upper rim looking straight across the twin 200-meter Bozzhyra Fangs spires.',
  },
  bozzhyra_fangs_lower: {
    id: 'bozzhyra_fangs_lower',
    name: 'Bozzhyra — Beneath the Fangs',
    lat: 43.407,
    lng: 54.084,
    img: '/assets/images/tour-8-day.webp?v=2',
    desc: '4×4 descent onto the white limestone valley floor directly underneath the towering Fangs cliffs.',
  },
  bokty: {
    id: 'bokty',
    name: 'Mount Bokty',
    lat: 43.5758,
    lng: 53.835,
    img: null,
    desc: 'Iconic layered mesa mountain depicted on Kazakhstan’s 1,000-tenge banknote.',
  },
  kyzylkup: {
    id: 'kyzylkup',
    name: 'Kyzylkup — Tiramisu Hills',
    lat: 43.6462,
    lng: 53.758,
    img: '/assets/images/landmark-kyzylkup.webp',
    desc: 'Striped crimson, ochre, and chalk-white sedimentary ridges famous as the Tiramisu mountains.',
  },
  baysary: {
    id: 'baysary',
    name: 'Baysary Mountain',
    lat: 43.778,
    lng: 53.685,
    img: null,
    desc: 'Serene chalk plateau and dramatic desert walls far off standard tourist tracks.',
  },
  tuzbair_salt: {
    id: 'tuzbair_salt',
    name: 'Tuzbair Salt Marsh',
    lat: 44.041,
    lng: 53.195,
    img: '/assets/images/landmark-tuzbair.webp',
    desc: 'Mirror-flat white salt pan framed by sculpted chalk cliffs and dramatic wind-carved spires.',
  },
  tuzbair_upper: {
    id: 'tuzbair_upper',
    name: 'Tuzbair Upper Viewpoint',
    lat: 44.0645,
    lng: 53.2265,
    img: '/assets/images/landmark-tuzbair.webp',
    desc: 'High plateau rim offering a vast sky-high panorama over the Sor Tuzbair salt flats.',
  },
  arka: {
    id: 'arka',
    name: 'Arka — Tuzbair Limestone Arch',
    lat: 44.049,
    lng: 53.178,
    img: '/assets/images/landmark-tuzbair.webp',
    desc: 'Natural white chalk arch standing right at the edge of the Tuzbair salt flat.',
  },
  ybykty: {
    id: 'ybykty',
    name: 'Ybykty Sai — Lace Canyon',
    lat: 43.9175,
    lng: 52.345,
    img: '/assets/images/landmark-ybykty.webp?v=2',
    desc: 'Narrow wind-sculpted limestone gorge whose honeycomb walls glow amber in afternoon sunlight.',
  },
  karaman_ata: {
    id: 'karaman_ata',
    name: 'Karaman Ata Underground Mosque',
    lat: 43.9885,
    lng: 51.8835,
    img: '/assets/images/landmark-karaman-ata.webp',
    desc: 'Largest underground mosque in Mangystau with an ancient 13th-century stone necropolis.',
  },
  kogez: {
    id: 'kogez',
    name: 'Kogez Ethno-Village & Yurt Camp',
    lat: 44.236,
    lng: 51.976,
    img: null,
    desc: 'Traditional Kazakh yurt camp nestled beneath the Karatau hills near Mount Sherkala.',
  },
  ayrakty: {
    id: 'ayrakty',
    name: 'Airakty — Valley of Castles',
    lat: 44.274,
    lng: 52.1045,
    img: '/assets/images/landmark-airakty.webp',
    desc: 'Dramatic valley of sandstone towers and spires resembling medieval fortresses rising from the steppe.',
  },
  sherkala: {
    id: 'sherkala',
    name: 'Mount Sherkala',
    lat: 44.2578,
    lng: 52.0022,
    img: '/assets/images/landmark-sherkala.webp',
    desc: 'Solitary fortress-like limestone mountain — shaped like a nomadic yurt or a sleeping lion.',
  },
  kok_kala: {
    id: 'kok_kala',
    name: 'Kok-Kala — Jurassic Clays',
    lat: 44.2525,
    lng: 51.908,
    img: '/assets/images/landmark-kok-kala.webp?v=2',
    desc: 'Colorful Jurassic clay canyons and white chalk labyrinths preserving ancient seabed strata.',
  },
  torysh: {
    id: 'torysh',
    name: 'Torysh — Valley of Balls',
    lat: 44.3075,
    lng: 51.592,
    img: '/assets/images/landmark-torysh.webp?v=2',
    desc: 'Thousands of giant spherical stone concretions scattered mysteriously across the open steppe.',
  },
  shakpak_ata: {
    id: 'shakpak_ata',
    name: 'Shakpak Ata Underground Mosque',
    lat: 44.477,
    lng: 51.1235,
    img: '/assets/images/landmark-shakpak-ata.webp',
    desc: '9th–10th century rock-hewn sanctuary with carved interior columns and ancient inscriptions.',
  },
  kapamsay: {
    id: 'kapamsay',
    name: 'Kapamsay Chalk Canyon',
    lat: 44.4875,
    lng: 51.0785,
    img: null,
    desc: 'Bright white chalk gorge opening into shaded limestone amphitheaters and ancient flint deposits.',
  },
  sultan_epe: {
    id: 'sultan_epe',
    name: 'Sultan Epe Underground Mosque',
    lat: 44.4555,
    lng: 50.9585,
    img: null,
    desc: 'Sacred sanctuary and cool freshwater well dedicated to the patron saint of Caspian sailors.',
  },
  kenty_baba: {
    id: 'kenty_baba',
    name: 'Kenti Baba Ancient Necropolis',
    lat: 44.432,
    lng: 50.951,
    img: '/assets/images/landmark-kenti-baba.webp',
    desc: 'Medieval limestone mausoleums and carved headstones overlooking a silent steppe canyon.',
  },
  zhigylgan: {
    id: 'zhigylgan',
    name: 'Zhygylgan — The Fallen Land',
    lat: 44.588,
    lng: 50.822,
    img: '/assets/images/landmark-zhygylgan.webp',
    desc: 'Massive prehistoric coastal landslide crater studded with fossilized prehistoric animal tracks.',
  },
  tamshaly: {
    id: 'tamshaly',
    name: 'Tamshaly Canyon Oasis',
    lat: 44.513,
    lng: 50.713,
    img: '/assets/images/landmark-tamshaly.webp',
    desc: 'Weeping limestone overhang dripping crystal spring water into a green canyon pool near the sea.',
  },
  saura: {
    id: 'saura',
    name: 'Saura — Turtle Lake & Wild Beach',
    lat: 44.212,
    lng: 50.8185,
    img: '/assets/images/landmark-saura.webp',
    desc: 'Hidden horseshoe canyon lake inhabited by freshwater Caspian turtles just steps from a wild beach.',
  },
};

/* Simplified geographic outline of Mangystau Peninsula & Caspian Sea coast
   so the map always looks crisp even before/without external map tiles */
const MANGYSTAU_COAST_COORDS = [
  [45.3, 51.4],
  [44.95, 50.35],
  [44.62, 50.32],
  [44.58, 50.78],
  [44.48, 50.65],
  [44.18, 50.8],
  [43.82, 51.05],
  [43.65, 51.14],
  [43.35, 51.32],
  [43.1, 51.68],
  [42.82, 52.32],
  [42.5, 52.55],
  [42.15, 52.48],
  [42.15, 56.2],
  [45.3, 56.2],
];

const CATALOG_OVERVIEW_TOURS = [
  {
    days: 1,
    label: '1-Day Express',
    href: '/tours/1-day',
    tagline: '9 express day-loops from Aktau — Bozzhyra, Tuzbair, Sherkala or coastal canyons.',
    stops: ['aktau', 'torysh', 'kok_kala', 'sherkala', 'ayrakty', 'karagiye', 'aktau'],
  },
  {
    days: 2,
    label: '2-Day Weekend',
    href: '/tours/2-day',
    tagline: '3 weekend loops — Bozzhyra & Kyzylkup, Tuzbair & Sherkala, or Valley of Castles.',
    stops: ['aktau', 'bozzhyra_mars', 'bozzhyra_ridge', 'bozzhyra_fangs_upper', 'baysary', 'bokty', 'kyzylkup', 'aktau'],
  },
  {
    days: 3,
    label: '3-Day Desert',
    href: '/tours/3-day',
    tagline: 'Most popular loop: Torysh, Sherkala, Airakty, Kyzylkup, Bokty & Bozzhyra Fangs.',
    stops: ['aktau', 'torysh', 'kok_kala', 'sherkala', 'ayrakty', 'karaman_ata', 'ybykty', 'kyzylkup', 'bokty', 'bozzhyra_mars', 'bozzhyra_ridge', 'bozzhyra_fangs_upper', 'aktau'],
  },
  {
    days: 4,
    label: '4-Day Intensive',
    href: '/tours/4-day',
    tagline: 'Full classic circuit adding Tuzbair Salt Flats & Baysary to Bozzhyra and Sherkala.',
    stops: ['aktau', 'torysh', 'kok_kala', 'sherkala', 'ayrakty', 'tuzbair_upper', 'tuzbair_salt', 'bozzhyra_mars', 'bozzhyra_ridge', 'bozzhyra_fangs_upper', 'bozzhyra_fangs_lower', 'baysary', 'bokty', 'kyzylkup', 'aktau'],
  },
  {
    days: 5,
    label: '5-Day Wild Side',
    href: '/tours/5-day',
    tagline: 'Two epic 5-day routes covering coastal Zhygylgan/Kapamsay or Beket Ata & Kogez yurts.',
    stops: ['aktau', 'zhigylgan', 'kenty_baba', 'sultan_epe', 'kapamsay', 'shakpak_ata', 'torysh', 'kok_kala', 'sherkala', 'ayrakty', 'tuzbair_salt', 'shopan_ata', 'kyzylkup', 'bokty', 'bozzhyra_ridge', 'senek', 'karagiye', 'aktau'],
  },
  {
    days: 6,
    label: '6-Day Adventure',
    href: '/tours/6-day',
    tagline: 'From Caspian cliffs & underground mosques to Tuzbair, Bozzhyra, Senek dunes & Karagiye.',
    stops: ['aktau', 'zhigylgan', 'kenty_baba', 'sultan_epe', 'kapamsay', 'shakpak_ata', 'torysh', 'kok_kala', 'sherkala', 'ayrakty', 'tuzbair_upper', 'tuzbair_salt', 'shopan_ata', 'kyzylkup', 'bokty', 'bozzhyra_mars', 'bozzhyra_ridge', 'bozzhyra_fangs_upper', 'bozzhyra_fangs_lower', 'senek', 'karagiye', 'aktau'],
  },
  {
    days: 7,
    label: '7-Day Discovery',
    href: '/tours/7-day',
    tagline: 'Deep southern Ustyurt: Bolyoyik cave, Karynzharyk salt pan, Bozzhyra, Tuzbair & Saura.',
    stops: ['aktau', 'bolyoyik', 'karynzharyk', 'onere', 'bozzhyra_ridge', 'bozzhyra_mars', 'bozzhyra_fangs_upper', 'bozzhyra_fangs_lower', 'baysary', 'bokty', 'kyzylkup', 'shopan_ata', 'tuzbair_salt', 'tuzbair_upper', 'ayrakty', 'sherkala', 'kok_kala', 'torysh', 'shakpak_ata', 'kapamsay', 'kenty_baba', 'sultan_epe', 'saura', 'aktau'],
  },
  {
    days: 8,
    label: '8-Day Hidden Gem',
    href: '/tours/8-day',
    tagline: 'The complete Mangystau grand expedition — every canyon, salt marsh, mosque & plateau rim.',
    stops: ['aktau', 'karagiye', 'karynzharyk', 'onere', 'beket_ata', 'bozzhyra_ridge', 'bozzhyra_mars', 'bozzhyra_fangs_upper', 'bozzhyra_fangs_lower', 'baysary', 'bokty', 'kyzylkup', 'shopan_ata', 'tuzbair_salt', 'tuzbair_upper', 'ybykty', 'karaman_ata', 'ayrakty', 'sherkala', 'kok_kala', 'torysh', 'shakpak_ata', 'kapamsay', 'kenty_baba', 'sultan_epe', 'zhigylgan', 'aktau'],
  },
];

function resolveLandmarkId(rawText) {
  const s = (rawText || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/^[•\s]+/, '')
    .trim();
  if (!s || /^[–—-]/.test(s)) return null;

  if (s.includes('aktau')) return 'aktau';
  if (s.includes('karagiye')) return 'karagiye';
  if (s.includes('zhanaozen')) return 'zhanaozen';
  if (s.includes('senek')) return 'senek';
  if (s.includes('shopan')) return 'shopan_ata';
  if (s.includes('beket')) return 'beket_ata';
  if (s.includes('onere')) return 'onere';
  if (s.includes('karynjaryk') || s.includes('karynzharyk')) return 'karynzharyk';
  if (s.includes('bolyoyik') || s.includes('baloyuk')) return 'bolyoyik';
  if (s.includes('bozzhyra')) {
    if (s.includes('upper') || s.includes('fangs viewpoint') || s.includes('fangs formation')) return 'bozzhyra_fangs_upper';
    if (s.includes('under') || s.includes('beneath')) return 'bozzhyra_fangs_lower';
    if (s.includes('ridge') || s.includes('dragon') || s.includes('crest')) return 'bozzhyra_ridge';
    return 'bozzhyra_mars';
  }
  if (s.includes('bokty')) return 'bokty';
  if (s.includes('kyzylkup') || s.includes('tiramisu')) return 'kyzylkup';
  if (s.includes('baysary')) return 'baysary';
  if (s.includes('tuzbair')) {
    if (s.includes('upper')) return 'tuzbair_upper';
    return 'tuzbair_salt';
  }
  if (s.startsWith('arka')) return 'arka';
  if (s.includes('ybyk')) return 'ybykty';
  if (s.includes('karaman')) return 'karaman_ata';
  if (s.includes('kogez')) return 'kogez';
  if (s.includes('ayrakty') || s.includes('airakty')) return 'ayrakty';
  if (s.includes('sherkala')) return 'sherkala';
  if (s.includes('kok kala') || s.includes('kok-kala')) return 'kok_kala';
  if (s.includes('torysh')) return 'torysh';
  if (s.includes('shakpak')) return 'shakpak_ata';
  if (s.includes('kapamsa')) return 'kapamsay';
  if (s.includes('sultan epe')) return 'sultan_epe';
  if (s.includes('kenty') || s.includes('kenti')) return 'kenty_baba';
  if (s.includes('zhigylgan') || s.includes('zhygylgan')) return 'zhigylgan';
  if (s.includes('tamshaly')) return 'tamshaly';
  if (s.includes('saura')) return 'saura';
  return null;
}

function haversineKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function estimateExpeditionKm(stops) {
  let km = 0;
  for (let i = 1; i < stops.length; i++) {
    km += haversineKm(stops[i - 1], stops[i]);
  }
  // 1.32x overland steppe/off-road track detour factor, rounded to nearest 10 km
  return Math.max(80, Math.round((km * 1.32) / 10) * 10);
}

function formatCoords(lat, lng) {
  return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Extract structured route data directly from the tour page DOM (.itinerary-panel / .day-card).
 */
function parseRoutesFromPage(isOneDayPage) {
  const itinerary = document.getElementById('itinerary');
  if (!itinerary) return [];

  if (isOneDayPage) {
    // 1-day.html lists 9 separate 1-day routes as 9 .day-card items inside .itinerary-list
    const cards = Array.from(itinerary.querySelectorAll('.day-card'));
    return cards.map((card, rIdx) => {
      const badge = card.querySelector('.day-card__badge')?.textContent?.trim() || `Route ${rIdx + 1}`;
      const title = card.querySelector('.day-card__title')?.textContent?.trim() || badge;
      const pills = Array.from(card.querySelectorAll('.loc-pill'));
      const stops = [];
      let lastId = null;

      // Always depart from Aktau
      stops.push({ ...LANDMARK_GEO.aktau, day: 1, dayLabel: badge, pillEls: [], customLabel: 'Aktau (Start)' });

      pills.forEach((pill) => {
        const id = resolveLandmarkId(pill.textContent);
        if (id && LANDMARK_GEO[id]) {
          lastId = id;
          if (id !== 'aktau') {
            stops.push({ ...LANDMARK_GEO[id], day: 1, dayLabel: badge, pillEls: [pill] });
          }
          pill.dataset.mapRouteIdx = String(rIdx);
          pill.dataset.mapStopId = id;
        } else if (lastId && pill.textContent.trim().startsWith('–')) {
          pill.dataset.mapRouteIdx = String(rIdx);
          pill.dataset.mapStopId = lastId;
        }
      });

      // Return to Aktau
      stops.push({ ...LANDMARK_GEO.aktau, day: 1, dayLabel: badge, pillEls: [], customLabel: 'Aktau (Return)' });
      return { id: String(rIdx), label: badge, subtitle: title, daysCount: 1, stops };
    });
  }

  // Multi-day tour pages (2..8 days)
  const panels = Array.from(itinerary.querySelectorAll('[data-itinerary-panel]'));
  const routeContainers = panels.length ? panels : [itinerary];
  const tabBtns = Array.from(itinerary.querySelectorAll('[data-itinerary-tab]'));

  return routeContainers.map((panel, rIdx) => {
    const label = tabBtns[rIdx]?.textContent?.trim() || `Route ${rIdx + 1}`;
    const cards = Array.from(panel.querySelectorAll('.day-card'));
    const stops = [];

    // Start from Aktau on Day 1
    stops.push({ ...LANDMARK_GEO.aktau, day: 1, dayLabel: 'Day 01', pillEls: [], customLabel: 'Aktau (Start)' });

    cards.forEach((card, dIdx) => {
      const dayNum = dIdx + 1;
      const dayLabel = card.querySelector('.day-card__badge')?.textContent?.trim() || `Day 0${dayNum}`;
      const pills = Array.from(card.querySelectorAll('.loc-pill'));
      let lastStop = null;

      pills.forEach((pill) => {
        const id = resolveLandmarkId(pill.textContent);
        if (id && LANDMARK_GEO[id]) {
          // Skip duplicate consecutive Aktau at the very end; we append return cleanly below
          const isReturnAktau = id === 'aktau' && dayNum === cards.length;
          if (!isReturnAktau) {
            lastStop = { ...LANDMARK_GEO[id], day: dayNum, dayLabel, pillEls: [pill] };
            stops.push(lastStop);
          } else {
            lastStop = { ...LANDMARK_GEO.aktau, day: dayNum, dayLabel, pillEls: [pill], customLabel: 'Aktau (Return)' };
          }
          pill.dataset.mapRouteIdx = String(rIdx);
          pill.dataset.mapStopId = id;
          pill.dataset.mapDay = String(dayNum);
        } else if (lastStop && pill.textContent.trim().match(/^[–—-]/)) {
          pill.dataset.mapRouteIdx = String(rIdx);
          pill.dataset.mapStopId = lastStop.id;
          pill.dataset.mapDay = String(dayNum);
        }
      });
    });

    // Always finish the loop back in Aktau
    const lastDay = Math.max(1, cards.length);
    stops.push({
      ...LANDMARK_GEO.aktau,
      day: lastDay,
      dayLabel: `Day 0${lastDay}`,
      pillEls: [],
      customLabel: 'Aktau (Return)',
    });

    return { id: String(rIdx), label, subtitle: `${cards.length}-Day Expedition Loop`, daysCount: cards.length, stops };
  });
}

function createPinIcon(L, label, color, isBase = false, isActive = false) {
  const cls = [
    'expedition-pin',
    isBase ? 'expedition-pin--base' : '',
    isActive ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return L.divIcon({
    className: 'expedition-pin-wrap',
    html: `<span class="${cls}" style="--pin-color:${color}">${escapeHtml(label)}</span>`,
    iconSize: isBase ? [38, 38] : [32, 32],
    iconAnchor: isBase ? [19, 19] : [16, 16],
    popupAnchor: [0, -18],
  });
}

function buildPopupHtml(stop, stepNum, totalStops) {
  const gmaps = `https://www.google.com/maps?q=${stop.lat.toFixed(5)},${stop.lng.toFixed(5)}`;
  const badge = stop.isBase
    ? stop.customLabel || 'Aktau · Start & Finish'
    : `${stop.dayLabel} · Stop ${stepNum} of ${totalStops}`;
  const hasImg = Boolean(stop.img);
  const headerHtml = hasImg
    ? `
      <div class="map-popup__media">
        <img src="${escapeHtml(stop.img)}" alt="${escapeHtml(stop.name)}" loading="lazy" width="320" height="180" />
        <span class="map-popup__badge">${escapeHtml(badge)}</span>
      </div>`
    : `
      <div class="map-popup__head-plain">
        <span class="map-popup__badge-inline">${escapeHtml(badge)}</span>
      </div>`;
  return `
    <div class="map-popup${hasImg ? '' : ' map-popup--no-media'}">
      ${headerHtml}
      <div class="map-popup__body">
        <h4 class="map-popup__title">${escapeHtml(stop.name)}</h4>
        <p class="map-popup__desc">${escapeHtml(stop.desc)}</p>
        <div class="map-popup__meta">
          <span class="map-popup__coords">${formatCoords(stop.lat, stop.lng)}</span>
          <a class="map-popup__ext" href="${gmaps}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
        </div>
      </div>
    </div>
  `;
}

export function initTourRouteMap() {
  const host = document.getElementById('tour-route-map');
  if (!host || host.dataset.mapInit === '1') return;
  const L = window.L;
  if (!L) return;
  host.dataset.mapInit = '1';

  const mode = host.dataset.mapMode || 'detail'; // 'detail' | 'one-day' | 'catalog'
  const isCatalog = mode === 'catalog';
  const isOneDay = mode === 'one-day';

  const routes = isCatalog
    ? CATALOG_OVERVIEW_TOURS.map((t, idx) => ({
        id: String(idx),
        label: t.label,
        subtitle: t.tagline,
        href: t.href,
        daysCount: t.days,
        stops: t.stops.map((id, sIdx) => ({
          ...LANDMARK_GEO[id],
          day: Math.min(t.days, Math.max(1, Math.ceil(((sIdx) / Math.max(1, t.stops.length - 1)) * t.days))),
          dayLabel: t.label,
          customLabel: sIdx === 0 ? 'Aktau (Start)' : sIdx === t.stops.length - 1 ? 'Aktau (Return)' : undefined,
        })),
      }))
    : parseRoutesFromPage(isOneDay);

  if (!routes.length) return;

  // Build interactive floating-HUD shell directly inside #tour-route-map
  host.innerHTML = `
    <div class="route-map-shell" id="route-map-shell">
      <div class="route-map-stage">
        <div id="mangystau-leaflet-canvas" class="route-map-canvas" role="region" aria-label="Interactive Mangystau expedition route map"></div>

        <div class="route-map-hud-top" id="map-hud-top">
          <div class="route-map-selectors" id="map-route-selectors" aria-label="Route and day filters"></div>
          <div class="route-map-top-right">
            <div class="route-map-layers" role="group" aria-label="Map style">
              <button type="button" class="map-layer-btn" data-map-layer="satellite" aria-pressed="true">Satellite</button>
              <button type="button" class="map-layer-btn" data-map-layer="topo" aria-pressed="false">Terrain</button>
              <button type="button" class="map-layer-btn" data-map-layer="roads" aria-pressed="false">Roads</button>
            </div>
            <button type="button" class="map-expand-btn" id="map-fullscreen-btn" aria-pressed="false" aria-label="Expand map to fullscreen">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
              <span id="map-fullscreen-label">Fullscreen</span>
            </button>
          </div>
        </div>

        <div class="route-map-hud-bottom" id="map-hud-bottom">
          <div class="route-map-dock">
            <div class="route-map-focus" id="map-focus-info" aria-live="polite">
              <div class="route-map-focus__meta">
                <span class="route-map-focus__tag" id="map-focus-tag">Mangystau Route</span>
                <span class="route-map-telemetry-inline">· <strong id="map-stat-stops">0</strong> stops · ~<strong id="map-stat-km">0</strong> km</span>
              </div>
              <strong class="route-map-focus__title" id="map-focus-title">Tap any pin or step through stops</strong>
            </div>
            <div class="route-map-stepper">
              <button type="button" class="map-step-btn" id="map-prev-stop" aria-label="Previous stop">← Prev</button>
              <button type="button" class="map-step-btn map-step-btn--primary" id="map-next-stop" aria-label="Next stop">Next →</button>
              <button type="button" class="map-step-btn" id="map-fit-btn" aria-label="Fit entire route">Loop</button>
              ${isCatalog ? '<a id="map-catalog-cta" class="btn btn--primary map-catalog-cta" href="/tours/3-day">View Tour →</a>' : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const shellEl = document.getElementById('route-map-shell');
  const canvasEl = document.getElementById('mangystau-leaflet-canvas');
  const hudTopEl = document.getElementById('map-hud-top');
  const hudBottomEl = document.getElementById('map-hud-bottom');
  const selectorsEl = document.getElementById('map-route-selectors');
  const statStopsEl = document.getElementById('map-stat-stops');
  const statKmEl = document.getElementById('map-stat-km');
  const focusTagEl = document.getElementById('map-focus-tag');
  const focusTitleEl = document.getElementById('map-focus-title');
  const catalogCtaEl = document.getElementById('map-catalog-cta');
  const fullscreenBtn = document.getElementById('map-fullscreen-btn');
  const fullscreenLabel = document.getElementById('map-fullscreen-label');

  // Keep map gestures separate from floating HUD interactions
  [hudTopEl, hudBottomEl].forEach((el) => {
    if (!el) return;
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  });

  const map = L.map(canvasEl, {
    center: [43.85, 52.5],
    zoom: 7,
    minZoom: 6,
    maxZoom: 15,
    zoomControl: false,
    scrollWheelZoom: false,
    attributionControl: true,
  });

  L.control.zoom({ position: 'topright' }).addTo(map);

  // Enable scroll zoom only when user clicks/focuses map (prevents page scroll hijacking)
  map.on('click', () => map.scrollWheelZoom.enable());
  map.on('mouseout', () => map.scrollWheelZoom.disable());

  // Switchable live tile layers (100% free, zero API keys, zero watermarks)
  const tileLayers = {
    satellite: L.layerGroup([
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Imagery © Esri',
          maxZoom: 15,
        }
      ),
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 15,
          opacity: 0.9,
        }
      ),
    ]),
    topo: L.layerGroup([
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Terrain © Esri',
          maxZoom: 15,
        }
      ),
    ]),
    roads: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 15,
    }),
  };

  let activeTileKey = 'satellite';
  tileLayers.satellite.addTo(map);

  host.querySelectorAll('[data-map-layer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-map-layer');
      if (!key || key === activeTileKey || !tileLayers[key]) return;
      map.removeLayer(tileLayers[activeTileKey]);
      tileLayers[key].addTo(map);
      activeTileKey = key;
      host.querySelectorAll('[data-map-layer]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === btn))
      );
    });
  });

  const routeLayer = L.layerGroup().addTo(map);

  // Default to 3-Day most popular on /tours catalog, otherwise Route 0
  let currentRouteIdx = isCatalog ? 2 : 0;
  let currentDayFilter = 0; // 0 = All Days
  let currentMarkers = [];
  let activeStepIdx = -1;

  function renderSelectors() {
    const route = routes[currentRouteIdx];
    const parts = [];

    if (isCatalog || isOneDay) {
      routes.forEach((r, idx) => {
        const pressed = idx === currentRouteIdx ? 'true' : 'false';
        const pillText = isCatalog ? `${r.daysCount}-Day` : r.label;
        parts.push(
          `<button type="button" class="map-pill" data-map-route="${idx}" aria-pressed="${pressed}" title="${escapeHtml(r.label)}">${escapeHtml(pillText)}</button>`
        );
      });
    } else {
      // Multi-day detail page: show Day filter pills
      parts.push(
        `<button type="button" class="map-pill" data-map-day="0" aria-pressed="${currentDayFilter === 0}">All (${route.daysCount}d)</button>`
      );
      for (let d = 1; d <= route.daysCount; d++) {
        const col = DAY_COLORS[(d - 1) % DAY_COLORS.length];
        parts.push(
          `<button type="button" class="map-pill" data-map-day="${d}" aria-pressed="${currentDayFilter === d}"><span class="map-pill__dot" style="background:${col}"></span>D${d}</button>`
        );
      }
    }

    selectorsEl.innerHTML = parts.join('');

    selectorsEl.querySelectorAll('[data-map-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-map-route'));
        if (!Number.isNaN(idx)) {
          currentRouteIdx = idx;
          currentDayFilter = 0;
          activeStepIdx = -1;
          renderSelectors();
          renderRoute(true);
        }
      });
    });

    selectorsEl.querySelectorAll('[data-map-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.getAttribute('data-map-day'));
        currentDayFilter = Number.isNaN(d) ? 0 : d;
        activeStepIdx = -1;
        renderSelectors();
        renderRoute(true);
      });
    });
  }

  function focusStop(markerIdx) {
    if (!currentMarkers.length) return;
    const idx = ((markerIdx % currentMarkers.length) + currentMarkers.length) % currentMarkers.length;
    activeStepIdx = idx;
    const item = currentMarkers[idx];

    currentMarkers.forEach((m, i) => {
      m.marker.setIcon(createPinIcon(L, m.pinLabel, m.color, m.stop.isBase, i === idx));
      m.marker.setZIndexOffset(i === idx ? 1000 : m.stop.isBase ? 500 : 100 + i);
      m.marker.closeTooltip();
    });

    const isSm = window.innerWidth < 768;
    const targetZoom = Math.max(map.getZoom(), 9);
    const yShift = isSm ? 148 : 96;
    const projected = map.project([item.stop.lat, item.stop.lng], targetZoom);
    const shifted = map.unproject([projected.x, projected.y - yShift], targetZoom);
    map.setView(shifted, targetZoom, { animate: true, duration: 0.42 });
    item.marker.openPopup();

    if (focusTagEl) {
      focusTagEl.textContent = item.stop.isBase
        ? item.stop.customLabel || 'Aktau · Base'
        : `${item.stop.dayLabel} · Stop ${item.stepNum}/${currentMarkers.length - 1}`;
    }
    if (focusTitleEl) {
      focusTitleEl.textContent = `${item.stop.name} · ${formatCoords(item.stop.lat, item.stop.lng)}`;
    }
  }

  const getPopupOpts = () => {
    const isSm = window.innerWidth < 768;
    return {
      maxWidth: isSm ? 232 : 268,
      className: 'expedition-leaflet-popup',
      autoPan: true,
      autoPanPaddingTopLeft: isSm ? [12, 110] : [20, 76],
      autoPanPaddingBottomRight: isSm ? [44, 108] : [62, 108],
    };
  };

  function renderRoute(shouldFit = true) {
    routeLayer.clearLayers();
    currentMarkers = [];

    const route = routes[currentRouteIdx];
    if (!route) return;

    const allStops = route.stops;
    const visibleStops =
      currentDayFilter === 0
        ? allStops
        : allStops.filter((s) => s.day === currentDayFilter);

    // Draw day-by-day expedition route segments with dark casing + colored dashed line
    for (let i = 1; i < allStops.length; i++) {
      const prev = allStops[i - 1];
      const curr = allStops[i];
      const segDay = curr.day || 1;
      const dimmed = currentDayFilter !== 0 && segDay !== currentDayFilter;
      const color = DAY_COLORS[(segDay - 1) % DAY_COLORS.length];

      // Dark outer casing for crisp contrast on satellite imagery
      L.polyline(
        [
          [prev.lat, prev.lng],
          [curr.lat, curr.lng],
        ],
        {
          color: '#0a0b09',
          weight: dimmed ? 3.5 : 7.5,
          opacity: dimmed ? 0.28 : 0.78,
          interactive: false,
        }
      ).addTo(routeLayer);

      // Expedition track dash line
      L.polyline(
        [
          [prev.lat, prev.lng],
          [curr.lat, curr.lng],
        ],
        {
          color,
          weight: dimmed ? 2 : 4.2,
          opacity: dimmed ? 0.28 : 0.98,
          dashArray: dimmed ? '4 8' : '10 6',
          interactive: false,
        }
      ).addTo(routeLayer);
    }

    // Place numbered markers (dedupe overlapping Aktau start/return into one base pin + distinct sightseeing stops)
    const sightseeingStops = visibleStops.filter((s) => !s.isBase);
    const totalSightseeing = sightseeingStops.length;

    // 1. Always show Aktau Start/Finish base pin
    const aktauStop = {
      ...LANDMARK_GEO.aktau,
      day: 1,
      dayLabel: 'Start & Finish',
      customLabel: 'Aktau · Start & Finish',
    };
    const popupOpts = getPopupOpts();
    const aktauMarker = L.marker([aktauStop.lat, aktauStop.lng], {
      icon: createPinIcon(L, '★', '#f3efe6', true, false),
      zIndexOffset: 500,
    }).addTo(routeLayer);
    aktauMarker.bindPopup(buildPopupHtml(aktauStop, 0, totalSightseeing), popupOpts);
    aktauMarker.bindTooltip('Aktau · Start & Finish', { direction: 'top', offset: [0, -14] });
    currentMarkers.push({ marker: aktauMarker, stop: aktauStop, pinLabel: '★', color: '#f3efe6', stepNum: 0 });
    aktauMarker.on('click', () => focusStop(0));

    // 2. Sightseeing stops with gentle micro-offset if multiple stops share nearly identical coords (e.g. Bozzhyra viewpoints)
    const coordSeen = new Map();
    sightseeingStops.forEach((stop, i) => {
      const stepNum = i + 1;
      const key = `${stop.lat.toFixed(3)},${stop.lng.toFixed(3)}`;
      const seenCount = coordSeen.get(key) || 0;
      coordSeen.set(key, seenCount + 1);
      const jitterLat = stop.lat + (seenCount ? (seenCount % 2 ? 0.012 : -0.012) * Math.ceil(seenCount / 2) : 0);
      const jitterLng = stop.lng + (seenCount ? 0.014 * seenCount : 0);

      const color = DAY_COLORS[((stop.day || 1) - 1) % DAY_COLORS.length];
      const m = L.marker([jitterLat, jitterLng], {
        icon: createPinIcon(L, String(stepNum), color, false, false),
        zIndexOffset: 100 + stepNum,
      }).addTo(routeLayer);

      const markerIdx = currentMarkers.length;
      m.bindPopup(buildPopupHtml(stop, stepNum, totalSightseeing), popupOpts);
      m.bindTooltip(`${stepNum}. ${stop.name}`, { direction: 'top', offset: [0, -12] });
      m.on('click', () => focusStop(markerIdx));

      currentMarkers.push({
        marker: m,
        stop: { ...stop, lat: jitterLat, lng: jitterLng },
        pinLabel: String(stepNum),
        color,
        stepNum,
      });
    });

    // Update telemetry stats
    const km = estimateExpeditionKm(allStops);
    if (statStopsEl) statStopsEl.textContent = String(totalSightseeing);
    if (statKmEl) statKmEl.textContent = String(km);
    if (focusTagEl) {
      focusTagEl.textContent = isCatalog
        ? `${route.label}`
        : currentDayFilter === 0
          ? `${route.label} · Full Route`
          : `${route.label} · Day ${currentDayFilter}`;
    }
    if (focusTitleEl) {
      focusTitleEl.textContent = isCatalog
        ? route.subtitle
        : 'Tap any pin or click “Next →” to explore stops';
    }
    if (catalogCtaEl && route.href) {
      catalogCtaEl.href = route.href;
      catalogCtaEl.textContent = `View ${route.label} →`;
    }

    if (shouldFit) {
      const pts = (currentDayFilter === 0 ? allStops : visibleStops).map((s) => [s.lat, s.lng]);
      if (pts.length >= 2) {
        const isSm = window.innerWidth < 768;
        map.fitBounds(L.latLngBounds(pts), {
          paddingTopLeft: isSm ? [28, 92] : [44, 78],
          paddingBottomRight: isSm ? [28, 114] : [56, 102],
          maxZoom: 11,
        });
      } else if (pts.length === 1) {
        map.setView(pts[0], 10);
      }
    }
  }

  // Fullscreen toggle
  const setFullscreen = (open) => {
    if (!shellEl || !fullscreenBtn) return;
    shellEl.classList.toggle('is-fullscreen', open);
    document.body.classList.toggle('map-fullscreen-open', open);
    fullscreenBtn.setAttribute('aria-pressed', String(open));
    fullscreenBtn.setAttribute('aria-label', open ? 'Exit fullscreen map' : 'Expand map to fullscreen');
    if (fullscreenLabel) fullscreenLabel.textContent = open ? 'Exit' : 'Fullscreen';
    if (open) {
      map.scrollWheelZoom.enable();
    } else {
      map.scrollWheelZoom.disable();
    }
    setTimeout(() => {
      map.invalidateSize();
      if (activeStepIdx < 0) renderRoute(true);
    }, 80);
  };

  fullscreenBtn?.addEventListener('click', () => {
    setFullscreen(!shellEl?.classList.contains('is-fullscreen'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && shellEl?.classList.contains('is-fullscreen')) {
      setFullscreen(false);
    }
  });

  // Stepper buttons (Prev / Next / Loop) — keep viewport steady, zero page jumping
  document.getElementById('map-prev-stop')?.addEventListener('click', () => {
    focusStop(activeStepIdx <= 0 ? currentMarkers.length - 1 : activeStepIdx - 1);
  });
  document.getElementById('map-next-stop')?.addEventListener('click', () => {
    focusStop(activeStepIdx < 0 ? 1 : activeStepIdx + 1);
  });
  document.getElementById('map-fit-btn')?.addEventListener('click', () => {
    currentDayFilter = 0;
    activeStepIdx = -1;
    map.closePopup();
    renderSelectors();
    renderRoute(true);
  });

  // Sync with existing multi-route tabs on 2-day, 3-day, 5-day pages
  document.querySelectorAll('[data-itinerary-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-itinerary-tab'));
      if (!Number.isNaN(idx) && routes[idx]) {
        currentRouteIdx = idx;
        currentDayFilter = 0;
        activeStepIdx = -1;
        renderSelectors();
        renderRoute(true);
      }
    });
  });

  // Make every .loc-pill in the itinerary below clickable to jump right to that landmark on the map!
  document.querySelectorAll('.loc-pill[data-map-stop-id]').forEach((pill) => {
    pill.classList.add('is-mappable');
    pill.setAttribute('role', 'button');
    pill.setAttribute('tabindex', '0');
    pill.title = 'Show on Mangystau route map';

    const jumpToStop = () => {
      const rIdx = Number(pill.dataset.mapRouteIdx || '0');
      const stopId = pill.dataset.mapStopId;
      if (!Number.isNaN(rIdx) && routes[rIdx] && rIdx !== currentRouteIdx) {
        currentRouteIdx = rIdx;
        currentDayFilter = 0;
        renderSelectors();
        renderRoute(false);
      } else if (currentDayFilter !== 0) {
        currentDayFilter = 0;
        renderSelectors();
        renderRoute(false);
      }
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const targetIdx = currentMarkers.findIndex((m) => m.stop.id === stopId);
      if (targetIdx >= 0) {
        setTimeout(() => focusStop(targetIdx), 280);
      }
    };

    pill.addEventListener('click', jumpToStop);
    pill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        jumpToStop();
      }
    });
  });

  // Ensure Leaflet recalculates size cleanly when layout settles
  renderSelectors();
  renderRoute(true);
  setTimeout(() => map.invalidateSize(), 250);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => map.invalidateSize()).observe(canvasEl);
  }
}

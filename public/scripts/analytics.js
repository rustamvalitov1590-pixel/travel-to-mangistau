/* ==========================================================================
   Travel to Mangistau — Production Analytics Loader
   Fires ONLY on production domain (traveltomangistau.kz) so *.vercel.app
   and local previews never pollute GA4, Google Ads, or Yandex.Metrika.
   ========================================================================== */

(function initProductionAnalytics() {
  const host = window.location.hostname.toLowerCase();
  const isProduction = host === 'traveltomangistau.kz' || host === 'www.traveltomangistau.kz';
  if (!isProduction) return;

  // 1. Google Tag Manager (GTM-KM94G5TH)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KM94G5TH';
  document.head.appendChild(gtmScript);

  // 2. Google Analytics 4 (G-B33FDJMG94) + Google Ads (AW-11564318789)
  const gtagScript = document.createElement('script');
  gtagScript.async = true;
  gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-B33FDJMG94';
  document.head.appendChild(gtagScript);

  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', 'G-B33FDJMG94');
  gtag('config', 'AW-11564318789');

  // 3. Yandex.Metrika (99073687)
  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

  window.ym(99073687, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });
})();

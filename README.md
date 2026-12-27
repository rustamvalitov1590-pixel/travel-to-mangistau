# Travel to Mangistau

Clean-code redesign and migration of [traveltomangistau.kz](https://traveltomangistau.kz/) — private and small-group 4×4 Jeep expeditions across Mangystau, Western Kazakhstan.

## Project Structure

- `public/index.html` — English-first homepage with semantic HTML5, SEO metadata, JSON-LD (`TravelAgency`, `WebSite`, `ItemList`), clean navigation, and immersive 4×4 video hero
- `public/styles/tokens.css` & `public/styles/main.css` — Fluid responsive design system (`clamp()`, container queries, mobile-first accessible `<dialog>` modals)
- `public/scripts/main.js` — Lightweight interactive tour filters, video controls, mobile menu, and live tour price estimator
- `public/assets/` — Optimized WebP photography and original hero MP4 video (`hero-mangystau.mp4`)
- `public/sitemap.xml` & `public/robots.txt` — Search engine crawl configuration
- `vercel.json` — Ready for zero-config static deployment on Vercel (`outputDirectory: "public"`)

## Local Preview

```bash
npm start
```

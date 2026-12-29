# Перенос Travel to Mangistau на хостинг PS.KZ

Сайт полностью статический — все библиотеки (`Three.js`, `GLTFLoader`, `MeshoptDecoder`, `Leaflet 1.9.4`), 3D-модель `prado-120.glb` (3.2 МБ) и аудиозаписи двигателя (191 КБ) лежат локально внутри `public/`.

## Шаги переноса на PS.KZ (5 минут)

1. **Загрузите содержимое папки `public/`** в корневую папку домена `public_html/` (включая скрытый файл `.htaccess`!).
2. **Проверьте SSL (Let's Encrypt)** в панели PS.KZ для `traveltomangistau.kz` и `www.traveltomangistau.kz` — `.htaccess` автоматически перенаправит на `https://traveltomangistau.kz` без `www`, сделает чистые URL без `.html`, включит 301-редиректы со всех старых страниц Tilda (`/8-day` → `/tours/8-day`, `/our_team` → `/about`, `/review` → `/reviews`) и настроит кастомную `404.html`.
3. **(По желанию) Упрощение формы отзывов без Make и Google Sheets:**
   - Скопируйте `pskz/reviews-api.php` в `public_html/api/reviews.php`.
   - Создайте файл `mangistau-config.php` на один уровень **выше** `public_html/` с токеном Telegram-бота и `chat_id` Эдуарда (пример внутри `reviews-api.php`).
   - В `public_html/scripts/data.js` замените `REVIEWS_READ_API` и `REVIEWS_SUBMIT_WEBHOOK` на `'/api/reviews.php'`.
4. **Проверка после переключения DNS:**
   - Откройте `https://traveltomangistau.kz/`, `/tours`, `/tours/8-day`, `/about` (3D Prado + звук), `/faq`, `/несуществующая-страница` (проверка 404) и старый URL `/8-day` (должен отдать `301` → `/tours/8-day`).

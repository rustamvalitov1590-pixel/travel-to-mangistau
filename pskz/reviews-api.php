<?php
/**
 * Travel to Mangistau — Lightweight PS.KZ Reviews Endpoint (Replaces Make + Google Apps Script)
 *
 * Deployment on ps.kz:
 * 1. Copy this file to /public_html/api/reviews.php
 * 2. Create /home/<user>/mangistau-config.php OUTSIDE public_html with:
 *      <?php
 *      define('TG_BOT_TOKEN', 'YOUR_TELEGRAM_BOT_TOKEN');
 *      define('TG_CHAT_ID', 'YOUR_TELEGRAM_CHAT_ID');
 *      define('REVIEWS_DATA_FILE', __DIR__ . '/mangistau-reviews.json');
 * 3. Point REVIEWS_READ_API and REVIEWS_SUBMIT_WEBHOOK in /scripts/data.js to '/api/reviews.php'
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$configPath = dirname(__DIR__, 2) . '/mangistau-config.php';
if (is_file($configPath)) {
    require_once $configPath;
}

$dataFile = defined('REVIEWS_DATA_FILE')
    ? REVIEWS_DATA_FILE
    : sys_get_temp_dir() . '/mangistau-reviews.json';

function load_reviews(string $file): array {
    if (!is_file($file)) return [];
    $raw = file_get_contents($file);
    $decoded = json_decode($raw ?: '[]', true);
    return is_array($decoded) ? $decoded : [];
}

function send_telegram(string $text): void {
    if (!defined('TG_BOT_TOKEN') || !defined('TG_CHAT_ID') || !TG_BOT_TOKEN || !TG_CHAT_ID) {
        return;
    }
    $url = 'https://api.telegram.org/bot' . TG_BOT_TOKEN . '/sendMessage';
    $payload = http_build_query([
        'chat_id' => TG_CHAT_ID,
        'text' => $text,
        'parse_mode' => 'HTML',
    ]);
    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $payload,
            'timeout' => 5,
        ],
    ]);
    @file_get_contents($url, false, $ctx);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $all = load_reviews($dataFile);
    $approved = array_values(array_filter($all, static fn($r) => !empty($r['approved'])));
    echo json_encode(['reviews' => $approved], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input') ?: '{}', true);
    if (!is_array($body)) $body = $_POST;

    // Simple honeypot against spam bots
    if (!empty($body['website'])) {
        echo json_encode(['ok' => true]);
        exit;
    }

    $name = trim(mb_substr((string)($body['name'] ?? ''), 0, 80));
    $country = trim(mb_substr((string)($body['country'] ?? ''), 0, 60));
    $tour = trim(mb_substr((string)($body['tour'] ?? ''), 0, 80));
    $rating = max(1, min(5, (int)($body['rating'] ?? 5)));
    $text = trim(mb_substr((string)($body['text'] ?? $body['review'] ?? ''), 0, 1500));

    if ($name === '' || mb_strlen($text) < 10) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Please provide your name and review text.']);
        exit;
    }

    $entry = [
        'id' => bin2hex(random_bytes(6)),
        'date' => gmdate('Y-m-d'),
        'name' => $name,
        'country' => $country,
        'tour' => $tour,
        'rating' => $rating,
        'text' => $text,
        'approved' => false, // Set true after Eduard reviews it, or auto-publish if desired
    ];

    $all = load_reviews($dataFile);
    array_unshift($all, $entry);
    file_put_contents($dataFile, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);

    $msg = "<b>New Mangystau Review ({$rating}/5)</b>\n"
        . "Guest: " . htmlspecialchars($name, ENT_QUOTES, 'UTF-8')
        . ($country ? " (" . htmlspecialchars($country, ENT_QUOTES, 'UTF-8') . ")" : "") . "\n"
        . ($tour ? "Tour: " . htmlspecialchars($tour, ENT_QUOTES, 'UTF-8') . "\n" : "")
        . "\n" . htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    send_telegram($msg);

    echo json_encode(['ok' => true, 'id' => $entry['id']]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);

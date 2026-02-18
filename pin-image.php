<?php
declare(strict_types=1);

$shortUrl = isset($_GET['u']) ? trim((string) $_GET['u']) : '';
if ($shortUrl === '') {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Missing parameter: u';
    exit;
}

$parts = parse_url($shortUrl);
$host = strtolower((string) ($parts['host'] ?? ''));
$allowedHosts = ['pin.it', 'www.pin.it', 'pinterest.com', 'www.pinterest.com'];
if (!in_array($host, $allowedHosts, true)) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Only pin.it or pinterest.com URLs are allowed';
    exit;
}

$ch = curl_init($shortUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS => 10,
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    CURLOPT_HTTPHEADER => [
        'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language: en-US,en;q=0.9',
    ],
]);

$html = curl_exec($ch);
$contentType = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
$effectiveUrl = (string) curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
$curlError = curl_error($ch);
curl_close($ch);

if ($html === false || $curlError !== '') {
    http_response_code(502);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Could not fetch Pinterest URL';
    exit;
}

if ($contentType !== '' && stripos($contentType, 'image/') !== false) {
    header('Location: ' . $effectiveUrl, true, 302);
    exit;
}

$imageUrl = '';

if (preg_match('/<meta\s+property="og:image"\s+content="([^"]+)"/i', $html, $m) === 1) {
    $imageUrl = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

if ($imageUrl === '' && preg_match('/<meta\s+name="twitter:image:src"\s+content="([^"]+)"/i', $html, $m) === 1) {
    $imageUrl = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

if ($imageUrl === '') {
    if (preg_match('/https:\/\/i\.pinimg\.com\/(?:736x|1200x|564x|originals)\/[0-9a-f]{2}\/[0-9a-f]{2}\/[0-9a-f]{2}\/[0-9a-f]{32}\.(?:jpg|jpeg|png|webp|gif)/i', $html, $m) === 1) {
        $imageUrl = $m[0];
    }
}

if ($imageUrl === '') {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Image URL not found in Pinterest response';
    exit;
}

header('Cache-Control: public, max-age=3600');
header('Location: ' . $imageUrl, true, 302);

<?php
// Privacy-friendly visit counter. It only counts visitors who have allowed Analytics cookies (checked against the consent log),
// stores no IP address and no raw identifier, and keeps only per-day totals.
require __DIR__ . '/lib.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo json_encode(['error' => 'POST only']); exit; }
require_same_origin();
$d = json_body(1024);
$vid = (string) ($d['id'] ?? '');
if (!preg_match('/^[a-f0-9]{32}$/', $vid)) { http_response_code(422); echo json_encode(['error' => 'Invalid id']); exit; }
if (empty(read_json('consent_state')[$vid])) { echo json_encode(['ok' => false]); exit; } // analytics not allowed: count nothing
ensure_dirs();
if (!rate_limit('visit', 240, 3600)) { http_response_code(429); echo json_encode(['error' => 'Too many requests']); exit; }

$path = parse_url((string) ($d['path'] ?? '/'), PHP_URL_PATH) ?: '/';
$path = one_line($path, 100);
if ($path === '' || $path[0] !== '/') $path = '/';
$day = gmdate('Y-m-d');
$who = substr(hash('sha256', $vid), 0, 12);
update_json('visits', function (array $all) use ($day, $path, $who) {
    $x = $all[$day] ?? ['views' => 0, 'visitors' => [], 'pages' => []];
    $x['views']++;
    if (!in_array($who, $x['visitors'], true) && count($x['visitors']) < 5000) $x['visitors'][] = $who;
    if (isset($x['pages'][$path]) || count($x['pages']) < 200) $x['pages'][$path] = ($x['pages'][$path] ?? 0) + 1;
    $all[$day] = $x;
    ksort($all);
    return array_slice($all, -400, null, true);
});
echo json_encode(['ok' => true]);

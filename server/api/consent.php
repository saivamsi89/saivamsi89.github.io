<?php
// Cookie consent log. Receives the visitor's choice (Accept All / Reject All / Customize), stores it with the time and
// policy version, and emails the dashboard notification address. It never reads or stores an email address from the
// visitor: the only email that can be attached is one already known to the site through a logged-in account session.
require __DIR__ . '/lib.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo json_encode(['error' => 'POST only']); exit; }
require_same_origin();
$d = json_body();

$vid = (string) ($d['id'] ?? '');
if (!preg_match('/^[a-f0-9]{32}$/', $vid)) { http_response_code(422); echo json_encode(['error' => 'Invalid id']); exit; }
$method = (string) ($d['method'] ?? '');
if (!in_array($method, ['accept_all', 'reject_all', 'custom'], true)) { http_response_code(422); echo json_encode(['error' => 'Invalid method']); exit; }
$version = one_line((string) ($d['version'] ?? ''), 10);
$choices = ['necessary' => true, 'analytics' => !empty($d['analytics']), 'functional' => !empty($d['functional']), 'marketing' => !empty($d['marketing'])];
if ($method === 'accept_all') $choices = array_fill_keys(array_keys($choices), true);
if ($method === 'reject_all') $choices = ['necessary' => true, 'analytics' => false, 'functional' => false, 'marketing' => false];

ensure_dirs();
if (!rate_limit('consent', 20, 3600)) { http_response_code(429); echo json_encode(['error' => 'Too many requests']); exit; }

// A logged-in account (if the site has one) may expose its email in the server session. Nothing from the browser is trusted for this.
$account = null;
if (!empty($_COOKIE[session_name()])) {
    @session_start(['read_and_close' => true]);
    $e = (string) ($_SESSION['customer_email'] ?? '');
    if ($e !== '' && filter_var($e, FILTER_VALIDATE_EMAIL)) $account = $e;
}

$path = parse_url((string) ($d['page'] ?? '/'), PHP_URL_PATH) ?: '/';
$record = [
    'id' => bin2hex(random_bytes(8)), 'visitor' => $vid, 'time' => gmdate('c'), 'version' => $version, 'method' => $method,
    'choices' => $choices, 'page' => one_line($path, 120), 'ip' => private_hash($_SERVER['REMOTE_ADDR'] ?? ''),
    'agent' => one_line((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 160), 'account_email' => $account, 'emailed' => false,
];

// Which visitors currently allow analytics (the visit counter only accepts these)
update_json('consent_state', function (array $s) use ($vid, $choices) {
    $s[$vid] = $choices['analytics'];
    if (count($s) > 50000) $s = array_slice($s, -40000, null, true);
    return $s;
});

$label = ['accept_all' => 'Accept All', 'reject_all' => 'Reject All', 'custom' => 'Custom preferences'][$method];
$yn = fn(bool $b) => $b ? 'Allowed' : 'Not allowed';
$body = "A visitor saved their cookie preferences on the website.\n\n"
    . "Choice: $label\nTime (UTC): {$record['time']}\nPolicy version: $version\nPage: {$record['page']}\n\n"
    . "Necessary: Always on\nAnalytics: " . $yn($choices['analytics']) . "\nFunctional: " . $yn($choices['functional']) . "\nMarketing: " . $yn($choices['marketing']) . "\n\n"
    . 'Account email: ' . ($account ?? 'none (anonymous visitor)') . "\n\nFull log: Dashboard > Visitors & Consent.\n";
$record['emailed'] = notify_admin("[Website] Cookie preferences: $label", $body);

update_json('consents', function (array $all) use ($record) { array_unshift($all, $record); return array_slice($all, 0, 20000); });
echo json_encode(['ok' => true]);

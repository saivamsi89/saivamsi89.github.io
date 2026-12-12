<?php
// Nanofab dashboard: banners, products, enquiries and settings.
declare(strict_types=1);
require __DIR__ . '/../api/lib.php';

$https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => $https, 'path' => '/admin/']);
session_start();
header('X-Frame-Options: DENY');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; script-src 'self'; frame-ancestors 'none'");

function e(?string $s): string { return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function flash(string $msg, bool $ok = true, ?string $link = null): void { $_SESSION['flash'] = [$msg, $ok, $link]; }
function go(string $tab = 'overview'): void {
    $to = './?tab=' . urlencode($tab);
    // uploads made with the progress bar (admin.js) ask for JSON; the flash message stays for the next page load
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'nanofab-admin') { header('Content-Type: application/json'); echo json_encode(['redirect' => $to]); exit; }
    header('Location: ' . $to); exit;
}
function token(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(32)); }
function csrf(): string { return '<input type="hidden" name="csrf" value="' . token() . '">'; }
/** The banners that ship with the website (list generated at build time from src/data/home.ts). */
function builtin_slides(): array {
    $d = json_decode((string) @file_get_contents(__DIR__ . '/../builtin-slides.json'), true);
    return is_array($d) ? $d : [];
}
function field(string $k, int $max = 200): string { return one_line((string) ($_POST[$k] ?? ''), $max); }

/** Links must stay on this site (/path) or be https. */
function clean_link(string $l): string {
    return preg_match('~^(/(?!/)[^\s"\'<>\\\\]*|https://[^\s"\'<>\\\\]+)$~', $l) ? $l : '';
}

/** Validate an uploaded picture and re-encode it, so only real image data is stored. */
function save_image(string $key): ?string {
    $u = $_FILES[$key] ?? null;
    if (!$u || is_array($u['error']) || $u['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($u['error'] !== UPLOAD_ERR_OK || $u['size'] > 10 * 1024 * 1024) throw new RuntimeException('Upload failed. Images must be 10 MB or smaller.');
    if (!function_exists('imagecreatefromstring')) throw new RuntimeException('The PHP GD extension is not enabled on this server.');
    $info = @getimagesize($u['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) throw new RuntimeException('Please upload a JPG, PNG or WebP image.');
    if ($info[0] * $info[1] > 40_000_000) throw new RuntimeException('Image is too large (over 40 megapixels). Please resize it.');
    ini_set('memory_limit', '512M');
    $img = @imagecreatefromstring((string) file_get_contents($u['tmp_name']));
    if (!$img) throw new RuntimeException('Could not read that image.');
    if (imagesx($img) > 2400) $img = imagescale($img, 2400);
    imagepalettetotruecolor($img);
    imagesavealpha($img, true);
    ensure_dirs();
    $webp = function_exists('imagewebp');
    $name = bin2hex(random_bytes(12)) . ($webp ? '.webp' : '.jpg');
    $ok = $webp ? imagewebp($img, UPLOAD_DIR . "/$name", 84) : imagejpeg($img, UPLOAD_DIR . "/$name", 86);
    if (!$ok) throw new RuntimeException('Could not save the image. Check that the uploads folder is writable.');
    @chmod(UPLOAD_DIR . "/$name", 0644);
    return "/uploads/$name";
}
/**
 * Banner photos: validated, cropped to exactly 16:9 around the chosen focus and resized to at most 1920×1080,
 * so every banner photo fits the banner the same way, whatever size the original was.
 */
function save_banner_image(string $key): ?string {
    return save_cropped_image($key, 16, 9, 1280, 720, 1920);
}
/** Validated photo, cropped to exactly $rw:$rh around the chosen focus and no wider than $maxW. */
function save_cropped_image(string $key, int $rw, int $rh, int $minW, int $minH, int $maxW): ?string {
    $u = $_FILES[$key] ?? null;
    if (!$u || is_array($u['error']) || $u['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($u['error'] !== UPLOAD_ERR_OK || $u['size'] > 10 * 1024 * 1024) throw new RuntimeException('Upload failed. Images must be 10 MB or smaller.');
    if (!function_exists('imagecreatefromstring')) throw new RuntimeException('The PHP GD extension is not enabled on this server.');
    $info = @getimagesize($u['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) throw new RuntimeException('Please upload a JPG, PNG or WebP image.');
    [$w, $h] = $info;
    if ($w < $minW || $h < $minH) throw new RuntimeException("This photo is {$w} × {$h} px, which is too small and would look blurry. Please use at least {$minW} × {$minH} px.");
    if ($w * $h > 40_000_000) throw new RuntimeException('Image is too large (over 40 megapixels). Please resize it.');
    ini_set('memory_limit', '512M');
    $img = @imagecreatefromstring((string) file_get_contents($u['tmp_name']));
    if (!$img) throw new RuntimeException('Could not read that image.');
    // crop to 16:9; $focus says which part to keep when something has to be cut off
    $focus = ['tl' => [0, 0], 't' => [.5, 0], 'tr' => [1, 0], 'l' => [0, .5], 'c' => [.5, .5], 'r' => [1, .5], 'bl' => [0, 1], 'b' => [.5, 1], 'br' => [1, 1],
        'left' => [0, .5], 'right' => [1, .5], 'top' => [.5, 0], 'bottom' => [.5, 1]][$_POST['focus'] ?? ''] ?? [.5, .5];
    $cw = $w; $ch = (int) round($w * $rh / $rw);
    if ($ch > $h) { $ch = $h; $cw = (int) round($h * $rw / $rh); }
    $img = imagecrop($img, ['x' => (int) round(($w - $cw) * $focus[0]), 'y' => (int) round(($h - $ch) * $focus[1]), 'width' => $cw, 'height' => $ch]);
    if (!$img) throw new RuntimeException('Could not crop that image.');
    if (imagesx($img) > $maxW) $img = imagescale($img, $maxW, (int) round($maxW * $rh / $rw));
    imagepalettetotruecolor($img);
    ensure_dirs();
    $webp = function_exists('imagewebp');
    $name = bin2hex(random_bytes(12)) . ($webp ? '.webp' : '.jpg');
    $ok = $webp ? imagewebp($img, UPLOAD_DIR . "/$name", 86) : imagejpeg($img, UPLOAD_DIR . "/$name", 88);
    if (!$ok) throw new RuntimeException('Could not save the image. Check that the uploads folder is writable.');
    @chmod(UPLOAD_DIR . "/$name", 0644);
    return "/uploads/$name";
}
/** Validate an uploaded video by its file signature (MP4 or WebM) and store it under a random name. */
function save_video(string $key): ?string {
    $u = $_FILES[$key] ?? null;
    if (!$u || is_array($u['error']) || $u['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($u['error'] === UPLOAD_ERR_INI_SIZE || $u['error'] === UPLOAD_ERR_FORM_SIZE || $u['size'] > 100 * 1024 * 1024) throw new RuntimeException('That video is too large. Please compress it to under 100 MB (ideally under 40 MB).');
    if ($u['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Upload failed. Please try again.');
    $head = (string) file_get_contents($u['tmp_name'], false, null, 0, 12);
    $ext = substr($head, 4, 4) === 'ftyp' ? 'mp4' : (str_starts_with($head, "\x1A\x45\xDF\xA3") ? 'webm' : '');
    if ($ext === '') throw new RuntimeException('Please upload an MP4 or WebM video.');
    ensure_dirs();
    $name = bin2hex(random_bytes(12)) . ".$ext";
    if (!move_uploaded_file($u['tmp_name'], UPLOAD_DIR . "/$name")) throw new RuntimeException('Could not save the video. Check that the uploads folder is writable.');
    @chmod(UPLOAD_DIR . "/$name", 0644);
    return "/uploads/$name";
}
/** Optional 3D model for a product: a binary glTF (.glb), checked by its file signature. */
function save_model(string $key): ?string {
    $u = $_FILES[$key] ?? null;
    if (!$u || is_array($u['error']) || $u['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($u['error'] === UPLOAD_ERR_INI_SIZE || $u['error'] === UPLOAD_ERR_FORM_SIZE || $u['size'] > 25 * 1024 * 1024) throw new RuntimeException('That 3D model is too large. Please keep it under 25 MB (ideally under 8 MB).');
    if ($u['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Upload failed. Please try again.');
    if ((string) file_get_contents($u['tmp_name'], false, null, 0, 4) !== 'glTF') throw new RuntimeException('Please upload a 3D model in .glb format.');
    ensure_dirs();
    $name = bin2hex(random_bytes(12)) . '.glb';
    if (!move_uploaded_file($u['tmp_name'], UPLOAD_DIR . "/$name")) throw new RuntimeException('Could not save the 3D model. Check that the uploads folder is writable.');
    @chmod(UPLOAD_DIR . "/$name", 0644);
    return "/uploads/$name";
}
function drop_model(?string $path): void {
    if ($path && preg_match('~^/uploads/([a-f0-9]{24}\.glb)$~', $path, $m)) @unlink(UPLOAD_DIR . '/' . $m[1]);
}
function drop_video(?string $path): void {
    if ($path && preg_match('~^/uploads/([a-f0-9]{24}\.(mp4|webm))$~', $path, $m)) @unlink(UPLOAD_DIR . '/' . $m[1]);
}
function drop_image(?string $path): void {
    if ($path && preg_match('~^/uploads/([a-f0-9]{24}\.(webp|jpg))$~', $path, $m)) @unlink(UPLOAD_DIR . '/' . $m[1]);
}

$cfg = config();
$admin = read_json('admin');
$authed = !empty($_SESSION['admin']) && $admin && hash_equals($_SESSION['admin'], hash('sha256', $admin['hash']));
$action = $_POST['action'] ?? '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    // a failed request returns to the page the visitor was on (the form posts to its own ?tab=… address)
    $back = in_array($_GET['tab'] ?? '', ['banners', 'video', 'services', 'products', 'blogs', 'insights', 'enquiries', 'visitors', 'settings'], true) ? $_GET['tab'] : 'overview';
    if (!$_POST) { flash('That upload was too large for the server. Please use a smaller file.', false); go($back); }
    if (!hash_equals(token(), (string) ($_POST['csrf'] ?? ''))) { flash('Your session expired. Please try again.', false); go($back); }

    if ($action === 'setup' && !$admin && $cfg) {
        $key = (string) ($cfg['setup_key'] ?? '');
        $pw = (string) ($_POST['password'] ?? '');
        if (!rate_limit('setup', 8, 900)) flash('Too many attempts. Wait 15 minutes.', false);
        elseif ($key === '' || $key === 'CHANGE-ME') flash('Set your own setup_key in private/config.php first.', false);
        elseif (!hash_equals($key, (string) ($_POST['setup_key'] ?? ''))) flash('Setup key is not correct.', false);
        elseif (strlen($pw) < 10 || $pw !== ($_POST['password2'] ?? '')) flash('Passwords must match and be at least 10 characters.', false);
        else { update_json('admin', fn() => ['hash' => password_hash($pw, PASSWORD_DEFAULT)]); flash('Password created. Please sign in.'); }
        go();
    }
    if ($action === 'login' && $admin) {
        if (!rate_limit('login', 8, 900)) flash('Too many attempts. Wait 15 minutes.', false);
        elseif (password_verify((string) ($_POST['password'] ?? ''), $admin['hash'])) { session_regenerate_id(true); $_SESSION['admin'] = hash('sha256', $admin['hash']); }
        else flash('Wrong password.', false);
        go();
    }
    if (!$authed) go();

    $tab = 'banners';
    try {
        if ($action === 'logout') { $_SESSION = []; session_destroy(); header('Location: ./'); exit; }

        if (in_array($action, ['save', 'delete', 'up', 'down'], true)) {
            $kind = ($_POST['kind'] ?? '') === 'products' ? 'products' : 'slides';
            $tab = $kind === 'products' ? 'products' : 'banners';
            $id = field('id', 32);
            $new = $action === 'save' ? save_image('image') : null;
            $newModel = ($action === 'save' && $kind === 'products') ? save_model('model') : null;
            $old = null; $oldModel = null;
            update_json('content', function (array $c) use ($kind, $action, $id, $new, $newModel, &$old, &$oldModel) {
                $list = array_values($c[$kind] ?? []);
                $at = null;
                foreach ($list as $i => $it) if ($it['id'] === $id) $at = $i;
                if ($action === 'save') {
                    $item = $at !== null ? $list[$at] : ['id' => bin2hex(random_bytes(8)), 'image' => ''];
                    if ($new) { $old = $item['image'] ?: null; $item['image'] = $new; }
                    if (!$item['image']) throw new RuntimeException('Please choose an image.');
                    if ($kind === 'slides') {
                        $item['title'] = field('title', 80);
                        $item['accent'] = field('accent', 80);
                        $item['bullets'] = array_values(array_slice(array_filter(array_map(fn($l) => one_line($l, 120), explode("\n", (string) ($_POST['bullets'] ?? '')))), 0, 4));
                        $item['buttonLabel'] = field('buttonLabel', 40);
                        $raw = field('buttonLink', 300);
                        $item['buttonLink'] = clean_link($raw);
                        if ($raw !== '' && $item['buttonLink'] === '') throw new RuntimeException('Button link must start with / or https://');
                        if ($item['title'] === '') throw new RuntimeException('Please enter a headline.');
                    } else {
                        if ($newModel) { $oldModel = $item['model'] ?? null; $item['model'] = $newModel; }
                        if (!empty($_POST['remove_model']) && !empty($item['model'])) { $oldModel = $item['model']; unset($item['model']); }
                        $item['name'] = field('name', 100);
                        $item['category'] = field('category', 60);
                        $item['description'] = mb_substr(trim((string) ($_POST['description'] ?? '')), 0, 600);
                        if ($item['name'] === '') throw new RuntimeException('Please enter the product name.');
                    }
                    if ($at !== null) $list[$at] = $item; else $list[] = $item;
                } elseif ($at !== null && $action === 'delete') {
                    $old = $list[$at]['image']; $oldModel = $list[$at]['model'] ?? null;
                    array_splice($list, $at, 1);
                } elseif ($at !== null) {
                    $to = $action === 'up' ? $at - 1 : $at + 1;
                    if (isset($list[$to])) [$list[$at], $list[$to]] = [$list[$to], $list[$at]];
                }
                $c[$kind] = $list;
                return $c;
            });
            drop_image($old); drop_model($oldModel);
            flash($action === 'delete' ? 'Deleted.' : 'Saved. The website shows it now.');
        } elseif ($action === 'builtin_slide') {
            $tab = 'banners';
            $id = field('id', 32);
            $orig = null;
            foreach (builtin_slides() as $bs) if ($bs['id'] === $id) $orig = $bs;
            if (!$orig) throw new RuntimeException('Unknown banner.');
            $op = (string) ($_POST['op'] ?? 'save');
            $n = (int) $orig['n'];
            $newPhoto = $op === 'save' ? save_banner_image('image') : null;
            $newVideo = $op === 'save' ? save_video('video') : null;
            $text = [];
            if ($op === 'save') {
                $text['title'] = field('title', 80);
                $text['accent'] = field('accent', 80);
                $text['bullets'] = array_values(array_slice(array_filter(array_map(fn($l) => one_line($l, 120), explode("\n", (string) ($_POST['bullets'] ?? '')))), 0, 4));
                $text['buttonLabel'] = field('buttonLabel', 40);
                $raw = field('buttonLink', 300);
                $text['buttonLink'] = clean_link($raw);
                if ($raw !== '' && $text['buttonLink'] === '') throw new RuntimeException('Button link must start with / or https://');
            }
            $oldImg = null; $oldVid = null;
            update_json('content', function (array $c) use ($id, $op, $orig, $newPhoto, $newVideo, $text, &$oldImg, &$oldVid) {
                $b = $c['builtin'][$id] ?? [];
                if ($op === 'reset_photo') { $oldImg = $b['image'] ?? null; unset($b['image']); }
                elseif ($op === 'remove_video') { $oldVid = $b['video'] ?? null; unset($b['video']); }
                elseif ($op === 'reset_text') { foreach (['title', 'accent', 'bullets', 'buttonLabel', 'buttonLink'] as $k) unset($b[$k]); }
                else {
                    if ($newPhoto) { $oldImg = $b['image'] ?? null; $b['image'] = $newPhoto; }
                    if ($newVideo) { $oldVid = $b['video'] ?? null; $b['video'] = $newVideo; }
                    $b['hidden'] = empty($_POST['show']);
                    $b['full'] = !empty($_POST['full']); $b['fullCta'] = !empty($_POST['full_cta']);
                    if (!empty($_POST['video_present'])) $b['videoOff'] = empty($_POST['video_on']);
                    // store a text override only when it differs from the original (blank or unchanged = original)
                    $map = ['title' => 'title', 'accent' => 'accent', 'bullets' => 'bullets', 'buttonLabel' => 'button', 'buttonLink' => 'link'];
                    foreach ($map as $k => $ok) {
                        if ($text[$k] === '' || $text[$k] === [] || $text[$k] === $orig[$ok]) unset($b[$k]); else $b[$k] = $text[$k];
                    }
                }
                $c['builtin'][$id] = $b;
                return $c;
            });
            drop_image($oldImg);
            drop_video($oldVid);
            flash(match ($op) {
                'reset_photo' => "Banner $n: original photo restored.",
                'remove_video' => "Banner $n: your video was removed.",
                'reset_text' => "Banner $n: original words restored.",
                default => "Banner $n saved. The website shows it now.",
            }, true, "/?banner=$n");
        } elseif ($action === 'service_save' || $action === 'service_remove') {
            $tab = 'services';
            $id = field('id', 32);
            if (!isset(SERVICE_IMAGES[$id])) throw new RuntimeException('Unknown service.');
            [$name, $rw, $rh, $minW, $minH, $maxW] = SERVICE_IMAGES[$id];
            $new = null;
            if ($action === 'service_save') {
                $new = save_cropped_image('image', $rw, $rh, $minW, $minH, $maxW);
                if (!$new) throw new RuntimeException('Please choose a photo first.');
            }
            $old = null;
            update_json('content', function (array $c) use ($id, $new, &$old) {
                $old = $c['services'][$id] ?? null;
                if ($new) $c['services'][$id] = $new; else unset($c['services'][$id]);
                return $c;
            });
            drop_image($old);
            flash($new ? "$name: picture saved. The website shows it now." : "$name: picture removed. The built-in artwork is back.", true, "/services#$id");
        } elseif ($action === 'video_save' || $action === 'video_delete') {
            $tab = 'video';
            $new = $action === 'video_save' ? save_video('video') : null;
            $old = null;
            update_json('content', function (array $c) use ($action, $new, &$old) {
                $v = $c['video'] ?? [];
                if ($action === 'video_delete') { $old = $v['file'] ?? null; unset($c['video']); return $c; }
                if ($new) { $old = $v['file'] ?? null; $v['file'] = $new; }
                if (empty($v['file'])) throw new RuntimeException('Please choose a video file.');
                $v['label'] = field('label', 50);
                $v['title'] = field('title', 100);
                $v['button'] = field('button', 40);
                $v['text'] = mb_substr(trim((string) ($_POST['text'] ?? '')), 0, 1500);
                $v['hidden'] = empty($_POST['show']);
                if ($v['title'] === '') throw new RuntimeException('Please enter a heading for the video.');
                $c['video'] = $v;
                return $c;
            });
            drop_video($old);
            flash($action === 'video_delete' ? 'Video removed from the website.' : 'Saved. The video is on the home page now.');
        } elseif (preg_match('/^(insight|blog)_(save|delete|up|down)$/', $action, $am)) {
            // Engineering Insights (technical, picture-led) and Blogs (news and updates): two separate lists, same editor
            $list_key = $am[1] === 'blog' ? 'blogs' : 'insights';
            $what = $am[1] === 'blog' ? 'Blog post' : 'Article';
            $op = $am[2];
            $tab = $list_key;
            $id = field('id', 32);
            $newImg = $op === 'save' ? save_banner_image('image') : null;
            $oldImg = null;
            update_json('content', function (array $c) use ($list_key, $op, $id, $newImg, $what, &$oldImg) {
                $list = array_values($c[$list_key] ?? []);
                $at = null;
                foreach ($list as $i => $it) if ($it['id'] === $id) $at = $i;
                if ($op === 'save') {
                    $it = $at !== null ? $list[$at] : ['id' => bin2hex(random_bytes(8)), 'image' => '', 'date' => gmdate('c')];
                    if ($newImg) { $oldImg = $it['image'] ?: null; $it['image'] = $newImg; }
                    if (!empty($_POST['remove_image']) && $it['image']) { $oldImg = $it['image']; $it['image'] = ''; }
                    $it['title'] = field('title', 120);
                    $it['tags'] = array_values(array_slice(array_filter(array_map(fn($t) => one_line($t, 30), explode(',', (string) ($_POST['tags'] ?? '')))), 0, 3));
                    $it['summary'] = mb_substr(one_line((string) ($_POST['summary'] ?? ''), 300), 0, 300);
                    $it['body'] = mb_substr(trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', str_replace("\r", '', (string) ($_POST['body'] ?? ''))) ?? ''), 0, 30000);
                    $it['hidden'] = empty($_POST['publish']);
                    if ($it['title'] === '') throw new RuntimeException('Please enter a heading.');
                    if ($it['body'] === '') throw new RuntimeException('Please write the content.');
                    if ($at !== null) $list[$at] = $it; else array_unshift($list, $it);
                } elseif ($at !== null && $op === 'delete') {
                    $oldImg = $list[$at]['image'] ?: null; array_splice($list, $at, 1);
                } elseif ($at !== null) {
                    $to = $op === 'up' ? $at - 1 : $at + 1;
                    if (isset($list[$to])) [$list[$at], $list[$to]] = [$list[$to], $list[$at]];
                }
                $c[$list_key] = $list;
                return $c;
            });
            drop_image($oldImg);
            flash($op === 'delete' ? "$what deleted." : ($op === 'save' ? "$what saved." : 'Order changed.'));
        } elseif ($action === 'settings') {
            $tab = 'settings';
            $list = array_filter(array_map('trim', explode(',', field('notify_email', 1000))), 'strlen');
            foreach ($list as $one) {
                if (!filter_var($one, FILTER_VALIDATE_EMAIL)) throw new RuntimeException("\"$one\" is not a valid email address.");
            }
            $mail = implode(', ', array_unique($list));
            update_json('settings', function (array $s) use ($mail) { $s['notify_email'] = $mail; return $s; });
            flash('Saved.');
        } elseif ($action === 'password') {
            $tab = 'settings';
            $pw = (string) ($_POST['password'] ?? '');
            if (!password_verify((string) ($_POST['current'] ?? ''), $admin['hash'])) throw new RuntimeException('Current password is wrong.');
            if (strlen($pw) < 10 || $pw !== ($_POST['password2'] ?? '')) throw new RuntimeException('New passwords must match and be at least 10 characters.');
            $a = update_json('admin', fn() => ['hash' => password_hash($pw, PASSWORD_DEFAULT)]);
            $_SESSION['admin'] = hash('sha256', $a['hash']);
            flash('Password changed.');
        } elseif ($action === 'delete_enquiry') {
            $tab = 'enquiries';
            $id = field('id', 32);
            update_json('submissions', function (array $all) use ($id) {
                return array_values(array_filter($all, function ($s) use ($id) {
                    if ($s['id'] !== $id) return true;
                    if (!empty($s['file'])) @unlink(FILES_DIR . '/' . basename($s['file']['stored']));
                    return false;
                }));
            });
            flash('Deleted.');
        }
    } catch (RuntimeException $x) {
        flash($x->getMessage(), false);
    }
    go($tab);
}

if ($authed && isset($_GET['download'])) {
    foreach (read_json('submissions') as $s) {
        if ($s['id'] === $_GET['download'] && !empty($s['file'])) {
            $path = FILES_DIR . '/' . basename($s['file']['stored']);
            if (!is_file($path)) break;
            header('Content-Type: application/octet-stream');
            header('Content-Disposition: attachment; filename="' . preg_replace('/[^A-Za-z0-9._ -]/', '_', $s['file']['name']) . '"');
            readfile($path);
            exit;
        }
    }
    http_response_code(404);
    exit('Not found');
}
if ($authed && ($_GET['export'] ?? '') === 'consents') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="nanofab-cookie-consents.csv"');
    $out = fopen('php://output', 'w');
    $safe = fn($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'" . $v : (string) $v;
    fputcsv($out, ['Date (UTC)', 'Choice', 'Analytics', 'Functional', 'Marketing', 'Policy version', 'Account email', 'Page', 'Visitor ID', 'IP (hashed)']);
    foreach (read_json('consents') as $c) {
        $ch = $c['choices'] ?? [];
        fputcsv($out, array_map($safe, [$c['time'], $c['method'], !empty($ch['analytics']) ? 'yes' : 'no', !empty($ch['functional']) ? 'yes' : 'no', !empty($ch['marketing']) ? 'yes' : 'no', $c['version'], $c['account_email'] ?? '', $c['page'] ?? '', $c['visitor'], $c['ip'] ?? '']));
    }
    exit;
}
if ($authed && isset($_GET['export'])) {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="nanofab-contacts.csv"');
    $out = fopen('php://output', 'w');
    $safe = fn($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'" . $v : (string) $v; // stop spreadsheet formulas
    fputcsv($out, ['Date', 'Type', 'Email', 'Name', 'Company', 'Phone', 'Country']);
    foreach (read_json('submissions') as $s) {
        $f = $s['fields'];
        fputcsv($out, array_map($safe, [$s['time'], $s['form'], $f['email'] ?? '', $f['name'] ?? '', $f['company'] ?? '', $f['phone'] ?? '', $f['country'] ?? '']));
    }
    exit;
}

$tab = in_array($_GET['tab'] ?? '', ['overview', 'banners', 'video', 'services', 'products', 'blogs', 'insights', 'enquiries', 'visitors', 'settings'], true) ? $_GET['tab'] : 'overview';
$content = read_json('content');
$msg = $_SESSION['flash'] ?? null;
unset($_SESSION['flash']);

define('ADMIN_UI', true);
require __DIR__ . '/view.php';

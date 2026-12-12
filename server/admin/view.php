<?php
// Dashboard screens (HTML only). Included by index.php, which has already done every check and action.
if (!defined('ADMIN_UI')) { http_response_code(403); exit; }

/** Inline icon (Lucide-style paths). */
function icon(string $n): string {
    static $p = [
        'grid' => '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
        'home' => '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
        'image' => '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
        'film' => '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4"/>',
        'package' => '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
        'inbox' => '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
        'sliders' => '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
        'link' => '<path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        'out' => '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
        'check' => '<path d="M20 6 9 17l-5-5"/>',
        'plus' => '<path d="M5 12h14M12 5v14"/>',
        'trash' => '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
        'up' => '<path d="m5 12 7-7 7 7M12 19V5"/>',
        'down' => '<path d="M12 5v14M19 12l-7 7-7-7"/>',
        'upload' => '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
        'download' => '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
        'mail' => '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
        'pencil' => '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
        'lock' => '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        'play' => '<polygon points="6 3 20 12 6 21 6 3"/>',
        'news' => '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
        'book' => '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
        'chart' => '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
        'type' => '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
    ];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' . ($p[$n] ?? '') . '</svg>';
}

/** Product add/edit form. */
function product_form(?array $it = null): void { ?>
    <form method="post" enctype="multipart/form-data" class="grid">
      <?= csrf() ?><input type="hidden" name="action" value="save"><input type="hidden" name="kind" value="products"><input type="hidden" name="id" value="<?= e($it['id'] ?? '') ?>">
      <label class="drop wide" data-pphoto><span class="t"><?= icon('upload') ?>Product photo <?= $it ? '(choose a file only to replace it)' : '' ?></span>
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" <?= $it ? '' : 'required' ?>>
        <span class="hint">A clear photo of the product on a plain background, about 1200 px wide. JPG, PNG or WebP, up to 10 MB.</span>
        <img class="pv-thumb" alt="" hidden><span class="pv-note" hidden></span></label>
      <label class="drop wide"><span class="t"><?= icon('package') ?>3D model (optional) <?= !empty($it['model']) ? '<span class="pill ok">3D model attached</span>' : '' ?></span>
        <input type="file" name="model" accept=".glb,model/gltf-binary">
        <span class="hint">A .glb file (export from Blender, Fusion 360, KiCad 3D viewer, etc.). Visitors get a “View in 3D” button to turn the product. Keep it under 8 MB for fast loading.</span></label>
      <?php if (!empty($it['model'])): ?><label class="switch wide"><input type="checkbox" name="remove_model" value="1">Remove the 3D model</label><?php endif ?>
      <label class="f">Product name<input name="name" maxlength="100" required value="<?= e($it['name'] ?? '') ?>"></label>
      <label class="f">Category<input name="category" maxlength="60" value="<?= e($it['category'] ?? '') ?>" placeholder="e.g. IoT, Smart lighting"></label>
      <label class="f wide">Short description<textarea name="description" rows="3" maxlength="600"><?= e($it['description'] ?? '') ?></textarea></label>
      <div class="wide"><button class="btn primary"><?= icon($it ? 'check' : 'plus') ?><?= $it ? 'Save changes' : 'Add product' ?></button></div>
    </form>
<?php }

/** Article editor used for both lists: kind 'insight' (Engineering Insights) or 'blog' (Blogs). */
function article_form(string $kind, ?array $it = null): void { $blog = $kind === 'blog'; ?>
    <form method="post" enctype="multipart/form-data" class="grid" style="margin-top:12px">
      <?= csrf() ?><input type="hidden" name="action" value="<?= $kind ?>_save"><input type="hidden" name="id" value="<?= e($it['id'] ?? '') ?>">
      <label class="f wide">Heading<input name="title" maxlength="120" required value="<?= e($it['title'] ?? '') ?>" placeholder="<?= $blog ? 'For example: We have a new SMT line' : 'For example: Choosing a stencil thickness for fine-pitch parts' ?>"></label>
      <label class="f">Topic tags (comma separated, up to 3)<input name="tags" maxlength="100" value="<?= e(implode(', ', $it['tags'] ?? [])) ?>" placeholder="<?= $blog ? 'News, Update' : 'SMT, Stencil, Design' ?>"></label>
      <label class="f">Short summary (shown on the card)<input name="summary" maxlength="300" value="<?= e($it['summary'] ?? '') ?>"></label>
      <label class="f wide">Content<textarea name="body" rows="14" required placeholder="Write here.&#10;&#10;## A section heading&#10;A paragraph of text.&#10;&#10;- a bullet&#10;- another bullet"><?= e($it['body'] ?? '') ?></textarea></label>
      <label class="drop wide" data-pphoto><span class="t"><?= icon('upload') ?><?= $blog ? 'Cover picture' : 'Background picture' ?> <?= !empty($it['image']) ? '(choose a file only to replace it)' : '(optional)' ?></span>
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp">
        <span class="hint">1920 × 1080 px (16:9), at least 1280 × 720. <?= $blog ? 'Shown at the top of the card and the post.' : 'It sits behind the heading and on the card. A dark, calm picture works best.' ?></span>
        <img class="pv-thumb" alt="" hidden><span class="pv-note" hidden></span></label>
      <label class="f">If it needs cutting to fit, keep its
        <select name="focus"><option value="c">Centre (default)</option><option value="r">Right side</option><option value="l">Left side</option><option value="t">Top</option><option value="b">Bottom</option></select></label>
      <div style="display:flex;flex-direction:column;gap:12px;justify-content:flex-end">
        <label class="switch"><input type="checkbox" name="publish" value="1" <?= !empty($it) && !empty($it['hidden']) ? '' : 'checked' ?>>Published on the website</label>
        <?php if (!empty($it['image'])): ?><label class="switch"><input type="checkbox" name="remove_image" value="1">Remove the picture</label><?php endif ?>
      </div>
      <div class="wide"><button class="btn primary"><?= icon('check') ?><?= $it ? 'Save changes' : 'Publish' ?></button></div>
    </form>
<?php }

/** One whole tab: how-to card, the add form, and the list of existing items. */
function article_tab(string $kind, array $items): void {
    $blog = $kind === 'blog';
    $noun = $blog ? 'blog post' : 'article'; ?>
    <div class="card"><h2><?= $blog ? 'About Blogs' : 'How Engineering Insights work' ?></h2>
      <div class="tips">
        <?php if ($blog): ?>
          <span class="pill"><?= icon('book') ?>Company news, updates and practical notes</span><span class="pill"><?= icon('image') ?>Cover picture on top (optional)</span><span class="pill"><?= icon('link') ?>Shown at Blogs, next to the posts already there</span>
        <?php else: ?>
          <span class="pill"><?= icon('image') ?>Background picture behind the heading (1920 × 1080 px works best)</span><span class="pill"><?= icon('type') ?>Long technical articles</span><span class="pill"><?= icon('book') ?>Shown at Resources → Engineering Insights</span>
        <?php endif ?>
      </div>
      <p class="hint" style="margin-top:10px">In the content box: <code>## Heading</code> for a section heading, <code>### Subheading</code>, <code>- item</code> for a bullet list, <code>&gt; quote</code> for a highlighted quote. A blank line starts a new paragraph. <?= $blog ? 'Engineering Insights are managed separately in their own tab.' : 'Normal Blogs are managed separately in their own tab.' ?></p></div>
    <details class="card more" style="padding:18px 22px" <?= $items ? '' : 'open' ?>><summary><?= icon('plus') ?>Write a new <?= $noun ?></summary><?php article_form($kind) ?></details>
    <?php if (!$items): ?><div class="card empty"><?= icon('book') ?><br>No <?= $blog ? 'blog posts added here' : 'Engineering Insights' ?> yet.<br><span class="hint"><?= $blog ? 'Posts you add here appear on the Blogs page and the home page, together with the existing ones.' : 'Your first article appears as a picture card with its heading on the website.' ?></span></div>
    <?php else: foreach ($items as $i => $it): ?>
      <article class="card insight-row">
        <div class="insight-thumb"><?php if ($it['image']): ?><img src="<?= e($it['image']) ?>" alt=""><?php endif ?><span class="pill <?= empty($it['hidden']) ? 'ok' : 'warn' ?>"><?= empty($it['hidden']) ? 'Published' : 'Draft (hidden)' ?></span></div>
        <div class="grow" style="min-width:0">
          <p class="muted" style="margin:0"><?= e(date('d M Y', strtotime($it['date']))) ?><?= $it['tags'] ? ' · ' . e(implode(', ', $it['tags'])) : '' ?></p>
          <h3 style="margin:2px 0 6px"><?= e($it['title']) ?></h3>
          <p class="muted" style="margin:0 0 10px"><?= e($it['summary']) ?></p>
          <details class="more"><summary><?= icon('pencil') ?>Edit <?= $noun ?></summary><?php article_form($kind, $it) ?></details>
          <div class="actions" style="margin-top:10px">
            <?php foreach (['up' => ['up', 'Move earlier'], 'down' => ['down', 'Move later']] as $a => [$ic, $t]):
                if (($a === 'up' && $i === 0) || ($a === 'down' && $i === count($items) - 1)) continue; ?>
              <form method="post" style="margin:0"><?= csrf() ?><input type="hidden" name="action" value="<?= $kind ?>_<?= $a ?>"><input type="hidden" name="id" value="<?= e($it['id']) ?>"><button class="btn sm"><?= icon($ic) ?><?= $t ?></button></form>
            <?php endforeach ?>
            <details><summary class="btn sm danger"><?= icon('trash') ?>Delete</summary>
              <form method="post" style="margin-top:8px"><?= csrf() ?><input type="hidden" name="action" value="<?= $kind ?>_delete"><input type="hidden" name="id" value="<?= e($it['id']) ?>"><button class="btn sm danger">Yes, delete</button></form></details>
          </div>
        </div>
      </article>
    <?php endforeach; endif;
}

$new7 = 0;
$subs = read_json('submissions');
foreach ($subs as $s) if (strtotime($s['time']) > time() - 7 * 86400) $new7++;
$set = read_json('settings');
$built = builtin_slides();
$ov = $content['builtin'] ?? [];
$titles = ['overview' => 'Overview', 'banners' => 'Home banners', 'video' => 'Home video', 'services' => 'Service images', 'products' => 'Products', 'blogs' => 'Blogs', 'insights' => 'Engineering Insights', 'enquiries' => 'Enquiries', 'visitors' => 'Visitors & Consent', 'settings' => 'Settings'];
$navIcons = ['overview' => 'home', 'banners' => 'image', 'video' => 'film', 'services' => 'grid', 'products' => 'package', 'blogs' => 'news', 'insights' => 'book', 'enquiries' => 'inbox', 'visitors' => 'chart', 'settings' => 'sliders'];
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title><?= $authed ? e($titles[$tab]) . ' · ' : '' ?>Nanofab Dashboard</title>
<link rel="stylesheet" href="admin.css?v=14">
<script src="admin.js?v=5" defer></script>
</head>
<body>
<?php if ($msg): ?><div class="toast <?= $msg[1] ? '' : 'bad' ?>" role="status"><?= icon($msg[1] ? 'check' : 'lock') ?><span><?= e($msg[0]) ?><?php if (!empty($msg[2])): ?><br><a class="toast-link" href="<?= e($msg[2]) ?>" target="_blank" rel="noopener">See it on your website <?= icon('link') ?></a><?php endif ?></span></div><?php endif ?>

<?php if (!$cfg || !$admin || !$authed): ?>
<div class="auth"><div>
  <div class="box">
    <div class="wordmark">nano<b>Fab</b></div>
    <?php if (!$cfg): ?>
      <h1>One step before you start</h1>
      <p class="muted">In the Bluehost File Manager, open the <code>private</code> folder, copy <code>config.sample.php</code> to <code>config.php</code>, set your own <code>setup_key</code>, then reload this page.</p>
    <?php elseif (!$admin): ?>
      <h1>Welcome. Create your password</h1>
      <p class="muted">This is a one-time setup for your website dashboard.</p>
      <form method="post"><?= csrf() ?><input type="hidden" name="action" value="setup">
        <label class="f">Setup key<input type="password" name="setup_key" required><small>The key you wrote in <code>private/config.php</code>.</small></label>
        <label class="f">New password<input type="password" name="password" minlength="10" required autocomplete="new-password"><small>At least 10 characters.</small></label>
        <label class="f">Repeat password<input type="password" name="password2" minlength="10" required autocomplete="new-password"></label>
        <button class="btn primary"><?= icon('lock') ?>Create password</button></form>
    <?php else: ?>
      <h1>Sign in</h1>
      <p class="muted">Manage your banners, video, products and enquiries.</p>
      <form method="post"><?= csrf() ?><input type="hidden" name="action" value="login">
        <label class="f">Password<input type="password" name="password" required autofocus autocomplete="current-password"></label>
        <button class="btn primary"><?= icon('lock') ?>Sign in</button></form>
    <?php endif ?>
  </div>
  <p class="foot">Nanofab Innovations · Website dashboard</p>
</div></div>

<?php else: ?>
<div class="shell">
  <aside class="side">
    <div class="brand"><div class="wordmark">nano<b>Fab</b></div><small>Website dashboard</small></div>
    <nav aria-label="Dashboard">
      <?php foreach ($titles as $k => $label): ?>
        <a class="<?= $tab === $k ? 'on' : '' ?>" href="?tab=<?= $k ?>"><?= icon($navIcons[$k]) ?><?= e($label) ?><?php if ($k === 'enquiries' && $new7): ?><span class="count" title="Received in the last 7 days"><?= $new7 ?></span><?php endif ?></a>
      <?php endforeach ?>
    </nav>
    <div class="foot">
      <a href="/" target="_blank" rel="noopener"><?= icon('link') ?>View website</a>
      <p class="site-note">Controls the website at <strong><?= e($_SERVER['HTTP_HOST'] ?? '') ?></strong></p>
      <form method="post"><?= csrf() ?><input type="hidden" name="action" value="logout"><button><?= icon('out') ?>Sign out</button></form>
    </div>
  </aside>

  <main class="main"><div class="page">
  <div class="page-head">
    <div><h1><?= e($titles[$tab]) ?></h1>
    <p><?= [
        'overview' => 'Everything about your website at a glance.',
        'banners' => 'The five banners at the top of your home page: change each one’s photo, add a background video, edit its words or hide it.',
        'video' => 'The “See how we build” video section further down the home page.',
        'services' => 'One picture for each service on the Services page. Services without a picture show the built-in artwork.',
        'products' => 'Products shown on the Products page of your website.',
        'blogs' => 'Normal blog posts: company news, updates and practical notes. Separate from Engineering Insights.',
        'insights' => 'Engineering Insights: long technical articles shown as picture cards, separate from the normal Blogs.',
        'enquiries' => 'Messages and visitor emails sent through your website.',
        'visitors' => 'How many people visit, and the cookie choices they made. Counts include only visitors who allowed Analytics cookies.',
        'settings' => 'Where enquiry emails go, and your dashboard password.',
    ][$tab] ?></p></div>
  </div>

  <?php if ($tab === 'overview'):
      $liveBanners = count(array_filter($built, fn($b) => empty(($ov[$b['id']] ?? [])['hidden'])));
      $products = $content['products'] ?? [];
      $vid = $content['video'] ?? [];
      $custom = count(array_filter($built, fn($b) => !empty(($ov[$b['id']] ?? [])['image'])));
  ?>
    <div class="card hero-card">
      <h2>Welcome back</h2>
      <p>Change a banner photo, add a video or check new enquiries. Every change shows on your website straight away.</p>
      <div class="acts"><a class="btn primary" href="?tab=banners"><?= icon('image') ?>Edit home banners</a><a class="btn" href="?tab=video"><?= icon('film') ?>Home video</a><a class="btn" href="/" target="_blank" rel="noopener"><?= icon('link') ?>Open website</a></div>
    </div>
    <div class="stats">
      <div class="stat"><span class="ico"><?= icon('inbox') ?></span><div><b><?= $new7 ?></b><span>New enquiries (7 days)</span></div></div>
      <div class="stat"><span class="ico"><?= icon('image') ?></span><div><b><?= $liveBanners ?> / <?= count($built) ?></b><span>Banners live</span></div></div>
      <div class="stat"><span class="ico"><?= icon('film') ?></span><div><b><?= !empty($vid['file']) && empty($vid['hidden']) ? 'On' : 'Off' ?></b><span>Home video</span></div></div>
      <div class="stat"><span class="ico"><?= icon('package') ?></span><div><b><?= count($products) ?></b><span>Products</span></div></div>
    </div>
    <div class="two">
      <div class="card"><h2>Get your site ready</h2><p class="muted">A quick checklist to finish setting up.</p>
        <ul class="check">
          <?php foreach ([
              [!empty($set['notify_email']), 'Choose where enquiry emails are sent', 'settings'],
              [$custom > 0, 'Upload your own banner photos', 'banners'],
              [!empty($vid['file']), 'Add your video to the home page', 'video'],
              [count($products) > 0, 'Add your first product', 'products'],
          ] as [$done, $label, $to]): ?>
            <li class="<?= $done ? 'done' : '' ?>"><span class="dot"><?= icon('check') ?></span><?= e($label) ?><?php if (!$done): ?><a href="?tab=<?= $to ?>">Do it</a><?php endif ?></li>
          <?php endforeach ?>
        </ul>
      </div>
      <div class="card"><h2>Latest enquiries</h2>
        <?php if (!$subs): ?><p class="muted">Nothing yet. New messages from your Contact and BOM forms appear here.</p>
        <?php else: ?><div class="rows"><?php foreach (array_slice($subs, 0, 5) as $s): $f = $s['fields']; $nm = trim(($f['name'] ?? '') ?: ($f['email'] ?? 'Visitor')); ?>
          <a class="row" href="?tab=enquiries"><span class="avatar"><?= e(mb_strtoupper(mb_substr($nm, 0, 1))) ?></span><span><strong><?= e($nm) ?></strong><br><span class="muted"><?= e($s['form']) ?> · <?= e(date('d M, H:i', strtotime($s['time']))) ?></span></span></a>
        <?php endforeach ?></div><?php endif ?>
      </div>
    </div>

  <?php elseif ($tab === 'banners'): ?>
    <div class="card"><h2>Before you upload</h2>
      <div class="tips">
        <span class="pill"><?= icon('image') ?>Photo: 1920 × 1080 px (16:9), min 1280 × 720</span>
        <span class="pill"><?= icon('type') ?>No text or logos inside the photo</span>
        <span class="pill"><?= icon('pencil') ?>Subject on the right half</span>
        <span class="pill"><?= icon('film') ?>Video: MP4 H.264, 1280 × 720, under 6 MB, no sound needed</span>
      </div>
      <p class="hint" style="margin-top:10px">Photos are cropped to 16:9 and resized for you. Background videos play quietly on desktop screens only; phones show the photo.</p>
    </div>
    <?php foreach ($built as $b):
        $s = $ov[$b['id']] ?? [];
        $photo = $s['image'] ?? ''; $shown = $photo ?: ($b['photo'] ?? '');
        $ownVideo = $s['video'] ?? ''; $builtinVideo = $b['video'] ?? '';
        $hasVideo = $ownVideo || ($builtinVideo && empty($s['videoOff']));
        $title = $s['title'] ?? $b['title']; $accent = $s['accent'] ?? $b['accent']; $bullets = $s['bullets'] ?? $b['bullets'];
        $btn = $s['buttonLabel'] ?? $b['button']; $lnk = $s['buttonLink'] ?? $b['link'];
        $hidden = !empty($s['hidden']); $textChanged = array_intersect_key($s, array_flip(['title', 'accent', 'bullets', 'buttonLabel', 'buttonLink']));
    ?>
    <article class="card banner" data-banner>
      <div>
        <div class="preview <?= $hidden ? 'off' : '' ?> <?= !empty($s['full']) ? 'full' : '' ?>">
          <?php if ($shown): ?><img src="<?= e($shown) ?>" alt=""><?php endif ?>
          <div class="txt"><?= e($title) ?><span><?= e($accent) ?></span></div>
          <div class="tags"><span class="pill">Banner <?= (int) $b['n'] ?> of <?= count($built) ?></span>
            <span class="pill <?= $photo ? 'ok' : '' ?>"><?= $photo ? 'Your photo' : ($shown ? 'Original photo' : 'Original artwork') ?></span>
            <?php if ($hasVideo): ?><span class="pill ok"><?= icon('play') ?><?= $ownVideo ? 'Your video' : 'Video' ?></span><?php endif ?>
            <span class="pill warn pv-tag" hidden>Preview · not saved yet</span></div>
        </div>
        <p class="pv-note" hidden></p>
        <?php if ($ownVideo): ?><p class="hint" style="margin-top:10px"><?= icon('film') ?> Your video plays behind this banner on desktop screens.</p><?php endif ?>
      </div>

      <form method="post" enctype="multipart/form-data" class="stack">
        <?= csrf() ?><input type="hidden" name="action" value="builtin_slide"><input type="hidden" name="id" value="<?= e($b['id']) ?>">
        <div><span class="kicker">Banner <?= (int) $b['n'] ?></span><h3><?= e(trim($title . ' ' . $accent)) ?></h3></div>

        <div class="sec-title"><?= icon('image') ?>Photo</div>
        <label class="drop"><span class="t"><?= icon('upload') ?>Replace the photo behind this headline</span>
          <input type="file" name="image" accept="image/jpeg,image/png,image/webp">
          <span class="hint">Choose a file only if you want to change it. 1920 × 1080 px, no text inside the photo.</span></label>
        <label class="switch full-switch"><input type="checkbox" name="full" value="1" <?= !empty($s['full']) ? 'checked' : '' ?>>My picture is a finished banner (it already has its own words): show it as the whole banner</label>
        <p class="hint" style="margin-top:-6px">Use this when your picture was designed with headline text inside it. The headline, bullets and button are hidden and your picture fills the banner exactly as it is.</p>
        <label class="switch"><input type="checkbox" name="full_cta" value="1" <?= !empty($s['fullCta']) ? 'checked' : '' ?>>Still show the button on top of my picture</label>
        <label class="f">Which part of the photo to keep
          <select name="focus">
            <option value="c">Centre (default)</option><option value="r">Right side</option><option value="l">Left side</option><option value="t">Top</option><option value="b">Bottom</option>
            <option value="tr">Top right</option><option value="tl">Top left</option><option value="br">Bottom right</option><option value="bl">Bottom left</option>
          </select>
          <small>Only matters if the photo isn’t already 16:9. Wide photos lose some of their left or right edge; square or tall photos lose some top or bottom. Pick the side where your subject is so it isn’t cut off.</small></label>

        <div class="sec-title"><?= icon('film') ?>Background video (optional)</div>
        <label class="drop"><span class="t"><?= icon('upload') ?><?= $ownVideo ? 'Replace your video' : 'Add a video behind this banner' ?></span>
          <input type="file" name="video" accept="video/mp4,video/webm">
          <span class="hint">MP4 or WebM, landscape. Short loops (10–20 seconds) work best. It plays muted and only on desktop screens.</span></label>
        <?php if ($builtinVideo && !$ownVideo): ?>
          <input type="hidden" name="video_present" value="1">
          <label class="switch"><input type="checkbox" name="video_on" value="1" <?= empty($s['videoOff']) ? 'checked' : '' ?>>Play the built-in video behind this banner</label>
        <?php endif ?>

        <details class="more"><summary><?= icon('type') ?>Edit the words on this banner<?= $textChanged ? ' <span class="pill warn">Edited</span>' : '' ?></summary>
          <div class="grid">
            <label class="f">Headline<input name="title" maxlength="80" value="<?= e($title) ?>"></label>
            <label class="f">Second line (green)<input name="accent" maxlength="80" value="<?= e($accent) ?>"></label>
            <label class="f wide">Bullet points (one per line, up to 4)<textarea name="bullets" rows="4"><?= e(implode("\n", $bullets)) ?></textarea></label>
            <label class="f">Button text<input name="buttonLabel" maxlength="40" value="<?= e($btn) ?>"></label>
            <label class="f">Button link<input name="buttonLink" maxlength="300" value="<?= e($lnk) ?>"><small>For example /services or https://…</small></label>
          </div>
        </details>

        <div class="actions">
          <label class="switch"><input type="checkbox" name="show" value="1" <?= $hidden ? '' : 'checked' ?>>Show on website</label>
          <span style="flex:1"></span>
          <?php if ($photo): ?><button class="btn sm" name="op" value="reset_photo" formnovalidate><?= icon('image') ?>Restore original photo</button><?php endif ?>
          <?php if ($ownVideo): ?><button class="btn sm danger" name="op" value="remove_video" formnovalidate><?= icon('trash') ?>Remove my video</button><?php endif ?>
          <?php if ($textChanged): ?><button class="btn sm" name="op" value="reset_text" formnovalidate>Restore original words</button><?php endif ?>
          <button class="btn primary" name="op" value="save"><?= icon('check') ?>Save Banner <?= (int) $b['n'] ?></button>
        </div>
      </form>
    </article>
    <?php endforeach ?>

  <?php elseif ($tab === 'video'): $v = $content['video'] ?? []; ?>
    <div class="two" style="grid-template-columns:1fr 1fr" data-vsection>
      <div class="card"><h2>Preview</h2>
        <div data-vslot>
        <?php if (!empty($v['file'])): ?>
          <video src="<?= e($v['file']) ?>" controls preload="metadata" style="width:100%;border-radius:14px;background:#000;margin-top:12px"></video>
          <p style="margin-top:12px"><span class="pill <?= empty($v['hidden']) ? 'ok' : 'warn' ?>"><?= empty($v['hidden']) ? 'Live on the home page' : 'Hidden: the built-in showreel is shown' ?></span></p>
        <?php else: ?>
          <div class="empty"><?= icon('film') ?><br>No video added yet.<br><span class="hint">The built-in showreel is showing on your home page.</span></div>
        <?php endif ?>
        </div>
        <p class="pv-note" hidden></p>
        <div class="tips"><span class="pill">MP4 (H.264) or WebM</span><span class="pill">16:9, under 40 MB</span><span class="pill">Never plays with sound by itself</span></div>
        <?php if (!empty($v['file'])): ?>
          <details style="margin-top:16px"><summary style="color:var(--danger)"><?= icon('trash') ?>Remove this video</summary>
            <form method="post" style="margin-top:12px"><?= csrf() ?><input type="hidden" name="action" value="video_delete"><button class="btn danger">Yes, remove it</button></form></details>
        <?php endif ?>
      </div>
      <div class="card"><h2>Details</h2><p class="muted">What visitors read next to the video.</p>
        <form method="post" enctype="multipart/form-data" class="stack" style="margin-top:14px">
          <?= csrf() ?><input type="hidden" name="action" value="video_save">
          <label class="drop"><span class="t"><?= icon('upload') ?><?= !empty($v['file']) ? 'Replace the video file' : 'Choose your video' ?></span>
            <input type="file" name="video" accept="video/mp4,video/webm" <?= empty($v['file']) ? 'required' : '' ?>></label>
          <div class="grid">
            <label class="f">Small label above the heading<input name="label" maxlength="50" value="<?= e($v['label'] ?? 'See how we build') ?>"></label>
            <label class="f">Button text<input name="button" maxlength="40" value="<?= e($v['button'] ?? 'Watch the video') ?>"></label>
          </div>
          <label class="f">Heading<input name="title" maxlength="100" required value="<?= e($v['title'] ?? '') ?>" placeholder="For example: Engineering you can see."></label>
          <label class="f">Text about the video<textarea name="text" rows="6" maxlength="1500" placeholder="Describe what the video shows. A blank line starts a new paragraph."><?= e($v['text'] ?? '') ?></textarea></label>
          <label class="switch"><input type="checkbox" name="show" value="1" <?= empty($v['hidden']) ? 'checked' : '' ?>>Use this video instead of the built-in showreel</label>
          <div><button class="btn primary"><?= icon('check') ?>Save video</button></div>
        </form>
      </div>
    </div>

  <?php elseif ($tab === 'services'): $svc = $content['services'] ?? []; ?>
    <div class="svc-grid">
      <?php $n = 0; foreach (SERVICE_IMAGES as $sid => [$name, $rw, $rh, $minW, $minH]): $n++; $img = $svc[$sid] ?? ''; ?>
        <article class="card svc-card" data-svc data-ratio="<?= $rw / $rh ?>" data-min="<?= $minW ?>x<?= $minH ?>">
          <div class="svc-head"><span class="kicker">Service <?= sprintf('%02d', $n) ?></span><span class="pill <?= $img ? 'ok' : '' ?>"><?= $img ? 'Your picture' : 'Built-in artwork' ?></span></div>
          <h2><?= e($name) ?></h2>
          <div class="svc-shot" style="aspect-ratio:<?= $rw ?>/<?= $rh ?>">
            <?php if ($img): ?><img src="<?= e($img) ?>" alt=""><?php else: ?><img alt="" hidden><span class="svc-empty"><?= icon('image') ?>No picture yet</span><?php endif ?>
          </div>
          <p class="pv-note" hidden></p>
          <form method="post" enctype="multipart/form-data" class="stack">
            <?= csrf() ?><input type="hidden" name="action" value="service_save"><input type="hidden" name="id" value="<?= e($sid) ?>">
            <label class="drop"><span class="t"><?= icon('upload') ?><?= $img ? 'Replace the picture' : 'Choose a picture' ?></span>
              <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required>
              <span class="hint">JPG, PNG or WebP, at least <?= $minW ?> × <?= $minH ?> px (<?= $rw ?>:<?= $rh ?>), up to 10 MB.</span></label>
            <label class="f">Which part to keep if it is cropped
              <select name="focus"><option value="c">Centre</option><option value="t">Top</option><option value="b">Bottom</option><option value="l">Left side</option><option value="r">Right side</option></select></label>
            <div><button class="btn primary"><?= icon('check') ?>Save picture</button></div>
          </form>
          <?php if ($img): ?>
            <form method="post" style="margin-top:10px"><?= csrf() ?><input type="hidden" name="action" value="service_remove"><input type="hidden" name="id" value="<?= e($sid) ?>"><button class="btn sm danger"><?= icon('trash') ?>Remove picture</button></form>
          <?php endif ?>
        </article>
      <?php endforeach ?>
    </div>

  <?php elseif ($tab === 'products'): $products = array_values($content['products'] ?? []); ?>
    <details class="card more" style="padding:18px 22px" <?= $products ? '' : 'open' ?>><summary><?= icon('plus') ?>Add a product</summary><?php product_form() ?></details>
    <?php if (!$products): ?>
      <div class="card empty"><?= icon('package') ?><br>No products yet.<br><span class="hint">Add your first product above. It appears on the Products page.</span></div>
    <?php else: ?><div class="pgrid">
      <?php foreach ($products as $i => $it): ?>
        <article class="card pcard">
          <img src="<?= e($it['image']) ?>" alt="">
          <div class="b">
            <div><?php if ($it['category']): ?><span class="pill"><?= e($it['category']) ?></span><?php endif ?><h3 style="margin-top:6px"><?= e($it['name']) ?></h3></div>
            <details class="more"><summary><?= icon('pencil') ?>Edit</summary><?php product_form($it) ?></details>
            <div class="tools">
              <?php foreach (['up' => 'Move earlier', 'down' => 'Move later'] as $a => $t):
                  if (($a === 'up' && $i === 0) || ($a === 'down' && $i === count($products) - 1)) continue; ?>
                <form method="post"><?= csrf() ?><input type="hidden" name="action" value="<?= $a ?>"><input type="hidden" name="kind" value="products"><input type="hidden" name="id" value="<?= e($it['id']) ?>"><button class="btn sm" title="<?= $t ?>"><?= icon($a) ?><?= $t ?></button></form>
              <?php endforeach ?>
              <details><summary class="btn sm danger"><?= icon('trash') ?>Delete</summary>
                <form method="post" style="margin-top:8px"><?= csrf() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="kind" value="products"><input type="hidden" name="id" value="<?= e($it['id']) ?>"><button class="btn sm danger">Yes, delete</button></form></details>
            </div>
          </div>
        </article>
      <?php endforeach ?></div>
    <?php endif ?>

  <?php elseif ($tab === 'blogs'): article_tab('blog', array_values($content['blogs'] ?? [])); ?>
  <?php elseif ($tab === 'insights'): article_tab('insight', array_values($content['insights'] ?? [])); ?>

  <?php elseif ($tab === 'visitors'):
      $visits = read_json('visits'); $consents = read_json('consents');
      $today = gmdate('Y-m-d');
      $range = function (int $days) use ($visits) {
          $views = 0; $who = [];
          for ($i = 0; $i < $days; $i++) { $d = $visits[gmdate('Y-m-d', time() - $i * 86400)] ?? null; if (!$d) continue; $views += $d['views']; foreach ($d['visitors'] as $w) $who[$w] = 1; }
          return [count($who), $views];
      };
      [$u1, $v1] = $range(1); [$u7, $v7] = $range(7); [$u30, $v30] = $range(30);
      $series = []; $max = 1; $pages = [];
      for ($i = 29; $i >= 0; $i--) {
          $k = gmdate('Y-m-d', time() - $i * 86400); $d = $visits[$k] ?? null;
          $series[$k] = $d ? count($d['visitors']) : 0; $max = max($max, $series[$k]);
          if ($d) foreach ($d['pages'] as $pg => $n) $pages[$pg] = ($pages[$pg] ?? 0) + $n;
      }
      arsort($pages); $pages = array_slice($pages, 0, 8, true);
      // the latest choice of each visitor counts as their current choice
      $latest = []; foreach (array_reverse($consents) as $c) $latest[$c['visitor']] = $c;
      $nv = count($latest); $by = ['accept_all' => 0, 'reject_all' => 0, 'custom' => 0]; $cat = ['analytics' => 0, 'functional' => 0, 'marketing' => 0];
      foreach ($latest as $c) { $by[$c['method']] = ($by[$c['method']] ?? 0) + 1; foreach ($cat as $k => $_) if (!empty($c['choices'][$k])) $cat[$k]++; }
      $pct = fn(int $n) => $nv ? round($n * 100 / $nv) : 0;
  ?>
    <div class="stats">
      <div class="stat"><span class="ico"><?= icon('chart') ?></span><div><b><?= $u1 ?></b><span>Visitors today</span></div></div>
      <div class="stat"><span class="ico"><?= icon('chart') ?></span><div><b><?= $u7 ?></b><span>Visitors, 7 days</span></div></div>
      <div class="stat"><span class="ico"><?= icon('chart') ?></span><div><b><?= $u30 ?></b><span>Visitors, 30 days</span></div></div>
      <div class="stat"><span class="ico"><?= icon('link') ?></span><div><b><?= $v30 ?></b><span>Page views, 30 days</span></div></div>
    </div>
    <div class="card"><h2>Visitors per day (last 30 days)</h2>
      <div class="bars" role="img" aria-label="Unique visitors per day for the last 30 days">
        <?php foreach ($series as $k => $n): ?><span class="bar" title="<?= e(date('d M', strtotime($k))) ?>: <?= $n ?>"><i style="height:<?= max(2, (int) round($n * 100 / $max)) ?>%"></i></span><?php endforeach ?>
      </div>
      <p class="hint">Unique visitors who allowed Analytics cookies. Visitors who rejected them are not counted, so real traffic is higher than shown. Times are UTC.</p>
    </div>
    <div class="two">
      <div class="card"><h2>Most visited pages (30 days)</h2>
        <?php if (!$pages): ?><p class="muted">No visits recorded yet.</p><?php else: ?>
        <table class="tbl"><?php foreach ($pages as $pg => $n): ?><tr><td><?= e($pg) ?></td><td class="num"><?= $n ?></td></tr><?php endforeach ?></table><?php endif ?>
      </div>
      <div class="card"><h2>Cookie choices</h2>
        <?php if (!$nv): ?><p class="muted">No cookie choices recorded yet.</p><?php else: ?>
        <p class="muted"><?= $nv ?> visitor<?= $nv === 1 ? '' : 's' ?> have made a choice (their latest choice is counted).</p>
        <table class="tbl">
          <tr><td>Accept All</td><td class="num"><?= $by['accept_all'] ?> (<?= $pct($by['accept_all']) ?>%)</td></tr>
          <tr><td>Reject All</td><td class="num"><?= $by['reject_all'] ?> (<?= $pct($by['reject_all']) ?>%)</td></tr>
          <tr><td>Customized</td><td class="num"><?= $by['custom'] ?> (<?= $pct($by['custom']) ?>%)</td></tr>
          <tr><td colspan="2" class="sub">Allowed per category</td></tr>
          <?php foreach ($cat as $k => $n): ?><tr><td><?= e(ucfirst($k)) ?></td><td class="num"><?= $n ?> (<?= $pct($n) ?>%)</td></tr><?php endforeach ?>
        </table><?php endif ?>
      </div>
    </div>
    <div class="card"><h2>Consent log</h2>
      <p class="muted">Every time a visitor saves their cookie choices, with the time and policy version, as proof of consent.<?= $consents ? ' ' . count($consents) . ' records.' : '' ?></p>
      <?php if ($consents): ?>
        <p style="margin:12px 0"><a class="btn sm" href="?export=consents"><?= icon('download') ?>Download the log (CSV)</a></p>
        <div class="scroll"><table class="tbl log">
          <tr><th>Time (UTC)</th><th>Choice</th><th>Analytics</th><th>Functional</th><th>Marketing</th><th>Version</th><th>Account email</th></tr>
          <?php foreach (array_slice($consents, 0, 100) as $c): $ch = $c['choices'] ?? []; ?>
            <tr><td><?= e(date('d M Y, H:i', strtotime($c['time']))) ?></td>
              <td><span class="pill"><?= e(['accept_all' => 'Accept All', 'reject_all' => 'Reject All', 'custom' => 'Customized'][$c['method']] ?? $c['method']) ?></span></td>
              <?php foreach (['analytics', 'functional', 'marketing'] as $k): ?><td><span class="pill <?= !empty($ch[$k]) ? 'ok' : '' ?>"><?= !empty($ch[$k]) ? 'Yes' : 'No' ?></span></td><?php endforeach ?>
              <td><?= e($c['version']) ?></td><td><?= e($c['account_email'] ?? '') ?: '<span class="muted">anonymous</span>' ?></td></tr>
          <?php endforeach ?>
        </table></div>
      <?php endif ?>
    </div>

  <?php elseif ($tab === 'enquiries'): ?>
    <?php if (!$subs): ?>
      <div class="card empty"><?= icon('inbox') ?><br><strong>No enquiries yet</strong><br><span class="hint">Messages from your Contact form, BOM uploads and visitor emails will appear here.</span></div>
    <?php else: ?>
      <p style="margin:-8px 0 18px"><a class="btn" href="?export=1"><?= icon('download') ?>Download all as a spreadsheet (CSV)</a> <span class="muted">&nbsp;<?= count($subs) ?> total</span></p>
      <?php foreach (array_slice($subs, 0, 200) as $s): $f = $s['fields']; $nm = trim(($f['name'] ?? '') ?: ($f['email'] ?? 'Visitor')); ?>
        <article class="card enq">
          <div class="enq-head"><span class="avatar"><?= e(mb_strtoupper(mb_substr($nm, 0, 1))) ?></span>
            <div style="min-width:0"><strong><?= e($nm) ?></strong><br><span class="muted"><?= e(date('d M Y, H:i', strtotime($s['time']))) ?> UTC</span></div>
            <span style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap"><span class="pill"><?= e($s['form']) ?></span><?php if ($s['emailed']): ?><span class="pill ok"><?= icon('mail') ?>Emailed to you</span><?php endif ?></span></div>
          <dl><?php foreach ($f as $k => $val): ?><dt><?= e(ucfirst(str_replace('_', ' ', $k))) ?></dt><dd><?= e($val) ?></dd><?php endforeach ?></dl>
          <div class="actions" style="margin-top:14px">
            <?php if (!empty($s['file'])): ?><a class="btn sm" href="?download=<?= e($s['id']) ?>"><?= icon('download') ?><?= e($s['file']['name']) ?></a><span class="hint">Treat attachments from strangers with care.</span><?php endif ?>
            <span style="flex:1"></span>
            <details><summary class="btn sm danger"><?= icon('trash') ?>Delete</summary>
              <form method="post" style="margin-top:8px"><?= csrf() ?><input type="hidden" name="action" value="delete_enquiry"><input type="hidden" name="id" value="<?= e($s['id']) ?>"><button class="btn sm danger">Yes, delete</button></form></details>
          </div>
        </article>
      <?php endforeach ?>
    <?php endif ?>

  <?php else: ?>
    <div class="two" style="grid-template-columns:1fr 1fr">
      <div class="card"><h2><?= icon('mail') ?> Email notifications</h2><p class="muted">Get an email whenever someone sends an enquiry or leaves their email.</p>
        <form method="post" class="stack" style="margin-top:14px"><?= csrf() ?><input type="hidden" name="action" value="settings">
          <label class="f">Send enquiries and visitor emails to<input type="email" name="notify_email" multiple value="<?= e($set['notify_email'] ?? '') ?>" placeholder="you@yourdomain.com, colleague@yourdomain.com"><small>Separate several addresses with commas. Leave empty to only store them here in the dashboard.</small></label>
          <div><button class="btn primary"><?= icon('check') ?>Save</button></div></form>
      </div>
      <div class="card"><h2><?= icon('lock') ?> Change password</h2><p class="muted">Use at least 10 characters.</p>
        <form method="post" class="stack" style="margin-top:14px"><?= csrf() ?><input type="hidden" name="action" value="password">
          <label class="f">Current password<input type="password" name="current" required autocomplete="current-password"></label>
          <div class="grid"><label class="f">New password<input type="password" name="password" minlength="10" required autocomplete="new-password"></label>
          <label class="f">Repeat new password<input type="password" name="password2" minlength="10" required autocomplete="new-password"></label></div>
          <div><button class="btn primary"><?= icon('check') ?>Change password</button></div></form>
      </div>
    </div>
  <?php endif ?>
  </div></main>
</div>
<?php endif ?>
</body>
</html>

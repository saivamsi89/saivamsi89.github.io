import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
// Every page listed in the sitemap.
const routes = [...readFileSync(join(dist, 'sitemap-0.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

test.describe('every page', () => {
  for (const route of routes) {
    test(`${route} loads cleanly`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Nanofab Innovations/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
      // Images must have alt text (empty alt allowed for decorative images).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      expect(errors).toEqual([]);
    });
  }
});

test('unknown URL shows the 404 page', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('doesn’t lead anywhere')).toBeVisible();
});

test('content is never left hidden if the reveal script fails', async ({ page }) => {
  // Simulate a browser where the reveal animation script breaks.
  await page.addInitScript(() => { (window as any).IntersectionObserver = undefined; });
  await page.goto('/');
  await page.waitForTimeout(3300); // safety net fires at 3s
  expect(await page.locator('[data-reveal]').count()).toBeGreaterThan(0);
  expect(await page.locator('[data-reveal]:not(.is-visible)').count()).toBe(0);
});

test('all internal links in the build resolve', () => {
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
  walk(dist);
  const broken = new Set<string>();
  for (const f of files) {
    for (const [, href] of readFileSync(f, 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const p = join(dist, href);
      if (![p, join(p, 'index.html'), p + '.html'].some((c) => existsSync(c) && statSync(c).isFile())) broken.add(`${href} (in ${f.replace(dist, '')})`);
    }
  }
  expect([...broken]).toEqual([]);
});

test.describe('contact form', () => {
  test('blocks empty submission and flags fields', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await expect(page.locator('.form-status')).toContainText('required fields');
    await expect(page.locator('input[name=name]')).toHaveAttribute('aria-invalid', 'true');
  });

  test('pre-fills service and product from the URL', async ({ page }) => {
    await page.goto('/contact?service=Products%20%26%20Quotation&product=Widget');
    await expect(page.locator('select[name=service]')).toHaveValue('Products & Quotation');
    await expect(page.locator('textarea[name=message]')).toHaveValue(/Widget/);
  });

  test('valid submission without an endpoint shows the not-connected notice', async ({ page }) => {
    await page.goto('/contact');
    await page.fill('input[name=name]', 'Test User');
    await page.fill('input[name=email]', 'test@example.com');
    await page.fill('input[name=country]', 'India');
    await page.selectOption('select[name=service]', { index: 1 });
    await page.fill('textarea[name=message]', 'Testing');
    await page.check('input[name=consent]');
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await expect(page.locator('.form-status')).toContainText(/not connected|received/);
  });

  test('rejects files over 10 MB', async ({ page }) => {
    await page.goto('/contact');
    await page.fill('input[name=name]', 'Test User');
    await page.fill('input[name=email]', 'test@example.com');
    await page.fill('input[name=country]', 'India');
    await page.selectOption('select[name=service]', { index: 1 });
    await page.fill('textarea[name=message]', 'Testing');
    await page.check('input[name=consent]');
    await page.setInputFiles('input[type=file]', { name: 'big.zip', mimeType: 'application/zip', buffer: Buffer.alloc(11 * 1024 * 1024) });
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await expect(page.locator('.form-status')).toContainText('larger than 10 MB');
  });
});

test('BOM upload requires a file', async ({ page }) => {
  await page.goto('/resources/bom-upload');
  await page.fill('#bom-name', 'Test User');
  await page.fill('#bom-email', 'test@example.com');
  await page.fill('#bom-country', 'India');
  await page.selectOption('#bom-qty', { index: 1 });
  await page.check('form.enquiry-form input[name=consent]');
  await page.getByRole('button', { name: 'Submit BOM for Quotation' }).click();
  await expect(page.locator('.form-status')).toContainText('required fields');
});

test('theme follows the device; header has no theme switch or project button', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#theme-toggle')).toHaveCount(0);
  await expect(page.locator('#site-header a', { hasText: 'Start Your Project' })).toHaveCount(0);
});

test('mobile menu opens and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
});

test('legal pages show company-detail placeholders until filled', async ({ page }) => {
  await page.goto('/privacy-policy');
  await expect(page.getByRole('heading', { name: /Grievance Officer/ })).toBeVisible();
});

test.describe('home scroll story', () => {
  test('stage explorer: no long scroll, a click picks a stage and keeps it', async ({ page, isMobile }) => {
    test.setTimeout(90000);
    await page.goto('/?storyms=600');
    const story = page.locator('#story');
    await expect(story).toHaveClass(/is-live/);
    const h = (await story.boundingBox())!.height, vh = page.viewportSize()!.height;
    expect(h, 'the section keeps a normal page length (no scroll-jacking)').toBeLessThan(vh * 1.9);
    await story.scrollIntoViewIfNeeded();
    if (isMobile) {
      // touch screens: nothing moves by itself, so a tap always lands on the stage the visitor sees
      await page.waitForTimeout(1800);
      await expect(story).toHaveAttribute('data-stage', '0');
    } else {
      // plays by itself while on screen
      await expect.poll(async () => Number(await story.getAttribute('data-stage')), { timeout: 15000 }).toBeGreaterThan(0);
    }
    // clicking a stage shows it and keeps it
    await page.locator('[data-jump="3"]').click();
    await expect(story).toHaveAttribute('data-stage', '3');
    await expect(page.locator('.story-step[data-step="3"]')).toHaveClass(/on/);
    await expect(page.locator('[data-jump="3"]')).toHaveAttribute('aria-expanded', 'true');
    await page.waitForTimeout(1800);
    await expect(story).toHaveAttribute('data-stage', '3'); // picked stages are not taken away from the visitor
    for (const i of [5, 0, 2]) { await page.locator(`[data-jump="${i}"]`).click(); await expect(story).toHaveAttribute('data-stage', String(i)); }
  });

  test('reduced motion shows a static list and the finished board', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#story')).not.toHaveClass(/is-live/);
    await expect(page.locator('.story-step')).toHaveCount(6);
    for (const t of await page.locator('.story-step-text').all()) await expect(t).toBeVisible();
  });
});

test('Blogs is in the main menu, highlighted on blog pages, and linked from home', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('a[href="/resources/blog"]', { hasText: 'All blogs' })).toBeVisible();
  await expect(page.locator('footer a[href="/resources/blog"]', { hasText: 'Blogs' })).toHaveCount(1);
  await page.goto('/resources/blog/');
  if (isMobile) {
    await page.locator('#menu-toggle').click();
    await expect(page.locator('#mobile-menu a[href="/resources/blog"]', { hasText: 'Blogs' })).toBeVisible();
  } else {
    const current = page.locator('header nav[aria-label=Primary] a[aria-current=page]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText('Blogs');
  }
});

test.describe('home portal features', () => {
  test('hero carousel: tabs switch slides, pause button stops auto-advance', async ({ page }) => {
    await page.goto('/');
    const tab2 = page.locator('.hero-tab[data-go="1"]');
    await tab2.click();
    await expect(tab2).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.slide[data-slide="1"]')).toHaveClass(/is-active/);
    await page.locator('.hero-pause').click();
    await expect(page.locator('.hero-pause')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(7200); // longer than one slide duration
    await expect(page.locator('.slide[data-slide="1"]')).toHaveClass(/is-active/);
  });

  test('hero rolls sideways and loops seamlessly from the last slide to the first', async ({ page, isMobile }) => {
    test.skip(isMobile, 'arrows are desktop-only');
    await page.goto('/');
    await page.locator('.hero-pause').click();
    const n = await page.locator('.slide:not([data-clone])').count();
    await page.locator(`.hero-tab[data-go="${n - 1}"]`).click();
    await expect(page.locator('.track')).toHaveAttribute('style', new RegExp(`translateX\\(-${(n - 1) * 100}%\\)`));
    await expect(page.locator('h1')).toHaveCount(1); // the loop copy must not duplicate the h1
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`every banner slide uses the same dark style (site in ${scheme} mode)`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await page.locator('.hero-pause').click();
      const n = await page.locator('.slide:not([data-clone])').count();
      const headerColor = await page.locator('#site-header .nav-link').first().evaluate((el) => getComputedStyle(el).color);
      for (let i = 0; i < n; i++) {
        await page.evaluate((k) => (document.querySelector(`.hero-tab[data-go="${k}"]`) as HTMLButtonElement).click(), i);
        const slide = page.locator(`.slide[data-slide="${i}"]:not([data-clone])`);
        await expect(slide).toHaveClass(/is-active/);
        // background must be dark: read the darkest colour stop of the slide's gradient
        const bg = await slide.evaluate((el) => getComputedStyle(el).backgroundImage);
        const lums = [...bg.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map(([, r, g, b]) => 0.2126 * +r + 0.7152 * +g + 0.0722 * +b);
        expect(Math.max(...lums), `slide ${i} background`).toBeLessThan(90);
        const heading = await slide.locator('h1, h2').first().evaluate((el) => getComputedStyle(el).color);
        expect(heading, `slide ${i} heading`).toBe('rgb(255, 255, 255)');
        // header text stays the same on every slide
        expect(await page.locator('#site-header .nav-link').first().evaluate((el) => getComputedStyle(el).color)).toBe(headerColor);
      }
      await expect(page.locator('html')).not.toHaveAttribute('data-hero-tone', /.*/);
    });
  }

  test('home banner has no quote form', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hero form, #hero select, #hero input')).toHaveCount(0);
  });

  test('hero videos and posters exist', async ({ request }) => {
    for (const n of ['pcb-build', 'smart-lighting', 'showreel']) {
      for (const f of [`/videos/${n}.mp4`, `/videos/${n}-poster.jpg`]) expect((await request.get(f)).status(), f).toBe(200);
    }
  });

  test('instant quote: PCB specs pre-fill the contact form', async ({ page }) => {
    await page.goto('/');
    await page.locator('#qp-pcb select[name="Layers"]').selectOption('4');
    await page.locator('#qp-pcb input[name="Width (mm)"]').fill('80');
    await page.locator('#qp-pcb input[name="Height (mm)"]').fill('50');
    await page.locator('#qp-pcb button').click();
    await expect(page).toHaveURL(/\/contact\/?\?/);
    await expect(page.locator('select[name=service]')).toHaveValue('PCB Design & Manufacturing');
    await expect(page.locator('textarea[name=message]')).toHaveValue(/PCB fabrication quote request[\s\S]*Layers: 4[\s\S]*Width \(mm\): 80/);
  });

  test('instant quote: assembly tab goes to BOM upload with specs', async ({ page }) => {
    await page.goto('/');
    // far down the page, off-screen sections are laid out lazily: scroll there and let the layout settle before clicking
    await page.locator('#qt-assembly').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(700);
    await page.locator('#qt-assembly').click();
    await expect(page.locator('#qp-assembly')).toBeVisible();
    await page.locator('#qp-assembly button').click();
    await expect(page).toHaveURL(/\/resources\/bom-upload\/?\?/);
    await expect(page.locator('textarea[name=message]')).toHaveValue(/PCB assembly quote request/);
  });

  test('no scrolling message bar above the header', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#announce')).toHaveCount(0);
  });

  test('showreel opens in a modal player', async ({ page }) => {
    await page.goto('/');
    await page.locator('button.reel-open').first().click();
    await expect(page.locator('#reel-modal')).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('#reel-modal')).not.toHaveAttribute('open', '');
  });
});

test.describe('unfinished sections stay out of sight', () => {
  test('Team and Case Studies are hidden from menus while empty, and not indexed', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header a[href="/team"], footer a[href="/team"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/case-studies"], footer a[href="/case-studies"]')).toHaveCount(0);
    for (const path of ['/team/', '/case-studies/']) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200); // still reachable directly
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    }
  });

  test('Contact hides the world map until locations exist; Products shows real offerings', async ({ page }) => {
    await page.goto('/contact/');
    await expect(page.locator('#world-map')).toHaveCount(0);
    await page.goto('/products/');
    await expect(page.getByRole('heading', { name: 'Smart Street Lighting' })).toBeVisible();
    await expect(page.locator('main a[href="/infrastructure"]').first()).toBeVisible();
  });

  test('Services menu highlights the section in view', async ({ page, isMobile }) => {
    test.skip(isMobile, 'side menu is desktop-only');
    await page.goto('/services/');
    await page.locator('#iot').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(page.locator('[data-spy="iot"]')).toHaveAttribute('aria-current', 'true');
  });
});

test.describe('accessibility audit (axe) in both themes', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const route of routes) {
      test(`${route} has no serious accessibility issues (${scheme})`, async ({ page, isMobile }) => {
        test.skip(isMobile, 'audited once, on desktop');
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(route);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }
  }
});

test('design-system discipline: no hardcoded colours or !important overrides outside artwork', () => {
  const src = new URL('../src/', import.meta.url).pathname;
  // Illustration/brand-mark files may use literal colours; the style guide documents them.
  const allow = /components\/home\/(SlideArt|Illo|ScrollStory|IsoBoard)\.astro$|lib\/board3d\.ts$|components\/(WorldMap|Logo|GlobeCanvas|ServiceArt)\.astro$|pages\/styleguide\.astro$/;
  const rules: [string, RegExp][] = [
    ['hex colour (use a token)', /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/],
    ['raw grey palette class (use text-fg-*, border-line, bg-surface-*)', /\b(text|bg|border|divide|ring)-(slate|gray|zinc|neutral)-\d+/],
    ['retired class (use bg-surface-2 / text-fg)', /\bbg-paper\b|\btext-ink-900\b/],
    ['palette variable used for a themed role (use var(--color-fg|fg-muted|accent|surface…))', /var\(--color-(ink-900|signal-[67]00|copper-600|paper|slate-\d+)\)/],
    ['!important utility override (add a variant instead)', /(?<=[\s"'`])!(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|text|rounded|bg|w|h)-/],
  ];
  const problems: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) return f === 'content' || f === 'assets' || f === 'styles' ? undefined : walk(p);
    if (!/\.(astro|ts)$/.test(p) || allow.test(p)) return;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (line.includes('theme-color')) return; // browser chrome colour must be a literal
      for (const [why, re] of rules) if (re.test(line)) problems.push(`${p.replace(src, '')}:${i + 1} ${why}`);
    });
  });
  walk(src);
  expect(problems).toEqual([]);
});

test('every banner photo is registered in the image credits', () => {
  const dir = new URL('../src/assets/hero/', import.meta.url).pathname;
  const registry = readFileSync(new URL('../src/data/credits.ts', import.meta.url).pathname, 'utf8');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)) : [];
  expect(files.filter((f) => !registry.includes(`file: '${f}'`))).toEqual([]);
});

test('no image with unconfirmed rights gets deployed', () => {
  test.skip(!process.env.CI, 'local previews may use unconfirmed images');
  const registry = readFileSync(new URL('../src/data/credits.ts', import.meta.url).pathname, 'utf8');
  expect(registry.match(/license: 'Unconfirmed'/g) ?? []).toEqual([]);
});

test('pointing at a banner progress segment shows that slide and holds it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse only');
  await page.goto('/');
  for (const i of [3, 1, 4]) {
    await page.locator(`.hero-tab[data-go="${i}"]`).hover();
    await expect(page.locator(`.slide[data-slide="${i}"]:not([data-clone])`)).toHaveClass(/is-active/);
  }
  await page.waitForTimeout(7200);
  await expect(page.locator('.slide[data-slide="4"]')).toHaveClass(/is-active/);
  await page.mouse.move(5, 400);
  await expect(page.locator('.slide[data-slide="0"]:not([data-clone])')).toHaveClass(/is-active/, { timeout: 9000 });
});

test('clicking an industry on the home page opens that industry', async ({ page }) => {
  test.setTimeout(90000);
  for (const name of ['Medical', 'Consumer Electronics', 'Trading']) {
    await page.goto('/');
    await page.locator('a.ind', { hasText: name }).evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(700); // lazily laid-out sections settle after a long scroll
    await page.locator('a.ind', { hasText: name }).click();
    await expect(page).toHaveURL(/\/industries\/?#ind-\d+$/);
    const id = new URL(page.url()).hash.slice(1);
    await expect(page.locator(`#${id} h2`)).toHaveText(name);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await page.goto('/');
  expect(await page.locator('a.ind').count()).toBe(20);
  await page.goto('/industries');
  expect(await page.locator('article[id^="ind-"]').count()).toBe(20);
});

test('home blog section shows its page dots and they switch posts', async ({ page }) => {
  await page.goto('/');
  const dots = page.locator('.blog-page');
  await expect(dots.first()).toBeAttached();
  const n = await dots.count();
  expect(n).toBeGreaterThan(1);
  // the dots must have a real, visible size (their styles once failed to reach buttons made by the script)
  await dots.first().scrollIntoViewIfNeeded();
  const box = await dots.first().boundingBox();
  expect(box!.width).toBeGreaterThan(10);
  await expect(dots.first()).toBeVisible();
  await dots.nth(1).click();
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
});

test('Services: the full capability list opens on click, each service has its own artwork', async ({ page }) => {
  await page.goto('/services');
  await page.locator('#iot').scrollIntoViewIfNeeded();
  const more = page.locator('#iot details.caps');
  const extra = more.locator('ul li').first();
  await expect(extra).toBeHidden();
  await more.locator('summary').click();
  await expect(extra).toBeVisible();
  // every service block shows four key points first, not the whole list
  expect(await page.locator('#pcb > div ul').first().locator('li').count()).toBe(4);
  // each service has its own artwork
  for (const id of ['pcb', 'embedded', 'iot', 'robotics', 'talent']) await expect(page.locator(`#${id} .sart svg`)).toHaveCount(1);
});

test('header is clear over the banner and frosted (blurred) once scrolled', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('#site-header');
  await expect(header).toHaveCSS('backdrop-filter', 'none');
  await page.mouse.wheel(0, 1500);
  await expect(header).toHaveAttribute('data-scrolled', 'true');
  // without the blur, page text shows sharply through the bar (the build once dropped the standard property)
  await expect(header).toHaveCSS('backdrop-filter', /blur/);
});

test('the 3D board replaces the flat illustration when WebGL works (and the flat one stays otherwise)', async ({ page, isMobile }) => {
  test.skip(isMobile, '3D board is for tablet and desktop widths');
  test.setTimeout(90000);
  await page.goto('/');
  await page.locator('.board-host').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await expect(page.locator('.board-host')).not.toHaveClass(/is-3d/); // automated browsers keep the flat illustration
  await expect(page.locator('.board-flat svg.iso')).toBeVisible();
  await page.goto('/?3d');
  await page.locator('.board-host').scrollIntoViewIfNeeded();
  await expect(page.locator('.board-host')).toHaveClass(/is-3d/, { timeout: 45000 });
  await expect(page.locator('.board-host canvas.b3d-canvas')).toHaveCount(1);
  await expect(page.locator('.b3d-hint')).toBeVisible();
});

test('hovering a card adds no white light inside it and never washes out its text', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover glare is a mouse effect');
  test.setTimeout(90000);
  const darkest = async (png: Buffer, box: { x: number; y: number; width: number; height: number }) => page.evaluate(async ({ b64, box }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0);
    const k = img.width / (document.documentElement.clientWidth || img.width);
    const d = x.getImageData(Math.max(0, box.x * k), Math.max(0, box.y * k), Math.max(1, box.width * k), Math.max(1, box.height * k)).data;
    let min = 1; for (let i = 0; i < d.length; i += 4) min = Math.min(min, (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255);
    return min;
  }, { b64: png.toString('base64'), box });
  for (const [path, sel] of [['/about/', '.card-hover:has(h3)'], ['/', '.bento .gtile.card']] as const) {
    await page.goto(path);
    await page.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}' });
    const card = page.locator(sel).first();
    await card.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2); await page.waitForTimeout(500);
    const b = (await card.boundingBox())!;
    // darkest pixel of the heading and of the description text, before hovering and while hovering
    const texts = [(await card.locator('h2, h3').first().boundingBox())!, (await card.locator('p:not(.font-mono)').first().boundingBox())!];
    const before = []; const shot0 = await page.screenshot(); for (const t of texts) before.push(await darkest(shot0, t));
    await page.mouse.move(b.x + b.width * 0.4, b.y + b.height * 0.4); await page.mouse.move(b.x + b.width * 0.45, b.y + b.height * 0.5);
    await page.waitForTimeout(800);
    await expect(page.locator('.glare-layer')).toHaveCount(0);
    const after = []; const shot1 = await page.screenshot(); for (const t of texts) after.push(await darkest(shot1, t));
    texts.forEach((_, i) => expect(after[i] - before[i], `${path}: text ${i} gets lighter while hovering (before ${before[i].toFixed(2)}, after ${after[i].toFixed(2)})`).toBeLessThan(0.03));
  }
});

test('banner pictures stay still when the pointer moves over them', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer test');
  await page.goto('/');
  await page.waitForTimeout(1200);
  const box = () => page.evaluate(() => { const r = document.querySelector('.slide.is-active .slide-photo, .slide.is-active .slide-art')!.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
  await page.mouse.move(150, 300); await page.waitForTimeout(500); const a = await box();
  await page.mouse.move(1200, 550); await page.waitForTimeout(500); const b = await box();
  expect(b).toEqual(a);
});

test('About page: the flat globe is the default and the 3D globe takes over when WebGL works', async ({ page, isMobile }) => {
  test.skip(isMobile, '3D globe is for tablet and desktop widths');
  test.setTimeout(90000);
  await page.goto('/about/');
  await expect(page.locator('canvas[data-globe]')).toBeVisible();
  await expect(page.locator('.globe-wrap')).not.toHaveClass(/is-3d/); // automated browsers keep the flat one
  await page.goto('/about/?3d');
  await expect(page.locator('.globe-wrap')).toHaveClass(/is-3d/, { timeout: 45000 });
  await expect(page.locator('.globe-wrap canvas.g3d-canvas')).toHaveCount(1);
  for (const [pin, name] of [['in', 'India'], ['pl', 'Poland']]) {
    await expect(page.locator(`.pin-label[data-pin="${pin}"]`)).toContainText(name);
    await expect(page.locator(`.pin-label[data-pin="${pin}"]`)).toHaveCSS('opacity', '1', { timeout: 15000 });
  }
});

test('Industries page: the banner shows the industries picture', async ({ page }) => {
  await page.goto('/industries/');
  const img = page.locator('.page-hero img[src*="industries-collage"]:visible');
  await expect(img).toHaveCount(1);
  await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('nav[aria-label="Jump to an industry"] a')).toHaveCount(20);
});

test('Industries page: clicking a card opens its details underneath, without leaving the page', async ({ page }) => {
  await page.goto('/industries/');
  const words = await page.locator('.ind-detail').evaluateAll((els) => els.map((e) => e.textContent!.trim().split(/\s+/).length));
  expect(words).toHaveLength(20);
  expect(new Set(words)).toEqual(new Set([45])); // every card carries the same amount of text
  // closed cards are all the same height (uneven rows were reported before)
  const heights = await page.locator('.ind-card').evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetHeight));
  if (page.viewportSize()!.width >= 768) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(2); // one column on phones
  const card = page.locator('#ind-2');
  await expect(card.locator('.ind-detail')).toBeHidden();
  await card.locator('h2').click();
  await expect(card.locator('.ind-detail')).toBeVisible();
  await expect(card.locator('.ind-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect(page).toHaveURL(/\/industries\/?$/);
  // only the clicked card opens; its neighbour stays closed, and both start at the same height on the page
  await page.waitForTimeout(700);
  await expect(page.locator('#ind-3 .ind-detail')).toBeHidden();
  await expect(page.locator('.ind-card.open')).toHaveCount(1);
  if (page.viewportSize()!.width >= 768) {
    const [a, b] = [(await page.locator('#ind-2').boundingBox())!, (await page.locator('#ind-3').boundingBox())!];
    expect(Math.abs(a.y - b.y)).toBeLessThan(1);
    expect(a.height).toBeGreaterThan(b.height + 80);
  }
  await card.locator('.ind-toggle').click();
  await expect(card.locator('.ind-detail')).toBeHidden();
  await page.locator('nav[aria-label="Jump to an industry"] a', { hasText: 'Defence' }).click();
  await expect(page.locator('#ind-12 .ind-detail')).toBeVisible();
  await expect(page.locator('.ind-card a')).toHaveCount(0); // nothing inside a card leads to another page
});


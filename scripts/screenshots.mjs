// Takes screenshots of key pages from a running server, for reviewing UI
// changes in pull requests. Usage: node scripts/screenshots.mjs http://localhost:3000 out/
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:3000';
const out = process.argv[3] ?? 'screenshots';

const pages = [
  { name: 'home', path: '/' },
  { name: 'guide-memory-allocator', path: '/memory-allocator-c' },
  { name: 'guide-ls', path: '/ls-c' },
  { name: 'chapter-memory-fundamentals', path: '/memory-allocator-c/01_memory_fundamentals' },
  { name: 'chapter-shell-process-model', path: '/shell-c/process_model' },
  { name: 'chapter-tcp-io-multiplexing', path: '/tcp-server-c/04_io_multiplexing' },
  { name: 'chapter-btree-searching', path: '/btree-store-c/04_searching' },
  { name: 'guide-tcp-server-rust', path: '/tcp-server-rust' },
  { name: 'roadmap', path: '/roadmap' },
];

const variants = [
  { suffix: 'light', theme: 'light', viewport: { width: 1440, height: 1000 } },
  { suffix: 'dark', theme: 'dark', viewport: { width: 1440, height: 1000 } },
  { suffix: 'mobile', theme: 'light', viewport: { width: 390, height: 844 } },
  { suffix: 'collapsed', theme: 'light', sidebar: 'collapsed', viewport: { width: 1440, height: 1000 } },
];

// Long pages are saved as several images of at most SLICE pixels, top first,
// so each one can be looked at on its own.
const SLICE = 1400;
const MAX_SLICES = 5;

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const variant of variants) {
  const context = await browser.newContext({ viewport: variant.viewport, deviceScaleFactor: 1 });
  await context.addInitScript(
    ([theme, sidebar]) => {
      localStorage.setItem('theme', theme);
      localStorage.setItem('sidebar', sidebar);
    },
    [variant.theme, variant.sidebar ?? 'open']
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  for (const target of pages) {
    if (variant.suffix === 'mobile' && !['home', 'chapter-memory-fundamentals', 'guide-ls', 'roadmap'].includes(target.name)) continue;
    if (variant.suffix === 'collapsed' && !['home', 'chapter-tcp-io-multiplexing'].includes(target.name)) continue;
    errors.length = 0;
    const response = await page.goto(base + target.path, { waitUntil: 'networkidle' });
    // Diagrams render on the client; give Mermaid and the fonts a moment.
    await page.waitForTimeout(2500);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const width = variant.viewport.width;
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const slices = Math.min(MAX_SLICES, Math.ceil(height / SLICE));
    for (let i = 0; i < slices; i++) {
      const y = i * SLICE;
      await page.screenshot({
        path: `${out}/${target.name}-${variant.suffix}-${i}.png`,
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(SLICE, height - y) },
      });
    }
    const status = response?.status();
    const notes = [];
    if (overflow > 0) notes.push(`page is ${overflow}px wider than the viewport`);
    if (errors.length) notes.push(`page errors: ${errors.join(' | ')}`);
    console.log(`${status} ${target.name}-${variant.suffix} (${slices} slices)${notes.length ? '  ' + notes.join('; ') : ''}`);
    if (overflow > 0) failures++;
    if (status !== 200 || errors.length) failures++;
  }
  await context.close();
}

// Interaction checks: the sidebar must hide and come back, and the mobile
// drawer must open and close. Each step is screenshotted.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  // Only on the first load: a reload must see what the page saved itself.
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('theme', 'light');
      localStorage.setItem('sidebar', 'open');
    }
  });
  const page = await context.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const sidebar = page.locator('aside.app-sidebar');
  const check = async (label, ok) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
    if (!ok) failures++;
  };
  await check('sidebar visible at start', await sidebar.isVisible());
  await check('no show button while the sidebar is open', !(await page.getByTestId('sidebar-show').isVisible()));
  await page.getByTestId('sidebar-hide').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/interaction-sidebar-hidden.png` });
  await check('sidebar hidden after clicking hide', !(await sidebar.isVisible()));
  await check('show button visible after hiding', await page.getByTestId('sidebar-show').isVisible());
  await page.reload({ waitUntil: 'networkidle' });
  await check('hidden state survives a reload', !(await sidebar.isVisible()));
  await page.getByTestId('sidebar-show').click();
  await page.waitForTimeout(300);
  await check('sidebar visible after clicking show', await sidebar.isVisible());
  await page.keyboard.press('Control+K');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/interaction-search-open.png` });
  await check('search opens with Ctrl+K', await page.getByRole('dialog', { name: 'Search' }).isVisible());
  await page.keyboard.press('Escape');

  // Language versions: the C guide links to its Rust port and back.
  await page.goto(base + '/tcp-server-c', { waitUntil: 'networkidle' });
  const languages = page.getByTestId('language-switch');
  await check('the C guide shows a language switch', await languages.isVisible());
  await languages.getByRole('link', { name: 'Rust' }).click();
  await page.waitForURL('**/tcp-server-rust');
  await check('the Rust link opens the Rust guide', new URL(page.url()).pathname === '/tcp-server-rust');
  const current = page.getByTestId('language-switch').locator('[aria-current="page"]');
  await check('Rust is marked as the current language', (await current.textContent())?.trim() === 'Rust');
  await check(
    'the sidebar keeps the TCP guide highlighted on the Rust port',
    (await page.locator('aside.app-sidebar a[href="/tcp-server-c"].shadow-sm').count()) === 1
  );
  await page.screenshot({ path: `${out}/interaction-language-switch.png` });

  // Full-text search: a word that appears only in chapter text.
  await page.keyboard.press('Control+K');
  await page.getByRole('dialog', { name: 'Search' }).locator('input').fill('copy_within');
  await page.waitForSelector('[data-testid="search-snippet"]', { timeout: 15000 }).catch(() => {});
  await page.screenshot({ path: `${out}/interaction-text-search.png` });
  const snippets = await page.getByTestId('search-snippet').count();
  await check(`search finds words inside chapter text (${snippets} hits)`, snippets > 0);
  await page.keyboard.press('Escape');

  // The practice sites under the hero.
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const pitches = await page.getByTestId('practice-pitch').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  await check(
    'the home page links to both practice sites',
    pitches.length === 2 &&
      pitches[0] === 'https://www.lowlevelcraft.com/?utm_source=implementfromscratch&utm_medium=home' &&
      pitches[1] === 'https://builddistributedsystem.com/?utm_source=implementfromscratch&utm_medium=home'
  );

  // Edit link, sitemap, and social image.
  await page.goto(base + '/kv-store-c/09_compaction', { waitUntil: 'networkidle' });
  const edit = await page.getByTestId('edit-on-github').getAttribute('href');
  await check('chapters link to their file on GitHub', edit === 'https://github.com/implement-from-scratch/kv-store-c/edit/main/docs/09_compaction.md');
  await check('chapters without a matching exercise show no practice links', (await page.getByTestId('practice-link').count()) === 0);
  await page.goto(base + '/btree-store-c/04_searching', { waitUntil: 'networkidle' });
  const practice = await page.getByTestId('practice-link').first().getAttribute('href');
  await check(
    'chapters link to their exercise',
    practice === 'https://www.lowlevelcraft.com/tasks/btree-search?utm_source=implementfromscratch&utm_medium=guide&utm_campaign=btree-store-c'
  );
  const sitemap = await page.request.get(base + '/sitemap.xml');
  const sitemapText = await sitemap.text();
  await check('sitemap lists chapters', sitemap.ok() && sitemapText.includes('/kv-store-c/09_compaction'));
  const og = await page.request.get(base + '/kv-store-c/opengraph-image');
  await check('guides have a social image', og.ok() && (og.headers()['content-type'] ?? '').startsWith('image/png'));
  for (const path of ['/favicon.ico', '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png']) {
    const icon = await page.request.get(base + path);
    await check(`${path} is an image`, icon.ok() && (icon.headers()['content-type'] ?? '').startsWith('image/png'));
  }
  const ogPng = await og.body();
  const { writeFile } = await import('node:fs/promises');
  await writeFile(`${out}/og-kv-store-c.png`, ogPng);

  // The roadmap: one node per original guide, and arrows drawn between them.
  await page.goto(base + '/roadmap', { waitUntil: 'networkidle' });
  const nodes = await page.getByTestId('roadmap-node').count();
  await check(`the roadmap shows the guides (${nodes} nodes)`, nodes >= 8);
  await check('the roadmap has no node for the Rust port', (await page.locator('[data-testid="roadmap-node"][href="/tcp-server-rust"]').count()) === 0);
  const arrows = await page.locator('[data-testid="roadmap-graph"] svg path').count();
  await check(`the roadmap draws its arrows (${arrows} paths)`, arrows > 0);
  await context.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const m = await mobile.newPage();
  await m.goto(base + '/', { waitUntil: 'networkidle' });
  await m.getByRole('button', { name: 'Open navigation' }).click();
  await m.waitForTimeout(300);
  await m.screenshot({ path: `${out}/interaction-drawer-open.png` });
  await check('mobile drawer opens', await m.getByTestId('drawer-close').isVisible());
  await m.getByTestId('drawer-close').click();
  await m.waitForTimeout(300);
  await check('mobile drawer closes', !(await m.getByTestId('drawer-close').isVisible()));
  await mobile.close();
}

await browser.close();
if (failures) {
  console.error(`${failures} page(s) failed to load cleanly`);
  process.exit(1);
}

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
];

const variants = [
  { suffix: 'light', theme: 'light', viewport: { width: 1440, height: 1000 } },
  { suffix: 'dark', theme: 'dark', viewport: { width: 1440, height: 1000 } },
  { suffix: 'mobile', theme: 'light', viewport: { width: 390, height: 844 } },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const variant of variants) {
  const context = await browser.newContext({ viewport: variant.viewport, deviceScaleFactor: 1 });
  await context.addInitScript((theme) => localStorage.setItem('theme', theme), variant.theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  for (const target of pages) {
    if (variant.suffix === 'mobile' && !['home', 'chapter-memory-fundamentals'].includes(target.name)) continue;
    errors.length = 0;
    const response = await page.goto(base + target.path, { waitUntil: 'networkidle' });
    // Diagrams render on the client; give Mermaid and the fonts a moment.
    await page.waitForTimeout(2500);
    const file = `${out}/${target.name}-${variant.suffix}.png`;
    await page.screenshot({ path: file, fullPage: true });
    const status = response?.status();
    console.log(`${status} ${file}${errors.length ? `  page errors: ${errors.join(' | ')}` : ''}`);
    if (status !== 200 || errors.length) failures++;
  }
  await context.close();
}

await browser.close();
if (failures) {
  console.error(`${failures} page(s) failed to load cleanly`);
  process.exit(1);
}

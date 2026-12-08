import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { test, before, after } from 'node:test';
import { chromium } from 'playwright';

const root = path.resolve('ui');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const external = [];
let server;
let browser;
let page;
let origin;

before(async () => {
  server = http.createServer((req, res) => {
    const requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(root, '.' + (requested === '/' ? '/index.html' : requested));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404).end(); return; }
      res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) });
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(45_000);
  page.on('pageerror', error => { console.error('Browser error:', error.message); throw error; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) {
      return route.continue();
    }
    external.push(url);
    return route.abort();
  });
  await page.goto(origin, { waitUntil: 'networkidle' });
});

after(async () => {
  if (browser) await browser.close();
  if (server) server.close();
  assert.deepEqual(external, [], 'The synthetic demo must not contact external services');
});

test('renders the product dashboard and clearly labels synthetic data', async () => {
  await page.waitForFunction(() => document.body.innerText.includes('Phone · Demo A'));
  assert.equal(await page.title(), 'DevCon');
  const text = await page.locator('body').innerText();
  assert.match(text, /Interactive demo/);
  assert.match(text, /Phone · Demo A/);
  assert.match(text, /Laptop · Demo B/);
  assert.match(text, /demo123/);
  assert.doesNotMatch(text, /Manan|Lebenslauf|devcon123/);
});

test('unlocks a device without using an account or remote API', async () => {
  await page.locator('button').filter({ hasText: 'Phone · Demo AAndroid' }).first().click();
  const password = page.locator('input[type=password]');
  await password.fill('demo123');
  await password.press('Enter');
  await page.waitForFunction(() => document.body.innerText.includes('Virtual Android handset'));
  assert.match(await page.locator('body').innerText(), /Virtual Android handset/);
  assert.match(await page.locator('body').innerText(), /Files/);
  const rejected = await page.evaluate(async () => {
    try {
      await window.Demo.call('session.open', { id: 'demo-phone-001', password: 'definitely-wrong' });
      return null;
    } catch (error) { return error.code; }
  });
  assert.equal(rejected, 'bad_password');
  await page.getByRole('button', { name: /^Photos\b/ }).first().click();
  await page.waitForFunction(() => document.body.innerText.includes('168 items'));
  assert.match(await page.locator('body').innerText(), /168 items/);
});

test('upload and file reads touch synthetic in-memory state only', async () => {
  const result = await page.evaluate(async () => {
    await window.Demo.call('session.open', { id: 'demo-phone-001', password: 'demo123' });
    const file = new File(['Synthetic portfolio example'], 'demo-note.txt', { type: 'text/plain' });
    await window.Demo.upload('demo-phone-001', '/storage/emulated/0/Download/demo-note.txt', file, {});
    const listing = await window.Demo.api('demo-phone-001', 'GET', '/v1/fs/list?path=/storage/emulated/0/Download');
    const uploaded = listing.entries.find(entry => entry.name === 'demo-note.txt');
    const read = await window.Demo.api('demo-phone-001', 'GET', '/v1/fs/file?path=/storage/emulated/0/Download/demo-note.txt');
    return { uploaded, read: String(read) };
  });
  assert.equal(result.uploaded.dir, false);
  assert.match(result.read, /demo content/);
});

/** Pointer coordinates match the canvas's own normalised phone protocol. */
async function tap(canvas, x, y) {
  const box = await canvas.boundingBox();
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
  await page.waitForTimeout(130);
}

test('phone apps launch and accept real typed input', async () => {
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.locator('button').filter({ hasText: 'Phone · Demo AAndroid' }).first().click();
  const screenButton = page.getByRole('button', { name: 'Show screen', exact: true });
  await page.waitForTimeout(450);
  const password = page.locator('input[type="password"]');
  if (await password.isVisible()) { await password.fill('demo123'); await password.press('Enter'); await page.waitForTimeout(650); }
  await screenButton.waitFor();
  await screenButton.click();
  const canvas = page.locator('.screen-stage canvas').first();
  await canvas.waitFor();
  await page.waitForTimeout(600);
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'home');

  await tap(canvas, .18, .26); // Notes app, first icon
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'Notes');
  await canvas.focus();
  await page.keyboard.type('Typed through the original input bridge.');
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoInput.includes('Typed through the original input bridge'));
  assert.match(await canvas.getAttribute('data-demo-input'), /Typed through the original input bridge/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'home');

  await tap(canvas, .60, .26); // Photos app, third icon
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'Photos');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'home');
  await tap(canvas, .81, .26); // Settings app, fourth icon
  await page.waitForFunction(() => document.querySelector('.screen-stage canvas')?.dataset.demoView === 'Settings');
  assert.equal(await canvas.getAttribute('data-demo-wifi'), 'true');
  await tap(canvas, .5, .22); // Wi-Fi row
  assert.equal(await canvas.getAttribute('data-demo-wifi'), 'false');
  await page.screenshot({ path: path.resolve('docs', 'demo-phone-interactive.png'), fullPage: true });
});

test('laptop has editable notes and a safe simulated terminal', async () => {
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.locator('button').filter({ hasText: 'Laptop · Demo BWindows' }).first().click();
  await page.waitForTimeout(450);
  const password = page.locator('input[type="password"]');
  if (await password.isVisible()) { await password.fill('demo123'); await password.press('Enter'); await page.waitForTimeout(650); }
  // The overview also renders a "Screen" button once device info loads, so scope
  // the click to the sidebar to keep the selector unambiguous on slow runners.
  await page.locator('.side .nav-item[data-sec="screen"]').click();
  const canvas = page.locator('.screen-stage.desk canvas').first();
  await canvas.waitFor();
  await page.waitForTimeout(800);
  await page.waitForFunction(() => document.querySelector('.screen-stage.desk canvas')?.dataset.demoView === 'Notepad');
  await tap(canvas, .62, .96); // Terminal taskbar icon
  await page.waitForFunction(() => document.querySelector('.screen-stage.desk canvas')?.dataset.demoView === 'Terminal');
  await canvas.focus();
  await page.keyboard.type('dir');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.screen-stage.desk canvas')?.dataset.demoTerminal.includes('Project-plan.md'));
  assert.match(await canvas.getAttribute('data-demo-terminal'), /Project-plan.md/);
  await page.keyboard.type('echo local command accepted');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.screen-stage.desk canvas')?.dataset.demoTerminal.includes('local command accepted'));
  assert.match(await canvas.getAttribute('data-demo-terminal'), /local command accepted/);
  await tap(canvas, .42, .96); // Notepad taskbar icon
  await page.waitForFunction(() => document.querySelector('.screen-stage.desk canvas')?.dataset.demoView === 'Notepad');
  await page.keyboard.type('typed into the laptop demo.');
  assert.match(await canvas.getAttribute('data-demo-input'), /typed into the laptop demo/);
  await page.screenshot({ path: path.resolve('docs', 'demo-laptop-interactive.png'), fullPage: true });
});

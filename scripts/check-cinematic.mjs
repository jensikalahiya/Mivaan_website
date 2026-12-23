import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';

// The virtual 536-frame timeline reuses stills during the phone UI animation.
for (let i = 1; i <= 536; i++) {
  const n = i >= 400 ? 400 : i >= 341 && i <= 347 ? 340 : i >= 106 && i <= 111 ? 105 : i;
  await access(new URL('../public/frames/' + String(n).padStart(4, '0') + (n <= 2 ? '.jpg' : '.webp'), import.meta.url));
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && /\/(frames|images|textures|futura)\//.test(r.url())) errors.push(r.status()+' '+r.url()); });
  const url = process.env.PREVIEW_URL || 'http://127.0.0.1:5173/';
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const canvas = page.locator('[data-journey-renderer="image-sequence"] canvas');
  await canvas.waitFor({ state: 'attached' });
  async function seek(f) {
    await page.evaluate(f => {
      const e = document.querySelector('#home');
      window.scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * f, behavior: 'instant' });
    }, f);
    await page.waitForTimeout(1000);
    return Number(await canvas.getAttribute('data-frame'));
  }
  const early = await seek(.48);
  const late = await seek(.84);
  assert.ok(late > early, 'Journey advances on scroll');
  const back = await seek(.48);
  assert.ok(Math.abs(back - early) <= 2, 'Reverse scroll returns to the same frame');
  await page.setViewportSize({ width: 390, height: 844 });
  await seek(.84);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Mobile must not overflow');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#home')?.classList.contains('film-active'));
  assert.deepEqual(errors, [], 'No missing assets or browser runtime errors');
  console.log('PASS: frame assets, forward/reverse scroll, mobile layout, reduced motion.');
} finally {
  await browser.close();
}

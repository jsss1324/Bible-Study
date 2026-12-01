import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { verseCounts } from '../src/data/sections.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.GENESIS_PLAYWRIGHT || 'playwright');
const dir = await mkdtemp(join(tmpdir(), 'genesis-browser-'));
const server = spawn(process.execPath, [fileURLToPath(new URL('../scripts/serve.mjs', import.meta.url))], {
  env: { ...process.env, GENESIS_HOST: '127.0.0.1', GENESIS_PORT: '4177' },
  stdio: ['ignore', 'pipe', 'inherit']
});
let browser;
const base = 'http://127.0.0.1:4177';
try {
  await new Promise((resolve, reject) => {
    const deadline = setTimeout(() => reject(new Error('서버 시작 시간 초과')), 12000);
    server.stdout.on('data', data => {
      if (String(data).includes(base)) {
        clearTimeout(deadline);
        resolve();
      }
    });
    server.once('exit', code => {
      clearTimeout(deadline);
      reject(new Error('서버가 종료되었습니다: ' + code));
    });
  });
  browser = await chromium.launch({
    executablePath: process.env.GENESIS_CHROME,
    args: ['--no-first-run', '--disable-gpu', '--no-sandbox']
  });
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto(base);
  await desktop.locator('#atlas-title').waitFor();
  await desktop.screenshot({ path: join(dir, 'desktop.png') });

  await desktop.getByRole('button', { name: '아브라함과 언약', exact: false }).click();
  await desktop.waitForURL('**/11?group=abraham');
  await desktop.locator('#chapter-branch a').filter({ hasText: /^12$/ }).click();
  await desktop.waitForURL('**/12?group=abraham');
  await desktop.getByRole('link', { name: /12:10.*애굽/ }).click();
  await desktop.waitForURL('**/12?verse=10');
  assert.ok((await desktop.locator('.section-link[aria-current="location"]').textContent()).includes('애굽'));
  await desktop.goBack();
  await desktop.waitForURL('**/12?group=abraham');
  await desktop.reload();
  assert.match(await desktop.locator('#reader-title').textContent(), /부르심/);
  await desktop.goto(base + '/#/genesis/38');
  assert.match(await desktop.locator('#reader-title').textContent(), /유다와 다말/);

  await desktop.goto(base + '/#/genesis/1');
  await desktop.getByRole('button', { name: '시각 자료', exact: true }).click();
  await desktop.getByText('창조와 안식', { exact: true }).click();
  await desktop.getByRole('button', { name: '재생', exact: true }).click();
  await desktop.getByRole('button', { name: '일시정지', exact: true }).click();
  await desktop.getByRole('button', { name: '일곱째 날 · 안식', exact: true }).click();
  assert.equal(await desktop.locator('[data-story=creation]').getAttribute('data-step'), '7');
  await desktop.goto(base + '/#/genesis/15?verse=6');
  await desktop.getByRole('button', { name: '원문 연구', exact: true }).click();
  assert.match(await desktop.locator('.research').textContent(), /로마서 4:3/);

  const fixture = {
    book: '창세기', translation: '개역개정', attribution: '검증용 가상 자료',
    chapters: verseCounts.map((total, ch) => ({
      number: ch + 1,
      verses: Array.from({ length: total }, (_, v) => ({ number: v + 1, text: '테스트 ' + (ch + 1) + ':' + (v + 1) }))
    }))
  };
  await desktop.locator('.import-button').click();
  const input = desktop.locator('input[type=file]');
  await input.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await desktop.getByRole('status').filter({ hasText: '판본' }).waitFor();
  await input.setInputFiles({ name: 'fixture.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fixture)) });
  await desktop.locator('#import-dialog').waitFor({ state: 'hidden' });
  await desktop.goto(base + '/#/genesis/50?verse=26');
  assert.match(await desktop.locator('.verse-row[data-active]').textContent(), /테스트 50:26/);
  assert.equal(await desktop.getByRole('link', { name: '다음 장 →' }).count(), 0);

  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 920 },
      reducedMotion: 'reduce', hasTouch: width < 850, isMobile: width < 850 });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/#/genesis/11?verse=27');
    await page.locator('#reader-title').waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, 'horizontal overflow at ' + width);
    assert.equal(await page.locator('#node-abraham').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
    if (width === 390) {
      await page.screenshot({ path: join(dir, 'mobile.png'), fullPage: true });
      await page.getByRole('button', { name: '지도 접기', exact: true }).focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#map-toggle').getAttribute('aria-expanded'), 'false');
      await page.locator('.chapter-picker summary').click();
      await page.getByRole('searchbox').fill('다말');
      await page.getByRole('link', { name: /38장.*다말/ }).click();
      await page.waitForURL('**/38');
    }
    await page.close();
  }

  const offline = await browser.newPage();
  offline.on('pageerror', error => errors.push(error.message));
  const standalone = fileURLToPath(new URL('../dist/OPEN.html', import.meta.url));
  assert.ok((await readFile(standalone)).length > 10000);
  await offline.goto(pathToFileURL(standalone).href);
  await offline.locator('#atlas-title').waitFor();
  await offline.getByRole('link', { name: '다음 장 →' }).click();
  await offline.waitForURL('**/2');
  assert.match(await offline.locator('#reader-title').textContent(), /에덴/);
  assert.deepEqual(errors, []);
  console.log('Browser checks passed. Screenshots: ' + dir);
} finally {
  await browser?.close();
  server.kill();
}

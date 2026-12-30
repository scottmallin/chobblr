import { mkdtempSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { _electron, type ElectronApplication, expect, type Page, test } from '@playwright/test';

let backend: Server;
let services = { database: true, queue: true, live_updates: true, calls: true };
let app: ElectronApplication;
let page: Page;

test.beforeAll(async () => {
  backend = createServer((_request, response) => {
    response.setHeader('Access-Control-Allow-Origin', 'app://chobblr');
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ healthy: true, services }));
  });
  await new Promise<void>((resolve) => backend.listen(8199, 'localhost', resolve));
  const profile = mkdtempSync(path.join(tmpdir(), 'chobblr-e2e-'));
  // A simulated microphone, so a refusal means the app refused, not that the computer has none.
  app = await _electron.launch({
    args: ['.', `--user-data-dir=${profile}`, '--use-fake-device-for-media-stream'],
  });
  page = await app.firstWindow();
});

test.afterAll(async () => {
  await app?.close();
  backend?.close();
});

test('shows live status and follows changes', async () => {
  await expect(page.getByRole('heading', { name: 'Everything is running' })).toBeVisible();
  services = { ...services, calls: false };
  await expect(page.getByRole('heading', { name: '1 service is down' })).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('listitem').filter({ hasText: 'Calls' })).toContainText('Down');
});

test('the page has no access to Node.js or Electron', async () => {
  const found = await page.evaluate(() =>
    ['require', 'process', 'module', 'Buffer', 'electron'].filter((name) => name in globalThis),
  );
  expect(found).toEqual([]);
});

test('injected scripts do not run', async () => {
  const ran = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'globalThis.injected = true';
    document.body.append(script);
    await new Promise((resolve) => setTimeout(resolve, 100));
    return 'injected' in globalThis;
  });
  expect(ran).toBe(false);
});

test('the page cannot leave the app, open windows or use the microphone', async () => {
  const result = await page.evaluate(async () => {
    const popup = window.open('http://example.com');
    const microphone = await navigator.mediaDevices.getUserMedia({ audio: true }).then(
      () => 'allowed',
      (error) => error.name,
    );
    location.href = 'https://example.com/';
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { popup: popup === null, microphone };
  });
  expect(result).toEqual({ popup: true, microphone: 'NotAllowedError' });
  expect(page.url()).toBe('app://chobblr/');
  expect(app.windows()).toHaveLength(1);
});

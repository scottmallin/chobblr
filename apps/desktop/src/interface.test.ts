import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeAll, expect, test } from 'vitest';
import { contentPolicy, serveInterface } from './interface';

let folder: string;
beforeAll(async () => {
  const parent = await mkdtemp(path.join(tmpdir(), 'chobblr-'));
  folder = path.join(parent, 'out');
  await mkdir(folder);
  await mkdir(path.join(parent, 'out-other'));
  await writeFile(path.join(folder, 'index.html'), '<script>hello()</script>');
  await writeFile(path.join(parent, 'secret.txt'), 'secret');
  await writeFile(path.join(parent, 'out-other', 'secret.txt'), 'secret');
});

test('serves the start page with a content policy', async () => {
  const response = await serveInterface(folder, 'app://chobblr/');
  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Security-Policy')).toContain("default-src 'none'");
});

test.each([
  'app://chobblr/%2e%2e%2fsecret.txt',
  'app://chobblr/..%5csecret.txt',
  'app://chobblr/%2e%2e%2fout-other%2fsecret.txt',
  'app://chobblr/missing.js',
  'app://chobblr/index.html%00.js',
])('refuses %s', async (url) => {
  expect((await serveInterface(folder, url)).status).toBe(404);
});

test('allows inline scripts by exact content only', () => {
  const policy = contentPolicy('<script src="/a.js"></script><script>hello()</script>');
  expect(policy.match(/'sha256-/g)).toHaveLength(1);
  expect(policy).not.toMatch(/script-src[^;]*unsafe/);
});

// Builds the interface against a stand-in backend, then drives the real desktop app.
import { spawnSync } from 'node:child_process';
import { pnpm } from './pnpm.mjs';

const env = { ...process.env, NEXT_PUBLIC_API_URL: 'http://localhost:8199' };
for (const args of [
  ['--filter', '@chobblr/web', 'build'],
  ['--filter', '@chobblr/desktop', 'build'],
  ['--filter', '@chobblr/desktop', 'test:e2e'],
]) {
  const { status } = spawnSync(...pnpm(...args), { env, stdio: 'inherit' });
  if (status !== 0) process.exit(status ?? 1);
}

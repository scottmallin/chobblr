// `pnpm dev`: services, interface and desktop app together. Ctrl+C or closing the window stops
// the interface and app; services keep running until `pnpm stop`.
import { spawn, spawnSync } from 'node:child_process';
import { ensureEnv } from './env.mjs';
import { pnpm } from './pnpm.mjs';

const root = new URL('..', import.meta.url);
const children = [];

function run(command, args, options = {}) {
  const child = spawn(command, args, { cwd: root, stdio: 'inherit', ...options });
  children.push(child);
  return child;
}

const runPnpm = (args, env) => run(...pnpm(...args), { env: { ...process.env, ...env } });

function stop(code = 0) {
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']);
    else child.kill();
  }
  process.exit(code);
}

if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  console.error('Docker is not running. Start Docker Desktop, then run `pnpm dev` again.');
  process.exit(1);
}

ensureEnv();
console.log('Starting services. The first run compiles the backend, which takes a few minutes.');
const up = spawnSync('docker', ['compose', 'up', '-d', '--build', '--wait'], { cwd: root, stdio: 'inherit' });
if (up.status !== 0) {
  console.error('A service did not start. See `docker compose logs`.');
  process.exit(1);
}

process.on('SIGINT', () => stop());
run('docker', ['compose', 'watch', '--no-up', '--quiet'], { stdio: ['ignore', 'ignore', 'inherit'] });
runPnpm(['--filter', '@chobblr/web', 'dev']);

const page = 'http://localhost:3000';
const deadline = Date.now() + 60_000;
while (
  !(await fetch(page).then(
    (r) => r.ok,
    () => false,
  ))
) {
  if (Date.now() > deadline) {
    console.error(`The interface did not start at ${page}.`);
    stop(1);
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
}
runPnpm(['--filter', '@chobblr/desktop', 'start'], { CHOBBLR_DEV_URL: page }).on('exit', () => stop());

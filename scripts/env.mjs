// Creates .env with fresh random secrets the first time. Never overwrites an existing one.
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../.env', import.meta.url));

export function ensureEnv() {
  if (existsSync(file)) return;
  const secret = () => randomBytes(24).toString('hex');
  const lines = [
    '# Development secrets, created by `pnpm dev`. Not used in production. Do not commit.',
    `APP_KEY=base64:${randomBytes(32).toString('base64')}`,
    `POSTGRES_PASSWORD=${secret()}`,
    `REVERB_APP_KEY=${secret()}`,
    `REVERB_APP_SECRET=${secret()}`,
    `LIVEKIT_KEYS="chobblr: ${secret()}"`,
  ];
  writeFileSync(file, `${lines.join('\n')}\n`, { mode: 0o600 });
  console.log('Created .env with new development secrets.');
}

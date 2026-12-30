// pnpm can be a native program or a JavaScript file, depending on how it was installed.
export function pnpm(...args) {
  const path = process.env.npm_execpath;
  if (!path) throw new Error('Run this through pnpm, for example `pnpm dev`.');
  return /\.[cm]?js$/.test(path) ? [process.execPath, [path, ...args]] : [path, args];
}

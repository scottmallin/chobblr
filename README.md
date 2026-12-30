# Chobblr

An invite-only, end-to-end encrypted chat, voice and video app for gaming friend groups. The person running it cannot read your messages or listen to your calls.

**Status: early development.** The foundations are in place, but there is nothing to chat with yet, and no encryption in the app so far. Do not rely on it.

- [What it does](docs/SPEC.md)
- [Build plan](docs/BUILD-PLAN.md)
- [Terms we use](GLOSSARY.md)
- [Why it is built this way](docs/adr/)

## Run it on your computer

You need [Node.js 24](https://nodejs.org) or later, [pnpm](https://pnpm.io/installation), and [Docker Desktop](https://www.docker.com/products/docker-desktop/), which must be running. Rust runs inside Docker, so you do not need to install it.

```
pnpm install
pnpm dev
```

The first start compiles the backend and takes a few minutes. The app then opens and shows whether each service is running. Closing it leaves the services running; `pnpm stop` stops them and keeps your data.

Changes to the interface appear at once. Changes to the backend restart it.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the services, interface and desktop app |
| `pnpm stop` | Stops the services |
| `pnpm lint` and `pnpm format` | Check, or fix, the TypeScript code |
| `pnpm typecheck` | Checks types |
| `pnpm test` | Tests the interface and desktop code |
| `pnpm test:desktop` | Opens the real app and tests it |
| `pnpm api:check` and `pnpm api:format` | Check, or fix, the Rust code |
| `pnpm api:test` | Tests the backend, using a temporary database |
| `docker compose logs -f api` | Shows what the backend is doing |

## Where things are

| Folder | Contents |
|---|---|
| `apps/api` | Laravel Rust backend |
| `apps/web` | Next.js interface, exported as static files |
| `apps/desktop` | Electron app |
| `infra` | Containers for the services |
| `docs` | Spec, build plan and decision records |

Everything listens on this computer only, on ports 3000, 7880 to 7882, 8100 and 8180. Development secrets are generated on first run and saved in `.env`, which is not committed.

## Licence

[AGPL-3.0](LICENSE). To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md) first.

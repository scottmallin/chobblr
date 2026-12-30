# Chobblr backend

A JSON API built with Laravel for Rust. The interface lives in `apps/web`; there are no pages, views or Inertia here. Read the [spec](../../docs/SPEC.md), [glossary](../../GLOSSARY.md) and [decision records](../../docs/adr/) before changing behaviour. The backend must never be able to read messages, files, profiles or names of Communities and channels.

## Project layout

- `src/app.rs`: application configuration, migrations, auth and routing.
- `src/routes/api.rs`: routes, all under `/api`.
- `src/http/handlers/`: request handlers organised by resource.
- `src/models/`: database models and factories.
- `src/config/`: configuration, including who may call the API (`cors.rs`).
- `database/migrations/`: database migrations.
- `tests/`: feature tests (`#[laravel::test]`).

## Commands

Rust runs in Docker, so run these from the repository root:

- Test: `pnpm api:test` (uses a temporary database)
- Lint and check formatting: `pnpm api:check`
- Format: `pnpm api:format`
- App commands: `docker compose exec api cargo run -- <command>`, for example `route:list`

Bind `client::fake()` to a name in tests. Dropping it sends real requests.

## Conventions

- Check the installed framework docs first. Never guess Laravel for Rust APIs from Laravel PHP or other Rust frameworks—use the `writing-laravel-rust-apps` skill to locate and read the exact Markdown docs for the installed `laravel-rust` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, two-factor authentication, personal access tokens, password confirmation, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.

# Laravel Rust backend while it is in beta

The backend uses Laravel Rust, Laravel's official Rust framework, which entered public beta on 1 December 2026. It gives us familiar Laravel conventions and one language for the backend and the encryption library. We accept that releases before 1.0 may contain breaking changes, so we pin an exact version and upgrade deliberately.

## Consequences

- Its built-in WebSocket server is documented as for local development only, so production live updates need a separate Reverb server.
- Two-factor authentication is built in, but passkeys are not, so passkeys need a separate library.

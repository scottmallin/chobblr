use laravel::config::cors::{Allowed, Cors};
use laravel::config::{self, Env};
use laravel::time::ToSpan;

/// Only the desktop app and the local development page may read responses.
#[config::section]
fn cors(env: &Env) -> Cors {
    let origins = env
        .get::<String>("APP_ORIGINS")
        .unwrap_or_else(|| "app://chobblr".to_owned())
        .split(',')
        .map(|origin| origin.trim().parse().expect("APP_ORIGINS must list valid origins"))
        .collect();

    Cors {
        paths: vec!["api/*".to_owned()],
        methods: Allowed::Any,
        origins: Allowed::Only(origins),
        origin_patterns: Vec::new(),
        headers: Allowed::Any,
        exposed_headers: Vec::new(),
        max_age: Some(3600.seconds().into()),
        credentials: false,
    }
}

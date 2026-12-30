use std::time::Duration;

use laravel::config::Section;
use laravel::http::client;
use laravel::prelude::*;
use laravel::time::ToSpan;
use laravel::{db, redis};
use serde::Serialize;

use crate::config::services::Probes;

const LIMIT: Duration = Duration::from_secs(2);

#[derive(Serialize)]
pub struct Health {
    healthy: bool,
    services: Services,
}

#[derive(Serialize)]
struct Services {
    database: bool,
    queue: bool,
    live_updates: bool,
    calls: bool,
}

/// Reports whether each service the app depends on is answering right now. It names no versions,
/// addresses or errors, because anyone can call it.
pub async fn show(probes: Section<Probes>) -> Json<Health> {
    let (database, queue, live_updates, calls) = tokio::join!(
        within_limit(database()),
        within_limit(queue()),
        answers(&probes.live_updates),
        answers(&probes.calls),
    );

    Json(Health {
        healthy: database && queue && live_updates && calls,
        services: Services {
            database,
            queue,
            live_updates,
            calls,
        },
    })
}

async fn within_limit(check: impl Future<Output = bool>) -> bool {
    tokio::time::timeout(LIMIT, check).await.unwrap_or(false)
}

async fn database() -> bool {
    db::query!("SELECT 1").select_one().await.is_ok()
}

async fn queue() -> bool {
    redis::exists("chobblr:health").await.is_ok()
}

async fn answers(url: &str) -> bool {
    client::get(url)
        .timeout(2.seconds())
        .await
        .is_ok_and(|response| response.successful())
}

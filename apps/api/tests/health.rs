use laravel::http::client;
use laravel::testing::prelude::*;

const ALLOWED: &str = "app://chobblr";

#[laravel::test]
async fn it_is_healthy_when_every_service_answers(app: Application) {
    let _http = client::fake();

    app.get("/api/health").await.assert_ok().assert_json(json!({
        "healthy": true,
        "services": { "database": true, "queue": true, "live_updates": true, "calls": true },
    }));
}

#[laravel::test]
async fn it_names_the_service_that_is_down(app: Application) {
    let _http = client::fake().with("livekit*", client::failed_connection());

    app.get("/api/health").await.assert_ok().assert_json(json!({
        "healthy": false,
        "services": { "database": true, "queue": true, "live_updates": true, "calls": false },
    }));
}

#[laravel::test]
async fn only_the_app_may_read_responses(app: Application) {
    let _http = client::fake();

    app.get("/api/health")
        .header("Origin", ALLOWED)
        .await
        .assert_header("Access-Control-Allow-Origin", ALLOWED);
    app.get("/api/health")
        .header("Origin", "https://example.com")
        .await
        .assert_header_missing("Access-Control-Allow-Origin");
}

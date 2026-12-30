use laravel::config::Section;

/// Addresses the health check uses to ask each service whether it is running.
#[derive(Clone, Section)]
pub struct Probes {
    #[env("LIVE_UPDATES_HEALTH_URL", default = "http://reverb:8080/up")]
    pub live_updates: String,
    #[env("CALLS_HEALTH_URL", default = "http://livekit:7880/")]
    pub calls: String,
}

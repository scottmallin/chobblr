# Electron over Tauri for the first version

Tauri is the obvious fit for a project with a Rust backend, but on Linux it uses WebKitGTK, where WebRTC is still off by default, which puts calls in the planned AppImage at risk. Electron bundles the same Chromium engine on Windows and Linux, at the cost of a larger download. This is a decision for v1 and can be revisited if WebKitGTK support changes.

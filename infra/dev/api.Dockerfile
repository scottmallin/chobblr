FROM rust:1.101-bookworm
RUN rustup component add rustfmt clippy
WORKDIR /app

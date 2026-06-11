# Arb Scanner

Real-time cryptocurrency arbitrage scanner built with Rust and React.
Connects to Binance and Coinbase WebSocket feeds simultaneously, calculates 
the live spread between exchanges, and displays it on a dark-theme trading terminal UI.

## Live Demo

[arb-scanner-rust.vercel.app](https://arb-scanner-rust.vercel.app)
![Arb Scanner](screenshot.png)

Backend deployed on AWS EC2 (ap-northeast-1) — running as a systemd service with auto-restart.

## Stack

- **Backend:** Rust (Tokio, tokio-tungstenite, Axum)
- **Frontend:** React, Recharts
- **Infrastructure:** AWS EC2 (Tokyo), Nginx, SSL, Vercel

## Architecture
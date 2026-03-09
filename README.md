# Arb Scanner

Real-time cryptocurrency arbitrage scanner built with Rust and React.

Connects to Binance and Coinbase WebSocket feeds simultaneously, calculates the live spread between exchanges, and displays it on a dark-theme trading terminal UI.

## Live Demo
[prices.yumaya.live](https://prices.yumaya.live) *(coming soon)*

## Stack
- **Backend:** Rust (Tokio, tokio-tungstenite, axum)
- **Frontend:** React, Recharts
- **Infrastructure:** AWS EC2 (Tokyo), Nginx, SSL

## Architecture
```
Binance WS feed  ──┐
                   ├── mpsc channel ──> aggregator ──> broadcast channel ──> WebSocket server
Coinbase WS feed ──┘                                                                │
                                                                                    ▼
                                                                            React frontend
```

## Features
- Live BTC price feeds from two exchanges via WebSocket
- Real-time spread calculation
- Green/red flash on price movement
- Spread history chart (last 100 updates)
- Dark theme trading terminal UI

## Run Locally

**Backend**
```bash
cd backend
cargo run
```

**Frontend**
```bash
cd frontend
npm install
npm start
```

Frontend runs on `localhost:3000`, backend WebSocket on `localhost:3001/ws`.

mod aggregator;
mod exchanges;
mod price;
mod server;

use tokio::sync::{broadcast, mpsc};

#[tokio::main]
async fn main() {
    let (price_tx, price_rx) = mpsc::channel(100);
    let (broadcast_tx, _) = broadcast::channel(100);

    tokio::spawn(exchanges::binance::feed(price_tx.clone()));
    tokio::spawn(exchanges::coinbase::feed(price_tx.clone()));
    drop(price_tx);

    let state = server::AppState {
        tx: broadcast_tx.clone(),
    };

    let app = server::router(state);

    println!("WebSocket server listening on ws://localhost:3001/ws");

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();

    tokio::spawn(async move {
        axum::serve(listener, app).await.unwrap();
    });

    aggregator::run(price_rx, broadcast_tx).await;
}



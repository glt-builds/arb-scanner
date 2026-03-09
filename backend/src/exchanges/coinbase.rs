use futures_util::{SinkExt, StreamExt};
use serde::Deserialize;
use tokio::sync::mpsc::Sender;
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::Message;
use crate::price::PriceUpdate;

#[derive(Deserialize, Debug)]
struct CoinbaseMessage {
    channel: String,
    events: Vec<CoinbaseEvent>,
}

#[derive(Deserialize, Debug)]
struct CoinbaseEvent {
    tickers: Option<Vec<CoinbaseTicker>>,
}

#[derive(Deserialize, Debug)]
struct CoinbaseTicker {
    product_id: String,
    price: String,
}

pub async fn feed(tx: Sender<PriceUpdate>) {
    let url = "wss://advanced-trade-ws.coinbase.com";
    println!("[Coinbase] Connecting...");

    let (ws_stream, _) = connect_async(url).await.expect("Coinbase connect failed");
    let (mut write, mut read) = ws_stream.split();

    let subscribe = serde_json::json!({
        "type": "subscribe",
        "product_ids": ["BTC-USD"],
        "channel": "ticker"
    });

    write
        .send(Message::Text(subscribe.to_string().into()))
        .await
        .expect("Failed to send subscribe");

    println!("[Coinbase] Subscribed. Listening...\n");

    while let Some(msg) = read.next().await {
        match msg {
            Ok(Message::Text(text)) => {
                if let Ok(msg) = serde_json::from_str::<CoinbaseMessage>(&text) {
                    if msg.channel == "ticker" {
                        for event in msg.events {
                            if let Some(tickers) = event.tickers {
                                for ticker in tickers {
                                    if let Ok(price) = ticker.price.parse::<f64>() {
                                        let _ = tx.send(PriceUpdate {
                                            exchange: "Coinbase".to_string(),
                                            price,
                                        }).await;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            _ => {}
        }
    }
}
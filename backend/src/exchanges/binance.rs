use futures_util::StreamExt;
use serde::Deserialize;
use tokio::sync::mpsc::Sender;
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::Message;
use crate::price::PriceUpdate;

#[derive(Deserialize, Debug)]
struct BinancePrice {
    #[serde(rename = "s")]
    symbol: String,
    #[serde(rename = "c")]
    price: String,
}

pub async fn feed(tx: Sender<PriceUpdate>) {
    let url = "wss://stream.binance.com:9443/ws/btcusdt@ticker";
    println!("[Binance] Connecting...");

    let (ws_stream, _) = connect_async(url).await.expect("Binance connect failed");
    let (_, mut read) = ws_stream.split();

    while let Some(msg) = read.next().await {
        match msg {
            Ok(Message::Text(text)) => {
                if let Ok(ticker) = serde_json::from_str::<BinancePrice>(&text) {
                    if let Ok(price) = ticker.price.parse::<f64>() {
                        let _ = tx.send(PriceUpdate {
                            exchange: "Binance".to_string(),
                            price,
                        }).await;
                    }
                }
            }
            _ => {}
        }
    }
}
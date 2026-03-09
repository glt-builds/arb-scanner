use std::collections::HashMap;
use tokio::sync::mpsc::Receiver;
use tokio::sync::broadcast::Sender;
use crate::price::PriceUpdate;

pub async fn run(mut rx: Receiver<PriceUpdate>, broadcast: Sender<String>) {
    let mut latest: HashMap<String, f64> = HashMap::new();

    while let Some(update) = rx.recv().await {
        latest.insert(update.exchange.clone(), update.price);

        if let (Some(binance), Some(coinbase)) = (latest.get("Binance"), latest.get("Coinbase")) {
            let spread = coinbase - binance;
            let msg = serde_json::json!({
                "binance": binance,
                "coinbase": coinbase,
                "spread": spread,
            });
            let _ = broadcast.send(msg.to_string());
        }
    }
}
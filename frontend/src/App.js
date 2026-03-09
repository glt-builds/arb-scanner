import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const WS_URL = 'ws://localhost:3001/ws';

const HISTORY_SIZE = 100;

export default function App() {
  const [prices, setPrices] = useState({ binance: null, coinbase: null, spread: null });
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const prevPrices = useRef({ binance: null, coinbase: null });
  const [flash, setFlash] = useState({ binance: null, coinbase: null });

  useEffect(() => {
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Flash green/red on price change
      const newFlash = {};
      if (prevPrices.current.binance !== null) {
        newFlash.binance = data.binance > prevPrices.current.binance ? 'up' : data.binance < prevPrices.current.binance ? 'down' : null;
        newFlash.coinbase = data.coinbase > prevPrices.current.coinbase ? 'up' : data.coinbase < prevPrices.current.coinbase ? 'down' : null;
      }
      setFlash(newFlash);
      setTimeout(() => setFlash({}), 300);

      prevPrices.current = { binance: data.binance, coinbase: data.coinbase };

      setPrices(data);
      setHistory(prev => {
        const next = [...prev, { time: Date.now(), spread: parseFloat(data.spread.toFixed(2)) }];
        return next.slice(-HISTORY_SIZE);
      });
    };

    return () => ws.close();
  }, []);

  const spreadColor = prices.spread > 0 ? '#00ff88' : prices.spread < 0 ? '#ff4444' : '#888';
  const flashColor = (side) => flash[side] === 'up' ? '#00ff88' : flash[side] === 'down' ? '#ff4444' : '#e0e0e0';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>ARB SCANNER</span>
        <span style={{ ...styles.status, color: connected ? '#00ff88' : '#ff4444' }}>
          {connected ? '● LIVE' : '○ DISCONNECTED'}
        </span>
      </div>

      <div style={styles.priceRow}>
        <div style={styles.card}>
          <div style={styles.exchange}>BINANCE</div>
          <div style={{ ...styles.price, color: flashColor('binance') }}>
            ${prices.binance ? prices.binance.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '---'}
          </div>
          <div style={styles.pair}>BTC / USDT</div>
        </div>

        <div style={styles.spreadCard}>
          <div style={styles.exchange}>SPREAD</div>
          <div style={{ ...styles.spreadValue, color: spreadColor }}>
            {prices.spread !== null ? `$${prices.spread.toFixed(2)}` : '---'}
          </div>
          <div style={{ ...styles.pair, color: spreadColor }}>
            {prices.spread > 0 ? 'COINBASE PREMIUM' : prices.spread < 0 ? 'BINANCE PREMIUM' : '---'}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.exchange}>COINBASE</div>
          <div style={{ ...styles.price, color: flashColor('coinbase') }}>
            ${prices.coinbase ? prices.coinbase.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '---'}
          </div>
          <div style={styles.pair}>BTC / USD</div>
        </div>
      </div>

      <div style={styles.chartContainer}>
        <div style={styles.chartTitle}>SPREAD HISTORY (last {HISTORY_SIZE} updates)</div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={history}>
            <XAxis dataKey="time" hide />
            <YAxis
              domain={['auto', 'auto']}
              tickFormatter={v => `$${v}`}
              stroke="#444"
              tick={{ fill: '#888', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ background: '#1a1a1a', border: '1px solid #333', color: '#e0e0e0' }}
              formatter={v => [`$${v}`, 'Spread']}
              labelFormatter={() => ''}
            />
            <Line
              type="monotone"
              dataKey="spread"
              stroke="#00ff88"
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: '#0d0d0d',
    minHeight: '100vh',
    color: '#e0e0e0',
    fontFamily: "'Courier New', monospace",
    padding: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    borderBottom: '1px solid #222',
    paddingBottom: '16px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    letterSpacing: '4px',
    color: '#ffffff',
  },
  status: {
    fontSize: '13px',
    letterSpacing: '2px',
  },
  priceRow: {
    display: 'flex',
    gap: '16px',
    marginBottom: '32px',
  },
  card: {
    flex: 1,
    background: '#111',
    border: '1px solid #222',
    borderRadius: '4px',
    padding: '24px',
    textAlign: 'center',
  },
  spreadCard: {
    flex: 1,
    background: '#111',
    border: '1px solid #333',
    borderRadius: '4px',
    padding: '24px',
    textAlign: 'center',
  },
  exchange: {
    fontSize: '11px',
    letterSpacing: '3px',
    color: '#666',
    marginBottom: '12px',
  },
  price: {
    fontSize: '36px',
    fontWeight: 'bold',
    transition: 'color 0.3s',
    marginBottom: '8px',
  },
  spreadValue: {
    fontSize: '36px',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  pair: {
    fontSize: '11px',
    letterSpacing: '2px',
    color: '#555',
  },
  chartContainer: {
    background: '#111',
    border: '1px solid #222',
    borderRadius: '4px',
    padding: '24px',
  },
  chartTitle: {
    fontSize: '11px',
    letterSpacing: '3px',
    color: '#666',
    marginBottom: '16px',
  },
};
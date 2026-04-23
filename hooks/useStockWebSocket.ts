import { useEffect, useState, useRef } from 'react';

interface TradeData {
  p: number; // Price
  s: string; // Symbol
  t: number; // Timestamp (Unix ms)
  v: number; // Volume
}

interface WebSocketMessage {
  type: string;
  data: TradeData[];
}

export const useStockWebSocket = (symbol: string) => {
  const [price, setPrice] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Only connect if we have a key and are on the client
    const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!apiKey || !symbol || typeof window === 'undefined') return;

    // Use a separate function to handle connection to allow retry/cleanup
    const connect = () => {
      const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log(`Connected to Finnhub WebSocket for ${symbol}`);
        setIsConnected(true);
        ws.send(JSON.stringify({ type: 'subscribe', symbol: symbol }));
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          if (message.type === 'trade' && message.data && message.data.length > 0) {
            // Get the latest trade
            const latestTrade = message.data[message.data.length - 1];
            if (latestTrade.s === symbol) {
              setPrice(latestTrade.p);
              setLastUpdated(new Date(latestTrade.t)); 
            }
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('Disconnected from Finnhub WebSocket');
        setIsConnected(false);
      };
    };

    connect();

    return () => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: 'unsubscribe', symbol: symbol }));
        socketRef.current.close();
      }
    };
  }, [symbol]);

  return { price, lastUpdated, isConnected };
};

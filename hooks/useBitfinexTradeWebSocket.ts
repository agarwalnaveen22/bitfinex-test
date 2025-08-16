import { BITFINEX_WS_URL } from '@/constants/URLs';
import { useEffect, useRef, useState } from 'react';

export type TradeItem = [id: number, time: number, price: number, count: number, amount: number];
export type TradeData = TradeItem[];

export type BitfinexTradeMessage = 
  { event: 'subscribed', channel: 'trades', chanId: number, symbol: string, pair: string }

export const useBitfinexTrade = (
  symbol: string = 'tBTCUSD',
) => {
  const [isConnected, setIsConnected] = useState(false);
  const [tradeData, setTradeData] = useState<TradeData>([]);
  

  const ws = useRef<WebSocket | null>(null);

  const processTradeUpdate = (data: TradeItem | TradeItem[]) => {
    const updates = Array.isArray(data[0]) ? data as TradeItem[] : [data as TradeItem];

    const tradeData: TradeData = [];

    updates.forEach(([id, time, price, count, amount]) => {
      if (count > 0) {
        tradeData.push([id, time, price, count, amount]);
      }
    });

    setTradeData(prevData => {
        const updatedTrades = [...prevData];
        tradeData.forEach(([id, time, price, count, amount]) => {
          const index = updatedTrades.findIndex(b => b[0] === id);
          if (index >= 0) {
            if (count === 0) {
              updatedTrades.splice(index, 1);
            } else {
              updatedTrades[index] = [id, time, price, count, amount];
            }
          } else if (count > 0) {
            updatedTrades.push([id, time, price, count, amount]);
          }
        });
        return updatedTrades.sort((a, b) => b[0] - a[0]); // Sort trades descending
      });

  };

  useEffect(() => {
    ws.current = new WebSocket(BITFINEX_WS_URL);

    ws.current.onopen = () => {
      setIsConnected(true);
      const subscribeMsg = JSON.stringify({
        event: 'subscribe',
        channel: 'trades',
        symbol,
        
      });
      ws.current?.send(subscribeMsg);
    };

    ws.current.onmessage = (event) => {
      try {
        const data: BitfinexTradeMessage = JSON.parse(event.data);
        

        if (Array.isArray(data)) {
            const [_, updateData] = data;
          // Heartbeat message
          if (updateData === 'hb') return;

          processTradeUpdate(updateData);
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.current.onclose = () => {
      setIsConnected(false);
    };

    return () => {
      if (ws.current && isConnected) {
        ws.current.close();
      }
    };
  }, [symbol, isConnected]);

  return { isConnected, tradeData };
};
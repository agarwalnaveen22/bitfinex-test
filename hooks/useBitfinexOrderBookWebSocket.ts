import { BITFINEX_WS_URL } from '@/constants/URLs';
import { useEffect, useRef, useState } from 'react';
export type OrderBookItem = [price: number, count: number, amount: number];
export type OrderBookData = OrderBookItem[];

export type Precision = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export type BitfinexBookMessage = 
  { event: 'subscribed', channel: 'book', chanId: number, symbol: string, prec: string, freq: string, len: string, subId: string }

export const useBitfinexOrderBook = (
  symbol: string = 'tBTCUSD',
  precision: Precision = 'P0',
) => {
  const [isConnected, setIsConnected] = useState(false);
  const [bookData, setBookData] = useState<OrderBookData>([]);
  

  const ws = useRef<WebSocket | null>(null);

  const processBookUpdate = (data: OrderBookItem | OrderBookItem[]) => {
    const updates = Array.isArray(data[0]) ? data as OrderBookItem[] : [data as OrderBookItem];
    
    const orderBookData: OrderBookData = [];

    updates.forEach(([price, count, amount]) => {
      if (count > 0) {
        orderBookData.push([price, count, amount]);
      }
    });

    setBookData(prevData => {
        const updatedBids = [...prevData];
        orderBookData.forEach(([price, count, amount]) => {
          const index = updatedBids.findIndex(b => b[0] === price);
          if (index >= 0) {
            if (count === 0) {
              updatedBids.splice(index, 1);
            } else {
              updatedBids[index] = [price, count, amount];
            }
          } else if (count > 0) {
            updatedBids.push([price, count, amount]);
          }
        });
        return updatedBids.sort((a, b) => b[0] - a[0]); // Sort bids descending
      });

  };

  useEffect(() => {
    ws.current = new WebSocket(BITFINEX_WS_URL);

    ws.current.onopen = () => {
      setIsConnected(true);
      const subscribeMsg = JSON.stringify({
        event: 'subscribe',
        channel: 'book',
        symbol,
        prec: precision,
        freq: 'F0',
        len: '25' ,
        subId: `sub-${symbol}-${precision}`, 
      });
      ws.current?.send(subscribeMsg);
    };

    ws.current.onmessage = (event) => {
      try {
        const data: BitfinexBookMessage = JSON.parse(event.data);
      
         

        if (Array.isArray(data)) {
            const [_, updateData] = data;
          
          // Heartbeat message
          if (updateData === 'hb') return;
          
          processBookUpdate(updateData);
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
  }, [symbol, precision, isConnected]);

  return { isConnected, bookData };
};
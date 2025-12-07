// Custom hook for WebSocket connection
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { BinanceWebSocketClient } from "@/lib/binanceWebSocket";
import {
  BinanceTickerData,
  BinanceBookTicker,
  BinanceDepthUpdate,
} from "@/types";

interface UseWebSocketOptions {
  autoConnect?: boolean;
  useCombinedStream?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { autoConnect = true, useCombinedStream = true } = options;
  
  const clientRef = useRef<BinanceWebSocketClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Event | null>(null);

  // Initialize WebSocket client
  useEffect(() => {
    if (!clientRef.current) {
      clientRef.current = new BinanceWebSocketClient(
        "wss://stream.binance.com:9443",
        useCombinedStream
      );

      // Set up event handlers
      clientRef.current.onConnect(() => {
        setIsConnected(true);
        setError(null);
      });

      clientRef.current.onDisconnect(() => {
        setIsConnected(false);
      });

      clientRef.current.onError((err) => {
        setError(err);
        setIsConnected(false);
      });
    }

    return () => {
      if (clientRef.current) {
        clientRef.current.disconnect();
        clientRef.current = null;
      }
    };
  }, [useCombinedStream]);

  // Auto connect
  useEffect(() => {
    if (autoConnect && clientRef.current && !isConnected) {
      clientRef.current.connect();
    }
  }, [autoConnect, isConnected]);

  const connect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.connect();
    }
  }, []);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
    }
  }, []);

  const subscribe = useCallback((streams: string[]) => {
    if (clientRef.current) {
      clientRef.current.subscribe(streams);
    }
  }, []);

  const unsubscribe = useCallback((streams: string[]) => {
    if (clientRef.current) {
      clientRef.current.unsubscribe(streams);
    }
  }, []);

  const onTicker = useCallback((handler: (data: BinanceTickerData) => void) => {
    if (clientRef.current) {
      clientRef.current.onTicker(handler);
    }
  }, []);

  const onBookTicker = useCallback(
    (handler: (data: BinanceBookTicker) => void) => {
      if (clientRef.current) {
        clientRef.current.onBookTicker(handler);
      }
    },
    []
  );

  const onDepth = useCallback(
    (handler: (data: BinanceDepthUpdate) => void) => {
      if (clientRef.current) {
        clientRef.current.onDepth(handler);
      }
    },
    []
  );

  return {
    isConnected,
    error,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    onTicker,
    onBookTicker,
    onDepth,
  };
}


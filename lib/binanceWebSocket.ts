// Binance WebSocket Client
import {
  BinanceTickerData,
  BinanceBookTicker,
  BinanceDepthUpdate,
  CryptoPrice,
  MarketDepth,
} from "@/types";

type MessageHandler = (data: any) => void;
type ErrorHandler = (error: Event) => void;

export class BinanceWebSocketClient {
  private ws: WebSocket | null = null;
  private baseUrl: string;
  private useCombinedStream: boolean;
  private subscriptions: Set<string> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3 seconds
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pingInterval: NodeJS.Timeout | null = null;
  private messageId = 1;
  private isConnected = false;
  private isConnecting = false;

  // Event handlers
  private onTickerHandler: MessageHandler | null = null;
  private onBookTickerHandler: MessageHandler | null = null;
  private onDepthHandler: MessageHandler | null = null;
  private onErrorHandler: ErrorHandler | null = null;
  private onConnectHandler: (() => void) | null = null;
  private onDisconnectHandler: (() => void) | null = null;

  constructor(
    baseUrl: string = "wss://stream.binance.com:9443",
    useCombinedStream: boolean = true
  ) {
    this.baseUrl = baseUrl;
    this.useCombinedStream = useCombinedStream;
  }

  /**
   * Connect to Binance WebSocket
   */
  connect(): void {
    if (this.isConnected || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    this.reconnectAttempts = 0;

    try {
      // Use combined stream if we have multiple subscriptions, otherwise raw stream
      const url = this.useCombinedStream && this.subscriptions.size > 0
        ? `${this.baseUrl}/stream?streams=${Array.from(this.subscriptions).join("/")}`
        : `${this.baseUrl}/ws`;

      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log("WebSocket connected to Binance");
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;

        // Set up ping interval (Binance sends ping every 20 seconds)
        this.setupPingPong();

        // Subscribe to existing subscriptions if using raw stream
        if (!this.useCombinedStream && this.subscriptions.size > 0) {
          this.subscribe(Array.from(this.subscriptions));
        }

        if (this.onConnectHandler) {
          this.onConnectHandler();
        }
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(event);
      };

      this.ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        if (this.onErrorHandler) {
          this.onErrorHandler(error);
        }
      };

      this.ws.onclose = () => {
        console.log("WebSocket disconnected");
        this.isConnected = false;
        this.isConnecting = false;
        this.cleanup();

        if (this.onDisconnectHandler) {
          this.onDisconnectHandler();
        }

        // Attempt reconnection
        this.attemptReconnect();
      };
    } catch (error) {
      console.error("Failed to create WebSocket:", error);
      this.isConnecting = false;
      this.attemptReconnect();
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.cleanup();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.isConnected = false;
    this.isConnecting = false;
  }

  /**
   * Subscribe to streams
   */
  subscribe(streams: string[]): void {
    streams.forEach((stream) => {
      this.subscriptions.add(stream.toLowerCase());
    });

    if (!this.isConnected || !this.ws) {
      // Will subscribe when connected
      return;
    }

    // Send subscribe message
    const message = {
      method: "SUBSCRIBE",
      params: streams.map((s) => s.toLowerCase()),
      id: this.messageId++,
    };

    this.ws.send(JSON.stringify(message));
  }

  /**
   * Unsubscribe from streams
   */
  unsubscribe(streams: string[]): void {
    streams.forEach((stream) => {
      this.subscriptions.delete(stream.toLowerCase());
    });

    if (!this.isConnected || !this.ws) {
      return;
    }

    const message = {
      method: "UNSUBSCRIBE",
      params: streams.map((s) => s.toLowerCase()),
      id: this.messageId++,
    };

    this.ws.send(JSON.stringify(message));
  }

  /**
   * List current subscriptions
   */
  listSubscriptions(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      if (!this.isConnected || !this.ws) {
        reject(new Error("WebSocket not connected"));
        return;
      }

      const id = this.messageId++;
      const message = {
        method: "LIST_SUBSCRIPTIONS",
        id,
      };

      const timeout = setTimeout(() => {
        reject(new Error("Timeout waiting for subscription list"));
      }, 5000);

      const originalOnMessage = this.ws.onmessage;
      const wsRef = this.ws;
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.id === id) {
            clearTimeout(timeout);
            wsRef.onmessage = originalOnMessage;
            if (data.result) {
              resolve(data.result);
            } else {
              reject(new Error("Invalid response"));
            }
          } else {
            if (originalOnMessage) {
              originalOnMessage.call(wsRef, event);
            }
          }
        } catch (error) {
          if (originalOnMessage) {
            originalOnMessage.call(wsRef, event);
          }
        }
      };

      this.ws.send(JSON.stringify(message));
    });
  }

  /**
   * Set handler for ticker updates
   */
  onTicker(handler: MessageHandler): void {
    this.onTickerHandler = handler;
  }

  /**
   * Set handler for book ticker updates
   */
  onBookTicker(handler: MessageHandler): void {
    this.onBookTickerHandler = handler;
  }

  /**
   * Set handler for depth updates
   */
  onDepth(handler: MessageHandler): void {
    this.onDepthHandler = handler;
  }

  /**
   * Set error handler
   */
  onError(handler: ErrorHandler): void {
    this.onErrorHandler = handler;
  }

  /**
   * Set connect handler
   */
  onConnect(handler: () => void): void {
    this.onConnectHandler = handler;
  }

  /**
   * Set disconnect handler
   */
  onDisconnect(handler: () => void): void {
    this.onDisconnectHandler = handler;
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);

      // Handle ping frame
      if (data === "ping" || (typeof data === "object" && data.ping)) {
        this.sendPong();
        return;
      }

      // Handle combined stream format
      if (data.stream && data.data) {
        this.processStreamData(data.stream, data.data);
        return;
      }

      // Handle raw stream format
      if (data.e) {
        // Event type exists, it's a raw stream message
        this.processStreamData(null, data);
        return;
      }

      // Handle subscription responses
      if (data.result !== undefined && data.id !== undefined) {
        // This is a response to subscribe/unsubscribe
        return;
      }
    } catch (error) {
      console.error("Error parsing WebSocket message:", error);
    }
  }

  /**
   * Process stream data based on event type
   */
  private processStreamData(streamName: string | null, data: any): void {
    const eventType = data.e || streamName?.split("@")[1];

    switch (eventType) {
      case "24hrTicker":
      case "24hrMiniTicker":
        if (this.onTickerHandler) {
          const tickerData: BinanceTickerData = data;
          this.onTickerHandler(tickerData);
        }
        break;

      case "bookTicker":
        if (this.onBookTickerHandler) {
          const bookTicker: BinanceBookTicker = data;
          this.onBookTickerHandler(bookTicker);
        }
        break;

      case "depthUpdate":
        if (this.onDepthHandler) {
          const depthUpdate: BinanceDepthUpdate = data;
          this.onDepthHandler(depthUpdate);
        }
        break;

      default:
        // Unknown event type, log for debugging
        console.log("Unknown event type:", eventType, data);
    }
  }

  /**
   * Setup ping/pong mechanism
   * Binance sends ping every 20 seconds, we need to respond with pong
   */
  private setupPingPong(): void {
    // Clear any existing interval
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }

    // Send unsolicited pong every 30 seconds to keep connection alive
    // (Binance recommends empty payload for unsolicited pongs)
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        // Send empty pong frame
        this.ws.send(JSON.stringify({}));
      }
    }, 30000);
  }

  /**
   * Send pong response to ping
   */
  private sendPong(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      // Send pong with empty payload
      this.ws.send(JSON.stringify({}));
    }
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("Max reconnection attempts reached");
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(
      `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`
    );

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  /**
   * Cleanup intervals and timers
   */
  private cleanup(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}


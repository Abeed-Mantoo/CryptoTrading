// WebSocket Message Types
export interface BinancePriceData {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  c?: string; // Close price (for ticker)
  p?: string; // Price change
  P?: string; // Price change percent
  o?: string; // Open price
  h?: string; // High price
  l?: string; // Low price
  v?: string; // Volume
  q?: string; // Quote volume
}

export interface BinanceTickerData extends BinancePriceData {
  c: string; // Last price
  p: string; // Price change
  P: string; // Price change percent
  o: string; // Open price
  h: string; // High price
  l: string; // Low price
  v: string; // Volume
  q: string; // Quote volume
}

export interface BinanceBookTicker {
  u: number; // Order book update ID
  s: string; // Symbol
  b: string; // Best bid price
  B: string; // Best bid quantity
  a: string; // Best ask price
  A: string; // Best ask quantity
}

export interface BinanceDepthUpdate {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  U: number; // First update ID
  u: number; // Final update ID
  b: [string, string][]; // Bids [price, quantity]
  a: [string, string][]; // Asks [price, quantity]
}

// Application Types
export interface CryptoPrice {
  symbol: string;
  price: string;
  change24h: string;
  changePercent24h: string;
  volume24h: string;
  high24h: string;
  low24h: string;
  lastUpdate: number;
}

export interface Transaction {
  id: string;
  symbol: string;
  type: "buy" | "sell";
  quantity: number;
  price: number;
  total: number;
  timestamp: number;
  orderType?: "market" | "limit" | "stop-loss";
  limitPrice?: number;
  stopPrice?: number;
  status?: "pending" | "filled" | "cancelled";
}

export interface PendingOrder {
  id: string;
  symbol: string;
  type: "buy" | "sell";
  quantity: number;
  orderType: "limit" | "stop-loss";
  limitPrice?: number;
  stopPrice?: number;
  status: "pending";
  timestamp: number;
}

export interface PriceHistoryPoint {
  timestamp: number;
  price: number;
  volume?: number;
}

export interface Holding {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
}

export interface Wallet {
  balance: number; // USDT balance
  holdings: Holding[];
  totalValue: number;
}

export interface MarketDepth {
  symbol: string;
  bids: [string, string][]; // [price, quantity]
  asks: [string, string][]; // [price, quantity]
  lastUpdateId: number;
}



// Utility functions for parsing Binance WebSocket data
import {
  BinanceTickerData,
  BinanceBookTicker,
  CryptoPrice,
} from "@/types";

/**
 * Convert Binance ticker data to CryptoPrice format
 */
export function parseTickerToCryptoPrice(
  ticker: BinanceTickerData
): CryptoPrice {
  return {
    symbol: ticker.s,
    price: ticker.c,
    change24h: ticker.p || "0",
    changePercent24h: ticker.P || "0",
    volume24h: ticker.v || "0",
    high24h: ticker.h || ticker.c,
    low24h: ticker.l || ticker.c,
    lastUpdate: ticker.E,
  };
}

/**
 * Format symbol for display (e.g., BTCUSDT -> BTC/USDT)
 */
export function formatSymbol(symbol: string): string {
  // Common quote currencies
  const quoteCurrencies = ["USDT", "BTC", "ETH", "BNB", "BUSD", "USDC"];
  
  for (const quote of quoteCurrencies) {
    if (symbol.endsWith(quote)) {
      const base = symbol.slice(0, -quote.length);
      return `${base}/${quote}`;
    }
  }
  
  return symbol;
}

/**
 * Format price with appropriate decimals
 */
export function formatPrice(price: string | number, decimals: number = 2): string {
  const numPrice = typeof price === "string" ? parseFloat(price) : price;
  if (isNaN(numPrice)) return "0.00";
  
  return numPrice.toFixed(decimals);
}

/**
 * Format large numbers (e.g., 1000000 -> 1M)
 */
export function formatLargeNumber(num: string | number): string {
  const value = typeof num === "string" ? parseFloat(num) : num;
  if (isNaN(value)) return "0";

  if (value >= 1e9) {
    return (value / 1e9).toFixed(2) + "B";
  }
  if (value >= 1e6) {
    return (value / 1e6).toFixed(2) + "M";
  }
  if (value >= 1e3) {
    return (value / 1e3).toFixed(2) + "K";
  }
  return value.toFixed(2);
}

/**
 * Format percentage change
 */
export function formatPercentChange(percent: string | number): string {
  const value = typeof percent === "string" ? parseFloat(percent) : percent;
  if (isNaN(value)) return "0.00%";
  
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Get color class based on price change
 */
export function getPriceChangeColor(changePercent: string | number): string {
  const value = typeof changePercent === "string" 
    ? parseFloat(changePercent) 
    : changePercent;
  
  if (isNaN(value)) return "text-gray-500";
  
  if (value > 0) return "text-green-500";
  if (value < 0) return "text-red-500";
  return "text-gray-500";
}

/**
 * Create stream name for Binance WebSocket
 */
export function createStreamName(symbol: string, streamType: string): string {
  return `${symbol.toLowerCase()}@${streamType}`;
}

/**
 * Get popular cryptocurrency symbols
 */
export function getPopularSymbols(): string[] {
  return [
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "SOLUSDT",
    "XRPUSDT",
    "ADAUSDT",
    "DOGEUSDT",
    "DOTUSDT",
    "MATICUSDT",
    "AVAXUSDT",
  ];
}




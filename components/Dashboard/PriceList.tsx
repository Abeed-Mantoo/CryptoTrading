"use client";

import { useTrading } from "@/context/TradingContext";
import PriceCard from "./PriceCard";
import PriceSearch from "./PriceSearch";
import { CryptoPrice } from "@/types";
import { useMemo, useState } from "react";
import { formatSymbol } from "@/lib/binanceUtils";

export default function PriceList() {
  const { prices, setSelectedSymbol, isConnected } = useTrading();
  const [searchQuery, setSearchQuery] = useState("");

  // Convert Map to array, filter by search, and sort by symbol
  const priceArray = useMemo(() => {
    let filtered = Array.from(prices.values());
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((price) => {
        const symbol = formatSymbol(price.symbol).toLowerCase();
        return symbol.includes(query) || price.symbol.toLowerCase().includes(query);
      });
    }
    
    return filtered.sort((a, b) => a.symbol.localeCompare(b.symbol));
  }, [prices, searchQuery]);

  const handleCardClick = (symbol: string) => {
    setSelectedSymbol(symbol);
  };

  if (!isConnected) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600 dark:border-yellow-400 mr-3"></div>
          <p className="text-yellow-800 dark:text-yellow-200">
            Connecting to Binance WebSocket...
          </p>
        </div>
      </div>
    );
  }

  if (priceArray.length === 0) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
        <p className="text-blue-800 dark:text-blue-200">
          Waiting for price data... Prices will appear here once received.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Live Prices
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {priceArray.length} {priceArray.length === 1 ? "cryptocurrency" : "cryptocurrencies"}
        </span>
      </div>
      
      <PriceSearch onSearch={setSearchQuery} />
      
      {searchQuery && priceArray.length === 0 && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No cryptocurrencies found matching &quot;{searchQuery}&quot;
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {priceArray.map((price: CryptoPrice) => (
          <PriceCard
            key={price.symbol}
            price={price}
            onClick={() => handleCardClick(price.symbol)}
          />
        ))}
      </div>
    </div>
  );
}


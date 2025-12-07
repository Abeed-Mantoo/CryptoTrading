"use client";

import { CryptoPrice } from "@/types";
import {
  formatSymbol,
  formatPrice,
  formatPercentChange,
  formatLargeNumber,
  getPriceChangeColor,
} from "@/lib/binanceUtils";
import { useTrading } from "@/context/TradingContext";
import { useMemo } from "react";

interface PriceCardProps {
  price: CryptoPrice;
  onClick?: () => void;
}

export default function PriceCard({ price, onClick }: PriceCardProps) {
  const { wallet } = useTrading();
  
  // Check if user has holdings for this symbol
  const holding = useMemo(() => {
    return wallet.holdings.find((h) => h.symbol === price.symbol);
  }, [wallet.holdings, price.symbol]);

  const changePercent = parseFloat(price.changePercent24h);
  const priceValue = parseFloat(price.price);
  const changeColor = getPriceChangeColor(changePercent);
  const isPositive = changePercent > 0;

  return (
    <div
      onClick={onClick}
      className={`
        bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 
        border-l-4 transition-all duration-200
        hover:shadow-lg cursor-pointer
        ${isPositive ? "border-green-500" : changePercent < 0 ? "border-red-500" : "border-gray-300"}
      `}
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {formatSymbol(price.symbol)}
          </h3>
          {holding && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Holding: {holding.quantity.toFixed(6)} {formatSymbol(price.symbol).split("/")[0]}
            </p>
          )}
        </div>
        <div className={`text-right ${changeColor}`}>
          <div className="text-2xl font-bold">
            ${formatPrice(priceValue, priceValue > 1000 ? 2 : priceValue > 1 ? 4 : 8)}
          </div>
          <div className="text-sm font-semibold">
            {isPositive ? "↑" : changePercent < 0 ? "↓" : "—"} {formatPercentChange(changePercent)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">24h High</p>
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            ${formatPrice(price.high24h)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">24h Low</p>
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            ${formatPrice(price.low24h)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">24h Volume</p>
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {formatLargeNumber(price.volume24h)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Change</p>
          <p className={`text-sm font-medium ${changeColor}`}>
            ${formatPrice(Math.abs(parseFloat(price.change24h)))}
          </p>
        </div>
      </div>
    </div>
  );
}


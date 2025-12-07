"use client";

import { useTrading } from "@/context/TradingContext";
import { formatSymbol } from "@/lib/binanceUtils";
import { getPopularSymbols } from "@/lib/binanceUtils";

interface SymbolSelectorProps {
  selectedSymbol: string | null;
  onSelect: (symbol: string) => void;
}

export default function SymbolSelector({
  selectedSymbol,
  onSelect,
}: SymbolSelectorProps) {
  const { prices } = useTrading();
  const popularSymbols = getPopularSymbols();

  // Get available symbols from prices
  const availableSymbols = Array.from(prices.keys()).sort();

  const symbolsToShow = availableSymbols.length > 0 
    ? availableSymbols 
    : popularSymbols;

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Select Cryptocurrency
      </label>
      <div className="flex flex-wrap gap-2">
        {symbolsToShow.map((symbol) => {
          const isSelected = selectedSymbol === symbol;
          return (
            <button
              key={symbol}
              onClick={() => onSelect(symbol)}
              className={`
                px-4 py-2 rounded-lg font-medium transition-all
                ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }
              `}
            >
              {formatSymbol(symbol)}
            </button>
          );
        })}
      </div>
      {selectedSymbol && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Selected: <span className="font-semibold">{formatSymbol(selectedSymbol)}</span>
        </p>
      )}
    </div>
  );
}




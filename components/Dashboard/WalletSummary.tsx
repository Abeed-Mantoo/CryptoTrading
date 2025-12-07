"use client";

import { useTrading } from "@/context/TradingContext";
import { formatPrice, formatPercentChange, getPriceChangeColor } from "@/lib/binanceUtils";

export default function WalletSummary() {
  const { wallet } = useTrading();
  
  const totalPnL = wallet.holdings.reduce((sum, h) => sum + h.profitLoss, 0);
  const totalPnLPercent = wallet.balance > 0 
    ? ((wallet.totalValue - 10000) / 10000) * 100 
    : 0;
  const pnLColor = getPriceChangeColor(totalPnLPercent);

  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-6 mb-6 text-white">
      <h2 className="text-xl font-bold mb-4">Portfolio Summary</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <p className="text-blue-100 text-sm mb-1">Total Balance</p>
          <p className="text-2xl font-bold">${formatPrice(wallet.balance)}</p>
        </div>
        
        <div>
          <p className="text-blue-100 text-sm mb-1">Total Value</p>
          <p className="text-2xl font-bold">${formatPrice(wallet.totalValue)}</p>
        </div>
        
        <div>
          <p className="text-blue-100 text-sm mb-1">Total P&L</p>
          <p className={`text-2xl font-bold ${pnLColor === "text-green-500" ? "text-green-300" : pnLColor === "text-red-500" ? "text-red-300" : "text-white"}`}>
            {totalPnL >= 0 ? "+" : ""}${formatPrice(totalPnL)} ({formatPercentChange(totalPnLPercent)})
          </p>
        </div>
      </div>

      {wallet.holdings.length > 0 && (
        <div className="mt-4 pt-4 border-t border-blue-400/30">
          <p className="text-blue-100 text-sm mb-2">Holdings: {wallet.holdings.length} assets</p>
        </div>
      )}
    </div>
  );
}




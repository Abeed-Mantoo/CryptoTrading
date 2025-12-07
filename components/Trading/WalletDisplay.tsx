"use client";

import { useTrading } from "@/context/TradingContext";
import { formatPrice, formatPercentChange, getPriceChangeColor } from "@/lib/binanceUtils";
import { formatSymbol } from "@/lib/binanceUtils";

export default function WalletDisplay() {
  const { wallet } = useTrading();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
        Wallet & Holdings
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Available Balance</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            ${formatPrice(wallet.balance)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">USDT</p>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Holdings Value</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            ${formatPrice(wallet.totalValue - wallet.balance)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            {wallet.holdings.length} {wallet.holdings.length === 1 ? "asset" : "assets"}
          </p>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Portfolio</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            ${formatPrice(wallet.totalValue)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Total Value</p>
        </div>
      </div>

      {wallet.holdings.length > 0 ? (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Your Holdings
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Symbol
                  </th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Quantity
                  </th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Avg Price
                  </th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Current Price
                  </th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Value
                  </th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                    P&L
                  </th>
                </tr>
              </thead>
              <tbody>
                {wallet.holdings.map((holding) => {
                  const pnLColor = getPriceChangeColor(holding.profitLossPercent);
                  return (
                    <tr
                      key={holding.symbol}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                    >
                      <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">
                        {formatSymbol(holding.symbol)}
                      </td>
                      <td className="py-3 px-3 text-right text-gray-700 dark:text-gray-300">
                        {holding.quantity.toFixed(6)}
                      </td>
                      <td className="py-3 px-3 text-right text-gray-700 dark:text-gray-300">
                        ${formatPrice(holding.averagePrice)}
                      </td>
                      <td className="py-3 px-3 text-right text-gray-700 dark:text-gray-300">
                        ${formatPrice(holding.currentPrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-gray-900 dark:text-white">
                        ${formatPrice(holding.totalValue)}
                      </td>
                      <td className={`py-3 px-3 text-right font-semibold ${pnLColor}`}>
                        {holding.profitLoss >= 0 ? "+" : ""}
                        ${formatPrice(holding.profitLoss)} (
                        {formatPercentChange(holding.profitLossPercent)})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>No holdings yet. Start trading to build your portfolio!</p>
        </div>
      )}
    </div>
  );
}



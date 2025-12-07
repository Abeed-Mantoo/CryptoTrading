"use client";

import { useTrading } from "@/context/TradingContext";
import { formatPrice, formatSymbol } from "@/lib/binanceUtils";
import { formatDate } from "@/lib/dateUtils";

export default function PendingOrders() {
  const { pendingOrders, cancelPendingOrder, getPrice } = useTrading();

  if (pendingOrders.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Pending Orders
      </h3>
      <div className="space-y-2">
        {pendingOrders.map((order) => {
          const currentPrice = getPrice(order.symbol);
          const currentPriceValue = currentPrice
            ? parseFloat(currentPrice.price)
            : 0;
          const limitOrStop =
            order.orderType === "limit" ? order.limitPrice : order.stopPrice;

          return (
            <div
              key={order.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatSymbol(order.symbol)}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      order.type === "buy"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {order.type.toUpperCase()}
                  </span>
                  <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                    {order.orderType === "limit" ? "LIMIT" : "STOP-LOSS"}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <span>Qty: {order.quantity.toFixed(6)}</span>
                  <span className="mx-2">•</span>
                  <span>
                    {order.orderType === "limit" ? "Limit" : "Stop"}: $
                    {formatPrice(limitOrStop || 0)}
                  </span>
                  {currentPrice && (
                    <>
                      <span className="mx-2">•</span>
                      <span>Current: ${formatPrice(currentPriceValue)}</span>
                    </>
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {formatDate(order.timestamp)}
                </div>
              </div>
              <button
                onClick={() => cancelPendingOrder(order.id)}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition"
              >
                Cancel
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}



"use client";

import { useState, useEffect, useMemo } from "react";
import { useTrading } from "@/context/TradingContext";
import { formatPrice, formatSymbol } from "@/lib/binanceUtils";
import SymbolSelector from "./SymbolSelector";

export default function TradeForm() {
  const { 
    selectedSymbol, 
    setSelectedSymbol, 
    executeTrade, 
    createLimitOrder,
    createStopLossOrder,
    getPrice, 
    wallet 
  } = useTrading();

  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit" | "stop-loss">("market");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentPrice = useMemo(() => {
    if (!selectedSymbol) return null;
    return getPrice(selectedSymbol);
  }, [selectedSymbol, getPrice]);

  const currentHolding = useMemo(() => {
    if (!selectedSymbol) return null;
    return wallet.holdings.find((h) => h.symbol === selectedSymbol);
  }, [selectedSymbol, wallet.holdings]);

  // Set current market price when symbol or price updates
  useEffect(() => {
    if (currentPrice && orderType === "market") {
      setPrice(currentPrice.price);
      setLimitPrice(currentPrice.price);
      setStopPrice(currentPrice.price);
    } else if (currentPrice) {
      // For limit/stop-loss, prefill with current price as suggestion
      if (!limitPrice && orderType === "limit") {
        setLimitPrice(currentPrice.price);
      }
      if (!stopPrice && orderType === "stop-loss") {
        setStopPrice(currentPrice.price);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPrice, orderType]);

  // Calculate trade total
  const tradeTotal = useMemo(() => {
    const qty = parseFloat(quantity) || 0;
    const prc = parseFloat(price) || 0;
    return qty * prc;
  }, [quantity, price]);

  // Validation
  const validateForm = (): boolean => {
    setError("");
    setSuccess("");

    if (!selectedSymbol) {
      setError("Please select a cryptocurrency");
      return false;
    }

    const qty = parseFloat(quantity);
    const prc = parseFloat(price);

    if (isNaN(qty) || qty <= 0) {
      setError("Please enter a valid quantity");
      return false;
    }

    if (isNaN(prc) || prc <= 0) {
      setError("Please enter a valid price");
      return false;
    }

    if (tradeType === "buy") {
      if (wallet.balance < tradeTotal) {
        setError(`Insufficient balance. Available: $${formatPrice(wallet.balance)}`);
        return false;
      }
    } else if (tradeType === "sell") {
      if (!currentHolding || currentHolding.quantity < qty) {
        const available = currentHolding?.quantity || 0;
        setError(
          `Insufficient holdings. Available: ${available.toFixed(6)} ${formatSymbol(selectedSymbol).split("/")[0]}`
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!selectedSymbol) return;

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    const qty = parseFloat(quantity);
    let success = false;

    if (orderType === "market") {
      const prc = parseFloat(price);
      success = executeTrade(selectedSymbol, tradeType, qty, prc, "market");
    } else if (orderType === "limit") {
      const limit = parseFloat(limitPrice);
      success = createLimitOrder(selectedSymbol, tradeType, qty, limit);
    } else if (orderType === "stop-loss") {
      const stop = parseFloat(stopPrice);
      success = createStopLossOrder(selectedSymbol, tradeType, qty, stop);
    }

    if (success) {
      const orderTypeText = orderType === "market" ? "Market" : orderType === "limit" ? "Limit" : "Stop-Loss";
      setSuccess(
        `${orderTypeText} ${tradeType === "buy" ? "Buy" : "Sell"} order ${orderType === "market" ? "executed" : "placed"} successfully!`
      );
      setQuantity("");
      
      if (orderType === "market") {
        // Keep price as current market price
        if (currentPrice) {
          setPrice(currentPrice.price);
        }
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } else {
      setError(`Order ${orderType === "market" ? "execution" : "placement"} failed. Please check your balance/holdings.`);
    }

    setIsSubmitting(false);
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow numbers and decimal point
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setQuantity(value);
    }
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow numbers and decimal point
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setPrice(value);
    }
  };

  const setMaxQuantity = () => {
    if (tradeType === "buy" && currentPrice) {
      const maxQty = wallet.balance / parseFloat(price);
      setQuantity(maxQty.toFixed(6));
    } else if (tradeType === "sell" && currentHolding) {
      setQuantity(currentHolding.quantity.toFixed(6));
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        Place Order
      </h2>

      <SymbolSelector
        selectedSymbol={selectedSymbol}
        onSelect={setSelectedSymbol}
      />

      {selectedSymbol && (
        <form onSubmit={handleSubmit}>
          {/* Trade Type Toggle */}
          <div className="mb-6">
            <div className="flex gap-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setTradeType("buy");
                  setError("");
                  setSuccess("");
                }}
                className={`
                  flex-1 py-2 px-4 rounded-md font-semibold transition-all
                  ${
                    tradeType === "buy"
                      ? "bg-green-500 text-white shadow-md"
                      : "text-gray-600 dark:text-gray-300"
                  }
                `}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => {
                  setTradeType("sell");
                  setError("");
                  setSuccess("");
                }}
                className={`
                  flex-1 py-2 px-4 rounded-md font-semibold transition-all
                  ${
                    tradeType === "sell"
                      ? "bg-red-500 text-white shadow-md"
                      : "text-gray-600 dark:text-gray-300"
                  }
                `}
              >
                Sell
              </button>
            </div>
          </div>

          {/* Order Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Order Type
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrderType("market");
                  setError("");
                  setSuccess("");
                }}
                className={`
                  flex-1 py-2 px-4 rounded-lg font-medium transition-all
                  ${
                    orderType === "market"
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }
                `}
              >
                Market
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderType("limit");
                  setError("");
                  setSuccess("");
                }}
                className={`
                  flex-1 py-2 px-4 rounded-lg font-medium transition-all
                  ${
                    orderType === "limit"
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }
                `}
              >
                Limit
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderType("stop-loss");
                  setError("");
                  setSuccess("");
                }}
                className={`
                  flex-1 py-2 px-4 rounded-lg font-medium transition-all
                  ${
                    orderType === "stop-loss"
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }
                `}
              >
                Stop-Loss
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {orderType === "market" && "Execute immediately at current market price"}
              {orderType === "limit" && "Execute when price reaches your limit price"}
              {orderType === "stop-loss" && "Execute when price hits your stop price"}
            </p>
          </div>

          {/* Current Price Display */}
          {currentPrice && (
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Current Market Price:
                </span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  ${formatPrice(currentPrice.price)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  24h Change:
                </span>
                <span
                  className={`text-sm font-semibold ${
                    parseFloat(currentPrice.changePercent24h) >= 0
                      ? "text-green-500"
                      : "text-red-500"
                  }`}
                >
                  {parseFloat(currentPrice.changePercent24h) >= 0 ? "+" : ""}
                  {currentPrice.changePercent24h}%
                </span>
              </div>
            </div>
          )}

          {/* Quantity Input */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quantity
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={quantity}
                onChange={handleQuantityChange}
                placeholder="0.00"
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="button"
                onClick={setMaxQuantity}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 
                         rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition"
              >
                Max
              </button>
            </div>
            {tradeType === "sell" && currentHolding && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Available: {currentHolding.quantity.toFixed(6)}{" "}
                {formatSymbol(selectedSymbol).split("/")[0]}
              </p>
            )}
          </div>

          {/* Price Inputs based on order type */}
          {orderType === "market" && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Price (USDT)
              </label>
              <input
                type="text"
                value={price}
                onChange={handlePriceChange}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="button"
                onClick={() => {
                  if (currentPrice) {
                    setPrice(currentPrice.price);
                  }
                }}
                className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                Use Market Price
              </button>
            </div>
          )}

          {orderType === "limit" && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Limit Price (USDT)
              </label>
              <input
                type="text"
                value={limitPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) {
                    setLimitPrice(value);
                  }
                }}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {tradeType === "buy" 
                  ? "Order will execute when price drops to or below this price"
                  : "Order will execute when price rises to or above this price"}
              </p>
            </div>
          )}

          {orderType === "stop-loss" && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Stop Price (USDT)
              </label>
              <input
                type="text"
                value={stopPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) {
                    setStopPrice(value);
                  }
                }}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {tradeType === "buy"
                  ? "Order will execute when price rises to or above this price"
                  : "Order will execute when price drops to or below this price"}
              </p>
            </div>
          )}

          {/* Trade Total */}
          {((orderType === "market" && tradeTotal > 0) || (orderType !== "market" && quantity)) && (
            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              {orderType === "market" && tradeTotal > 0 && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Total:
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      ${formatPrice(tradeTotal)}
                    </span>
                  </div>
                  {tradeType === "buy" && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Balance after: ${formatPrice(wallet.balance - tradeTotal)}
                    </p>
                  )}
                  {tradeType === "sell" && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Balance after: ${formatPrice(wallet.balance + tradeTotal)}
                    </p>
                  )}
                </>
              )}
              {orderType !== "market" && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Order will execute at market price when your {orderType === "limit" ? "limit" : "stop"} price is reached
                </p>
              )}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !selectedSymbol}
            className={`
              w-full py-3 px-4 rounded-lg font-semibold text-white transition-all
              ${
                tradeType === "buy"
                  ? "bg-green-500 hover:bg-green-600"
                  : "bg-red-500 hover:bg-red-600"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
              ${isSubmitting ? "opacity-50 cursor-wait" : ""}
            `}
          >
            {isSubmitting
              ? "Processing..."
              : `${tradeType === "buy" ? "Buy" : "Sell"} ${selectedSymbol ? formatSymbol(selectedSymbol).split("/")[0] : ""}`}
          </button>
        </form>
      )}

      {!selectedSymbol && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>Please select a cryptocurrency to start trading</p>
        </div>
      )}
    </div>
  );
}



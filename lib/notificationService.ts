// Notification service for price moves and order fills
import toast from "react-hot-toast";

const PRICE_MOVE_THRESHOLD = 5; // 5% change triggers notification

export const notificationService = {
  /**
   * Check if price move is significant enough to notify
   */
  shouldNotifyPriceMove(
    oldPrice: number,
    newPrice: number,
    threshold: number = PRICE_MOVE_THRESHOLD
  ): boolean {
    const percentChange = Math.abs((newPrice - oldPrice) / oldPrice) * 100;
    return percentChange >= threshold;
  },

  /**
   * Notify about significant price move
   */
  notifyPriceMove(
    symbol: string,
    oldPrice: number,
    newPrice: number,
    percentChange: number
  ): void {
    const isIncrease = newPrice > oldPrice;
    const emoji = isIncrease ? "📈" : "📉";
    const color = isIncrease ? "green" : "red";

    toast(
      `${emoji} ${symbol}: $${oldPrice.toFixed(2)} → $${newPrice.toFixed(2)} (${isIncrease ? "+" : ""}${percentChange.toFixed(2)}%)`,
      {
        duration: 5000,
        icon: isIncrease ? "🚀" : "⚠️",
      }
    );
  },

  /**
   * Notify about order fill
   */
  notifyOrderFill(
    symbol: string,
    type: "buy" | "sell",
    quantity: number,
    price: number
  ): void {
    toast.success(
      `✅ ${type.toUpperCase()} order filled: ${quantity} ${symbol} at $${price.toFixed(2)}`,
      {
        duration: 4000,
      }
    );
  },

  /**
   * Notify about pending order created
   */
  notifyPendingOrder(
    symbol: string,
    orderType: "limit" | "stop-loss",
    type: "buy" | "sell"
  ): void {
    toast(
      `⏳ ${orderType} order placed: ${type.toUpperCase()} ${symbol}`,
      {
        duration: 3000,
      }
    );
  },
};



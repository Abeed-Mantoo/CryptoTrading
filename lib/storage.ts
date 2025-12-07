// Local Storage Utilities
import { Transaction, Wallet, PendingOrder } from "@/types";

const STORAGE_KEYS = {
  TRANSACTIONS: "crypto_trading_transactions",
  WALLET: "crypto_trading_wallet",
  PENDING_ORDERS: "crypto_trading_pending_orders",
  PERFORMANCE_DATA: "crypto_trading_performance",
  PRICE_HISTORY: "crypto_trading_price_history",
} as const;

// Check if we're in browser environment
const isBrowser = typeof window !== "undefined";

export const storage = {
  /**
   * Get all transactions from localStorage
   */
  getTransactions(): Transaction[] {
    if (!isBrowser) return [];
    
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (!data) return [];
      
      const transactions = JSON.parse(data) as Transaction[];
      // Ensure timestamps are numbers
      return transactions.map((t) => ({
        ...t,
        timestamp: typeof t.timestamp === "string" 
          ? parseInt(t.timestamp) 
          : t.timestamp,
      }));
    } catch (error) {
      console.error("Error loading transactions:", error);
      return [];
    }
  },

  /**
   * Save a new transaction to localStorage
   */
  saveTransaction(transaction: Transaction): void {
    if (!isBrowser) return;
    
    try {
      const transactions = this.getTransactions();
      transactions.push(transaction);
      localStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(transactions)
      );
    } catch (error) {
      console.error("Error saving transaction:", error);
    }
  },

  /**
   * Get wallet data from localStorage
   */
  getWallet(): Wallet | null {
    if (!isBrowser) return null;
    
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WALLET);
      if (!data) return null;
      
      return JSON.parse(data) as Wallet;
    } catch (error) {
      console.error("Error loading wallet:", error);
      return null;
    }
  },

  /**
   * Save wallet data to localStorage
   */
  saveWallet(wallet: Wallet): void {
    if (!isBrowser) return;
    
    try {
      localStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(wallet));
    } catch (error) {
      console.error("Error saving wallet:", error);
    }
  },

  /**
   * Initialize default wallet if none exists
   */
  initializeWallet(): Wallet {
    const defaultWallet: Wallet = {
      balance: 10000, // Starting with 10,000 USDT
      holdings: [],
      totalValue: 10000,
    };
    
    this.saveWallet(defaultWallet);
    return defaultWallet;
  },

  /**
   * Get pending orders
   */
  getPendingOrders(): PendingOrder[] {
    if (!isBrowser) return [];
    
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PENDING_ORDERS);
      if (!data) return [];
      return JSON.parse(data) as PendingOrder[];
    } catch (error) {
      console.error("Error loading pending orders:", error);
      return [];
    }
  },

  /**
   * Save pending orders
   */
  savePendingOrders(orders: PendingOrder[]): void {
    if (!isBrowser) return;
    
    try {
      localStorage.setItem(
        STORAGE_KEYS.PENDING_ORDERS,
        JSON.stringify(orders)
      );
    } catch (error) {
      console.error("Error saving pending orders:", error);
    }
  },

  /**
   * Get performance data
   */
  getPerformanceData(): Array<{ timestamp: number; totalValue: number; pnl: number }> {
    if (!isBrowser) return [];
    
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PERFORMANCE_DATA);
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      console.error("Error loading performance data:", error);
      return [];
    }
  },

  /**
   * Save performance data point
   */
  savePerformanceDataPoint(point: { timestamp: number; totalValue: number; pnl: number }): void {
    if (!isBrowser) return;
    
    try {
      const data = this.getPerformanceData();
      data.push(point);
      // Keep only last 1000 points
      const trimmed = data.slice(-1000);
      localStorage.setItem(
        STORAGE_KEYS.PERFORMANCE_DATA,
        JSON.stringify(trimmed)
      );
    } catch (error) {
      console.error("Error saving performance data:", error);
    }
  },

  /**
   * Get price history for a symbol
   */
  getPriceHistory(symbol: string): Array<{ timestamp: number; price: number }> {
    if (!isBrowser) return [];
    
    try {
      const data = localStorage.getItem(`${STORAGE_KEYS.PRICE_HISTORY}_${symbol}`);
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      console.error("Error loading price history:", error);
      return [];
    }
  },

  /**
   * Save price history point
   */
  savePriceHistoryPoint(symbol: string, point: { timestamp: number; price: number }): void {
    if (!isBrowser) return;
    
    try {
      const data = this.getPriceHistory(symbol);
      data.push(point);
      // Keep only last 100 points per symbol
      const trimmed = data.slice(-100);
      localStorage.setItem(
        `${STORAGE_KEYS.PRICE_HISTORY}_${symbol}`,
        JSON.stringify(trimmed)
      );
    } catch (error) {
      console.error("Error saving price history:", error);
    }
  },

  /**
   * Clear all stored data (for reset/testing)
   */
  clearAll(): void {
    if (!isBrowser) return;
    
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.WALLET);
    localStorage.removeItem(STORAGE_KEYS.PENDING_ORDERS);
    localStorage.removeItem(STORAGE_KEYS.PERFORMANCE_DATA);
    // Clear all price history
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(STORAGE_KEYS.PRICE_HISTORY)) {
        localStorage.removeItem(key);
      }
    });
  },
};


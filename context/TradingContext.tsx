"use client";

// Trading Context for Global State Management
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { CryptoPrice, Transaction, Wallet, Holding, BinanceTickerData, PendingOrder, PriceHistoryPoint } from "@/types";
import { storage } from "@/lib/storage";
import { parseTickerToCryptoPrice } from "@/lib/binanceUtils";
import { useWebSocket } from "@/hooks/useWebSocket";
import { notificationService } from "@/lib/notificationService";

interface TradingContextType {
  prices: Map<string, CryptoPrice>;
  wallet: Wallet;
  transactions: Transaction[];
  selectedSymbol: string | null;
  isConnected: boolean;
  pendingOrders: PendingOrder[];
  priceHistory: Map<string, PriceHistoryPoint[]>;
  performanceData: Array<{ timestamp: number; totalValue: number; pnl: number }>;
  
  // Price methods
  updatePrice: (price: CryptoPrice) => void;
  getPrice: (symbol: string) => CryptoPrice | undefined;
  getPriceHistory: (symbol: string) => PriceHistoryPoint[];
  
  // Trading methods
  executeTrade: (symbol: string, type: "buy" | "sell", quantity: number, price: number, orderType?: "market" | "limit" | "stop-loss", limitPrice?: number, stopPrice?: number) => boolean;
  createLimitOrder: (symbol: string, type: "buy" | "sell", quantity: number, limitPrice: number) => boolean;
  createStopLossOrder: (symbol: string, type: "buy" | "sell", quantity: number, stopPrice: number) => boolean;
  cancelPendingOrder: (orderId: string) => void;
  
  // Selection methods
  setSelectedSymbol: (symbol: string | null) => void;
  
  // Wallet methods
  refreshHoldings: () => void;
  getTotalPortfolioValue: () => number;
}

const TradingContext = createContext<TradingContextType | undefined>(undefined);

export function TradingProvider({ children }: { children: React.ReactNode }) {
  const [prices, setPrices] = useState<Map<string, CryptoPrice>>(new Map());
  
  // Initialize with default values to avoid hydration mismatch
  const [wallet, setWallet] = useState<Wallet>(() => {
    // Default wallet for SSR
    return {
      balance: 10000,
      holdings: [],
      totalValue: 10000,
    };
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [priceHistory, setPriceHistory] = useState<Map<string, PriceHistoryPoint[]>>(new Map());
  const [performanceData, setPerformanceData] = useState<Array<{ timestamp: number; totalValue: number; pnl: number }>>([]);
  const previousPrices = useRef<Map<string, number>>(new Map());

  // Load data from localStorage after hydration (client-side only)
  useEffect(() => {
    // Load wallet from storage
    const savedWallet = storage.getWallet();
    if (savedWallet) {
      setWallet(savedWallet);
    } else {
      const defaultWallet = storage.initializeWallet();
      setWallet(defaultWallet);
    }

    // Load transactions from storage
    const savedTransactions = storage.getTransactions();
    setTransactions(savedTransactions);

    // Load pending orders
    const savedOrders = storage.getPendingOrders();
    setPendingOrders(savedOrders);

    // Load performance data
    const savedPerformance = storage.getPerformanceData();
    setPerformanceData(savedPerformance);

    // Load price history for popular symbols
    const popularSymbols = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT"];
    const historyMap = new Map<string, PriceHistoryPoint[]>();
    popularSymbols.forEach(symbol => {
      const history = storage.getPriceHistory(symbol);
      if (history.length > 0) {
        historyMap.set(symbol, history);
      }
    });
    setPriceHistory(historyMap);

    setIsHydrated(true);
  }, []);

  // WebSocket connection
  const { isConnected, subscribe, onTicker } = useWebSocket({
    autoConnect: true,
    useCombinedStream: true,
  });

  // Subscribe to popular symbols on connect
  useEffect(() => {
    if (isConnected) {
      const popularSymbols = [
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

      // Subscribe to ticker streams
      const streams = popularSymbols.map(
        (symbol) => `${symbol.toLowerCase()}@ticker`
      );
      subscribe(streams);
    }
  }, [isConnected, subscribe]);

  // Calculate holdings based on transactions
  const calculateHoldings = useCallback((): Holding[] => {
    const holdingsMap = new Map<string, { quantity: number; totalCost: number }>();

    // Process all transactions
    transactions.forEach((transaction) => {
      const symbol = transaction.symbol;
      const current = holdingsMap.get(symbol) || { quantity: 0, totalCost: 0 };

      if (transaction.type === "buy") {
        holdingsMap.set(symbol, {
          quantity: current.quantity + transaction.quantity,
          totalCost: current.totalCost + transaction.total,
        });
      } else if (transaction.type === "sell") {
        // Calculate average cost for sold quantity
        const avgCost = current.quantity > 0 ? current.totalCost / current.quantity : 0;
        const soldCost = avgCost * transaction.quantity;
        
        holdingsMap.set(symbol, {
          quantity: Math.max(0, current.quantity - transaction.quantity),
          totalCost: Math.max(0, current.totalCost - soldCost),
        });
      }
    });

    // Convert to holdings array with current prices
    const holdings: Holding[] = [];
    holdingsMap.forEach((data, symbol) => {
      if (data.quantity > 0) {
        const currentPrice = prices.get(symbol);
        const currentPriceValue = currentPrice
          ? parseFloat(currentPrice.price)
          : 0;
        const averagePrice = data.quantity > 0 ? data.totalCost / data.quantity : 0;
        const totalValue = data.quantity * currentPriceValue;
        const profitLoss = totalValue - data.totalCost;
        const profitLossPercent =
          averagePrice > 0 ? (profitLoss / data.totalCost) * 100 : 0;

        holdings.push({
          symbol,
          quantity: data.quantity,
          averagePrice,
          currentPrice: currentPriceValue,
          totalValue,
          profitLoss,
          profitLossPercent,
        });
      }
    });

    return holdings;
  }, [transactions, prices]);

  // Refresh holdings and update wallet
  const refreshHoldings = useCallback(() => {
    const holdings = calculateHoldings();
    const totalHoldingsValue = holdings.reduce(
      (sum, h) => sum + h.totalValue,
      0
    );

    setWallet((prev) => {
      const updated = {
        ...prev,
        holdings,
        totalValue: prev.balance + totalHoldingsValue,
      };
      storage.saveWallet(updated);
      return updated;
    });
  }, [calculateHoldings]);

  // Update price in state with history tracking and notifications
  const updatePrice = useCallback((price: CryptoPrice) => {
    const newPrice = parseFloat(price.price);
    const symbol = price.symbol;

    setPrices((prev) => {
      const oldPriceObj = prev.get(symbol);
      const oldPrice = oldPriceObj ? parseFloat(oldPriceObj.price) : null;
      
      // Check for significant price moves
      if (oldPrice && notificationService.shouldNotifyPriceMove(oldPrice, newPrice, 5)) {
        const percentChange = ((newPrice - oldPrice) / oldPrice) * 100;
        notificationService.notifyPriceMove(symbol, oldPrice, newPrice, percentChange);
      }

      // Update price history
      const historyPoint: PriceHistoryPoint = {
        timestamp: price.lastUpdate,
        price: newPrice,
      };
      setPriceHistory((prevHistory) => {
        const newHistory = new Map(prevHistory);
        const symbolHistory = newHistory.get(symbol) || [];
        symbolHistory.push(historyPoint);
        // Keep last 100 points
        const trimmed = symbolHistory.slice(-100);
        newHistory.set(symbol, trimmed);
        storage.savePriceHistoryPoint(symbol, historyPoint);
        return newHistory;
      });

      const newMap = new Map(prev);
      newMap.set(symbol, price);
      previousPrices.current.set(symbol, newPrice);
      return newMap;
    });

    // Check pending orders for fills
    if (checkPendingOrdersRef.current) {
      checkPendingOrdersRef.current(symbol, newPrice);
    }
  }, []);

  // Check if any pending orders should be filled (will be defined after executeTrade)
  const checkPendingOrdersRef = useRef<(symbol: string, currentPrice: number) => void>();

  // Handle ticker updates from WebSocket
  useEffect(() => {
    if (!isConnected) return;
    
    onTicker((tickerData: BinanceTickerData) => {
      const cryptoPrice = parseTickerToCryptoPrice(tickerData);
      updatePrice(cryptoPrice);
    });
  }, [isConnected, onTicker, updatePrice]);

  // Get price for a symbol
  const getPrice = useCallback(
    (symbol: string): CryptoPrice | undefined => {
      return prices.get(symbol.toUpperCase());
    },
    [prices]
  );

  // Execute a trade (buy or sell)
  const executeTrade = useCallback(
    (
      symbol: string,
      type: "buy" | "sell",
      quantity: number,
      price: number,
      orderType: "market" | "limit" | "stop-loss" = "market",
      limitPrice?: number,
      stopPrice?: number
    ): boolean => {
      const total = quantity * price;
      const symbolUpper = symbol.toUpperCase();

      // Validation
      if (quantity <= 0 || price <= 0) {
        return false;
      }

      if (type === "buy") {
        // Check if user has enough balance
        if (wallet.balance < total) {
          return false;
        }
      } else if (type === "sell") {
        // Check if user has enough holdings
        const holding = wallet.holdings.find((h) => h.symbol === symbolUpper);
        if (!holding || holding.quantity < quantity) {
          return false;
        }
      }

      // Create transaction
      const transaction: Transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: symbolUpper,
        type,
        quantity,
        price,
        total,
        timestamp: Date.now(),
        orderType,
        limitPrice,
        stopPrice,
        status: "filled",
      };

      // Update transactions
      const newTransactions = [...transactions, transaction];
      setTransactions(newTransactions);
      storage.saveTransaction(transaction);

      // Update wallet balance
      setWallet((prev) => {
        const newBalance =
          type === "buy" ? prev.balance - total : prev.balance + total;
        const updated = { ...prev, balance: newBalance };
        storage.saveWallet(updated);
        return updated;
      });

      // Refresh holdings
      setTimeout(() => {
        refreshHoldings();
      }, 0);

      // Save performance data point
      const initialValue = 10000;
      const currentPnL = wallet.totalValue - initialValue;
      storage.savePerformanceDataPoint({
        timestamp: Date.now(),
        totalValue: wallet.totalValue - (type === "buy" ? total : -total),
        pnl: currentPnL,
      });

      return true;
    },
    [wallet, transactions, refreshHoldings]
  );

  // Create limit order
  const createLimitOrder = useCallback(
    (
      symbol: string,
      type: "buy" | "sell",
      quantity: number,
      limitPrice: number
    ): boolean => {
      const symbolUpper = symbol.toUpperCase();

      if (quantity <= 0 || limitPrice <= 0) {
        return false;
      }

      const order: PendingOrder = {
        id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: symbolUpper,
        type,
        quantity,
        orderType: "limit",
        limitPrice,
        status: "pending",
        timestamp: Date.now(),
      };

      setPendingOrders((prev) => {
        const updated = [...prev, order];
        storage.savePendingOrders(updated);
        return updated;
      });

      notificationService.notifyPendingOrder(symbolUpper, "limit", type);
      return true;
    },
    []
  );

  // Create stop-loss order
  const createStopLossOrder = useCallback(
    (
      symbol: string,
      type: "buy" | "sell",
      quantity: number,
      stopPrice: number
    ): boolean => {
      const symbolUpper = symbol.toUpperCase();

      if (quantity <= 0 || stopPrice <= 0) {
        return false;
      }

      // For sell stop-loss, check holdings
      if (type === "sell") {
        const holding = wallet.holdings.find((h) => h.symbol === symbolUpper);
        if (!holding || holding.quantity < quantity) {
          return false;
        }
      }

      const order: PendingOrder = {
        id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: symbolUpper,
        type,
        quantity,
        orderType: "stop-loss",
        stopPrice,
        status: "pending",
        timestamp: Date.now(),
      };

      setPendingOrders((prev) => {
        const updated = [...prev, order];
        storage.savePendingOrders(updated);
        return updated;
      });

      notificationService.notifyPendingOrder(symbolUpper, "stop-loss", type);
      return true;
    },
    [wallet.holdings]
  );

  // Cancel pending order
  const cancelPendingOrder = useCallback((orderId: string) => {
    setPendingOrders((prev) => {
      const updated = prev.filter((order) => order.id !== orderId);
      storage.savePendingOrders(updated);
      return updated;
    });
  }, []);

  // Check if any pending orders should be filled
  const checkPendingOrders = useCallback((symbol: string, currentPrice: number) => {
    setPendingOrders((prevOrders) => {
      const remainingOrders: PendingOrder[] = [];
      const filledOrders: PendingOrder[] = [];

      prevOrders.forEach((order) => {
        if (order.symbol !== symbol) {
          remainingOrders.push(order);
          return;
        }

        let shouldFill = false;
        if (order.orderType === "limit") {
          // Limit order: Buy if price <= limit, Sell if price >= limit
          shouldFill = order.type === "buy" 
            ? currentPrice <= (order.limitPrice || 0)
            : currentPrice >= (order.limitPrice || 0);
        } else if (order.orderType === "stop-loss") {
          // Stop-loss: Buy if price >= stop, Sell if price <= stop
          shouldFill = order.type === "buy"
            ? currentPrice >= (order.stopPrice || 0)
            : currentPrice <= (order.stopPrice || 0);
        }

        if (shouldFill) {
          filledOrders.push(order);
          // Execute the trade directly
          const total = order.quantity * currentPrice;
          
          setTransactions((prevTransactions) => {
            const transaction: Transaction = {
              id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              symbol: order.symbol,
              type: order.type,
              quantity: order.quantity,
              price: currentPrice,
              total,
              timestamp: Date.now(),
              orderType: order.orderType,
              limitPrice: order.limitPrice,
              stopPrice: order.stopPrice,
              status: "filled",
            };
            const updated = [...prevTransactions, transaction];
            storage.saveTransaction(transaction);
            return updated;
          });

          setWallet((prev) => {
            const newBalance = order.type === "buy" 
              ? prev.balance - total 
              : prev.balance + total;
            const updated = { ...prev, balance: newBalance };
            storage.saveWallet(updated);
            return updated;
          });

          notificationService.notifyOrderFill(
            order.symbol,
            order.type,
            order.quantity,
            currentPrice
          );
        } else {
          remainingOrders.push(order);
        }
      });

      if (filledOrders.length > 0) {
        storage.savePendingOrders(remainingOrders);
      }

      return remainingOrders;
    });

    // Refresh holdings after order fills
    setTimeout(() => {
      refreshHoldings();
    }, 0);
  }, [refreshHoldings]);

  // Set the ref after defining checkPendingOrders
  useEffect(() => {
    checkPendingOrdersRef.current = checkPendingOrders;
  }, [checkPendingOrders]);

  // Get price history for a symbol
  const getPriceHistory = useCallback(
    (symbol: string): PriceHistoryPoint[] => {
      return priceHistory.get(symbol.toUpperCase()) || [];
    },
    [priceHistory]
  );

  // Get total portfolio value
  const getTotalPortfolioValue = useCallback((): number => {
    return wallet.totalValue;
  }, [wallet]);

  // Refresh holdings when transactions or prices change (only after hydration)
  useEffect(() => {
    if (isHydrated) {
      refreshHoldings();
    }
  }, [transactions, prices, refreshHoldings, isHydrated]);

  // Update performance data when wallet changes
  useEffect(() => {
    if (isHydrated) {
      const initialValue = 10000;
      const currentPnL = wallet.totalValue - initialValue;
      setPerformanceData((prev) => {
        const newData = [...prev, {
          timestamp: Date.now(),
          totalValue: wallet.totalValue,
          pnl: currentPnL,
        }];
        // Keep last 1000 points
        const trimmed = newData.slice(-1000);
        storage.savePerformanceDataPoint({
          timestamp: Date.now(),
          totalValue: wallet.totalValue,
          pnl: currentPnL,
        });
        return trimmed;
      });
    }
  }, [wallet.totalValue, isHydrated]);

  return (
    <TradingContext.Provider
      value={{
        prices,
        wallet,
        transactions,
        selectedSymbol,
        isConnected,
        pendingOrders,
        priceHistory,
        performanceData,
        updatePrice,
        getPrice,
        getPriceHistory,
        executeTrade,
        createLimitOrder,
        createStopLossOrder,
        cancelPendingOrder,
        setSelectedSymbol,
        refreshHoldings,
        getTotalPortfolioValue,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
}

export function useTrading() {
  const context = useContext(TradingContext);
  if (context === undefined) {
    throw new Error("useTrading must be used within a TradingProvider");
  }
  return context;
}


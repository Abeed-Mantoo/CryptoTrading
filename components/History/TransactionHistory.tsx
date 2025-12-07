"use client";

import { useState, useMemo } from "react";
import { useTrading } from "@/context/TradingContext";
import { Transaction } from "@/types";
import { formatPrice, formatSymbol } from "@/lib/binanceUtils";
import { formatDate, formatRelativeTime } from "@/lib/dateUtils";

type SortField = "date" | "symbol" | "type" | "quantity" | "price" | "total";
type SortDirection = "asc" | "desc";
type FilterType = "all" | "buy" | "sell";

export default function TransactionHistory() {
  const { transactions } = useTrading();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Filter and sort transactions
  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((tx) => tx.type === filterType);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((tx) => {
        const symbol = formatSymbol(tx.symbol).toLowerCase();
        return (
          symbol.includes(query) ||
          tx.symbol.toLowerCase().includes(query) ||
          tx.id.toLowerCase().includes(query)
        );
      });
    }

    // Sort transactions
    filtered.sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;

      switch (sortField) {
        case "date":
          aValue = a.timestamp;
          bValue = b.timestamp;
          break;
        case "symbol":
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case "type":
          aValue = a.type;
          bValue = b.type;
          break;
        case "quantity":
          aValue = a.quantity;
          bValue = b.quantity;
          break;
        case "price":
          aValue = a.price;
          bValue = b.price;
          break;
        case "total":
          aValue = a.total;
          bValue = b.total;
          break;
        default:
          return 0;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return sortDirection === "asc"
          ? (aValue as number) - (bValue as number)
          : (bValue as number) - (aValue as number);
      }
    });

    return filtered;
  }, [transactions, filterType, searchQuery, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return (
        <span className="text-gray-400 ml-1">
          <svg
            className="w-4 h-4 inline"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
            />
          </svg>
        </span>
      );
    }
    return (
      <span className="ml-1">
        {sortDirection === "asc" ? (
          <svg
            className="w-4 h-4 inline text-blue-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        ) : (
          <svg
            className="w-4 h-4 inline text-blue-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        )}
      </span>
    );
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const totalBuy = filteredAndSortedTransactions
      .filter((tx) => tx.type === "buy")
      .reduce((sum, tx) => sum + tx.total, 0);
    const totalSell = filteredAndSortedTransactions
      .filter((tx) => tx.type === "sell")
      .reduce((sum, tx) => sum + tx.total, 0);
    const totalTrades = filteredAndSortedTransactions.length;
    const buyCount = filteredAndSortedTransactions.filter(
      (tx) => tx.type === "buy"
    ).length;
    const sellCount = filteredAndSortedTransactions.filter(
      (tx) => tx.type === "sell"
    ).length;

    return {
      totalBuy,
      totalSell,
      totalTrades,
      buyCount,
      sellCount,
      netFlow: totalSell - totalBuy,
    };
  }, [filteredAndSortedTransactions]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          Transaction History
        </h2>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Total Trades
            </p>
            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
              {stats.totalTrades}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Buy Orders
            </p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {stats.buyCount}
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Sell Orders
            </p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {stats.sellCount}
            </p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Net Flow
            </p>
            <p
              className={`text-xl font-bold ${
                stats.netFlow >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {stats.netFlow >= 0 ? "+" : ""}${formatPrice(stats.netFlow)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          {/* Search */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by symbol or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Type Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType("all")}
              className={`
                px-4 py-2 rounded-lg font-medium transition-all
                ${
                  filterType === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                }
              `}
            >
              All
            </button>
            <button
              onClick={() => setFilterType("buy")}
              className={`
                px-4 py-2 rounded-lg font-medium transition-all
                ${
                  filterType === "buy"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                }
              `}
            >
              Buy
            </button>
            <button
              onClick={() => setFilterType("sell")}
              className={`
                px-4 py-2 rounded-lg font-medium transition-all
                ${
                  filterType === "sell"
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                }
              `}
            >
              Sell
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      {filteredAndSortedTransactions.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg mb-2">No transactions found</p>
          <p className="text-sm">
            {transactions.length === 0
              ? "Start trading to see your transaction history here"
              : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th
                  className="text-left py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("date")}
                >
                  <span className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Date
                    <SortIcon field="date" />
                  </span>
                </th>
                <th
                  className="text-left py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("symbol")}
                >
                  <span className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Symbol
                    <SortIcon field="symbol" />
                  </span>
                </th>
                <th
                  className="text-left py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("type")}
                >
                  <span className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Type
                    <SortIcon field="type" />
                  </span>
                </th>
                <th
                  className="text-right py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("quantity")}
                >
                  <span className="flex items-center justify-end text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Quantity
                    <SortIcon field="quantity" />
                  </span>
                </th>
                <th
                  className="text-right py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("price")}
                >
                  <span className="flex items-center justify-end text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Price
                    <SortIcon field="price" />
                  </span>
                </th>
                <th
                  className="text-right py-3 px-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort("total")}
                >
                  <span className="flex items-center justify-end text-sm font-semibold text-gray-600 dark:text-gray-400">
                    Total
                    <SortIcon field="total" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedTransactions.map((transaction: Transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {formatDate(transaction.timestamp)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatRelativeTime(transaction.timestamp)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatSymbol(transaction.symbol)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`
                        inline-block px-2 py-1 rounded text-xs font-semibold
                        ${
                          transaction.type === "buy"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }
                      `}
                    >
                      {transaction.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">
                    {transaction.quantity.toFixed(6)}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">
                    ${formatPrice(transaction.price)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                    ${formatPrice(transaction.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Results count */}
      {filteredAndSortedTransactions.length > 0 && (
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredAndSortedTransactions.length} of {transactions.length}{" "}
          transactions
        </div>
      )}
    </div>
  );
}



"use client";

import { useTrading } from "@/context/TradingContext";

export default function ConnectionStatus() {
  const { isConnected } = useTrading();

  return (
    <div className="mb-4 flex items-center justify-end">
      <div className="flex items-center gap-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
          }`}
        ></div>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {isConnected ? "Connected" : "Disconnected"}
        </span>
      </div>
    </div>
  );
}




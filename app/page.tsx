"use client";

import PriceList from "@/components/Dashboard/PriceList";
import WalletSummary from "@/components/Dashboard/WalletSummary";
import ConnectionStatus from "@/components/Dashboard/ConnectionStatus";
import PriceChart from "@/components/Charts/PriceChart";
import PnLPerformanceChart from "@/components/Charts/PnLPerformanceChart";
import { useTrading } from "@/context/TradingContext";

export default function Home() {
  const { selectedSymbol, priceHistory, performanceData, getPriceHistory } = useTrading();
  
  const chartHistory = selectedSymbol ? getPriceHistory(selectedSymbol) : [];

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Crypto Trading Dashboard
            </h1>
            <ConnectionStatus />
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Real-time cryptocurrency prices and trading simulation
          </p>
        </div>

        <WalletSummary />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {selectedSymbol && chartHistory.length > 0 && (
            <PriceChart symbol={selectedSymbol} history={chartHistory} />
          )}
          {performanceData.length > 0 && (
            <PnLPerformanceChart performanceData={performanceData} />
          )}
        </div>

        <PriceList />
      </div>
    </main>
  );
}


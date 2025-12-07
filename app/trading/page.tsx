"use client";

import TradeForm from "@/components/Trading/TradeForm";
import WalletDisplay from "@/components/Trading/WalletDisplay";
import PendingOrders from "@/components/Trading/PendingOrders";

export default function TradingPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
          Trading
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          Buy and sell cryptocurrencies with real-time prices
        </p>

        <PendingOrders />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TradeForm />
          </div>
          <div className="lg:col-span-1">
            <WalletDisplay />
          </div>
        </div>
      </div>
    </main>
  );
}



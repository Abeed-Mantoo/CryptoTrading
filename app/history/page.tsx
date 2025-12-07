"use client";

import TransactionHistory from "@/components/History/TransactionHistory";

export default function HistoryPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-white">
          Transaction History
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          View and analyze all your trading transactions
        </p>
        <TransactionHistory />
      </div>
    </main>
  );
}



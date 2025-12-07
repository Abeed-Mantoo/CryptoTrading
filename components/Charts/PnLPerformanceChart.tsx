"use client";

import { useTrading } from "@/context/TradingContext";
import { format } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface PnLPerformanceChartProps {
  performanceData: Array<{ timestamp: number; totalValue: number; pnl: number }>;
}

export default function PnLPerformanceChart({
  performanceData,
}: PnLPerformanceChartProps) {
  if (!performanceData || performanceData.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Portfolio Performance
        </h3>
        <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
          No performance data yet. Make some trades to see your P&L over time!
        </div>
      </div>
    );
  }

  const chartData = performanceData.map((point) => ({
    date: format(new Date(point.timestamp), "MMM dd, HH:mm"),
    "Portfolio Value": parseFloat(point.totalValue.toFixed(2)),
    "P&L": parseFloat(point.pnl.toFixed(2)),
    timestamp: point.timestamp,
  }));

  const initialValue = 10000;
  const currentValue =
    performanceData[performanceData.length - 1]?.totalValue || initialValue;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Portfolio Performance Over Time
        </h3>
        <div className="flex gap-4 text-sm">
          <div>
            <span className="text-gray-500 dark:text-gray-400">Initial:</span>
            <span className="ml-2 font-semibold text-gray-900 dark:text-white">
              ${initialValue.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Current:</span>
            <span
              className={`ml-2 font-semibold ${
                currentValue >= initialValue
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              ${currentValue.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Change:</span>
            <span
              className={`ml-2 font-semibold ${
                currentValue >= initialValue
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {currentValue >= initialValue ? "+" : ""}
              {((currentValue - initialValue) / initialValue * 100).toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            stroke="#6b7280"
            style={{ fontSize: "12px" }}
            angle={-45}
            textAnchor="end"
            height={80}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: "12px" }}
            domain={["auto", "auto"]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#f9fafb",
            }}
            formatter={(value: number, name: string) => [
              `$${value.toFixed(2)}`,
              name,
            ]}
          />
          <Legend />
          <ReferenceLine
            y={initialValue}
            stroke="#9ca3af"
            strokeDasharray="3 3"
            label={{ value: "Initial Value", position: "right" }}
          />
          <Line
            type="monotone"
            dataKey="Portfolio Value"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="Portfolio Value"
          />
          <Line
            type="monotone"
            dataKey="P&L"
            stroke={currentValue >= initialValue ? "#10b981" : "#ef4444"}
            strokeWidth={1.5}
            dot={false}
            name="Profit/Loss"
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Tracking your portfolio performance over time</p>
      </div>
    </div>
  );
}



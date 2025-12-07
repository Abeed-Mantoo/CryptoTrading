"use client";

import { useTrading } from "@/context/TradingContext";
import { formatSymbol } from "@/lib/binanceUtils";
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

interface PriceChartProps {
  symbol: string;
  history: Array<{ timestamp: number; price: number }>;
}

export default function PriceChart({ symbol, history }: PriceChartProps) {
  const { getPrice } = useTrading();
  const currentPrice = getPrice(symbol);

  if (!history || history.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          {formatSymbol(symbol)} Price Chart
        </h3>
        <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
          Loading price data...
        </div>
      </div>
    );
  }

  // Format data for chart
  const chartData = history.map((point) => ({
    time: format(new Date(point.timestamp), "HH:mm:ss"),
    price: parseFloat(point.price.toFixed(2)),
    timestamp: point.timestamp,
  }));

  // Calculate simple moving average (SMA)
  const calculateSMA = (period: number) => {
    const sma: number[] = [];
    for (let i = 0; i < chartData.length; i++) {
      if (i < period - 1) {
        sma.push(0);
      } else {
        const sum = chartData
          .slice(i - period + 1, i + 1)
          .reduce((acc, d) => acc + d.price, 0);
        sma.push(sum / period);
      }
    }
    return sma;
  };

  const sma20 = calculateSMA(20);
  const chartDataWithSMA = chartData.map((d, i) => ({
    ...d,
    sma20: sma20[i] > 0 ? parseFloat(sma20[i].toFixed(2)) : null,
  }));

  const currentPriceValue = currentPrice
    ? parseFloat(currentPrice.price)
    : chartData[chartData.length - 1]?.price || 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {formatSymbol(symbol)} Price Chart
        </h3>
        {currentPrice && (
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              ${currentPriceValue.toFixed(2)}
            </p>
            <p
              className={`text-sm ${
                parseFloat(currentPrice.changePercent24h) >= 0
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {parseFloat(currentPrice.changePercent24h) >= 0 ? "+" : ""}
              {currentPrice.changePercent24h}%
            </p>
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartDataWithSMA}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            stroke="#6b7280"
            style={{ fontSize: "12px" }}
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
            formatter={(value: number) => [`$${value.toFixed(2)}`, ""]}
            labelFormatter={(label) => `Time: ${label}`}
          />
          <Legend />
          <ReferenceLine
            y={currentPriceValue}
            stroke="#3b82f6"
            strokeDasharray="3 3"
            label={{ value: "Current", position: "right" }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="Price"
          />
          {sma20.some((v) => v > 0) && (
            <Line
              type="monotone"
              dataKey="sma20"
              stroke="#10b981"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="SMA (20)"
            />
          )}
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Last {history.length} price updates • SMA (20) = 20-period Simple Moving Average</p>
      </div>
    </div>
  );
}



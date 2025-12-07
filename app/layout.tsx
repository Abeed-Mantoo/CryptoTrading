import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Layout/Header";
import { TradingProvider } from "@/context/TradingContext";
import dynamic from "next/dynamic";

const Toaster = dynamic(() => import("react-hot-toast").then(mod => ({ default: mod.Toaster })), {
  ssr: false,
});

export const metadata: Metadata = {
  title: "Crypto Trading App",
  description: "Real-time cryptocurrency trading simulation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <TradingProvider>
          <Header />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#1f2937",
                color: "#f9fafb",
                border: "1px solid #374151",
              },
              success: {
                iconTheme: {
                  primary: "#10b981",
                  secondary: "#f9fafb",
                },
              },
              error: {
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#f9fafb",
                },
              },
            }}
          />
          {children}
        </TradingProvider>
      </body>
    </html>
  );
}


# CryptoTrading
A frontend-only web application that displays live cryptocurrency prices and lets users simulate trades entirely in the browser. Connects directly to the Binance WebSocket API for real-time market data. Everything runs client-side!

Features:

Core Features:
- **Real-time Price Updates** - Live cryptocurrency prices via Binance WebSocket API
- **Trading Simulation** - Buy and sell cryptocurrencies with simulated orders
- **Transaction History** - Complete transaction log with filtering and sorting
- **Wallet Management** - Track balance, holdings, and portfolio value
- **Portfolio Tracking** - Real-time profit/loss calculations
- **Responsive Design** - Works seamlessly on mobile, tablet, and desktop

### Advanced Features
- **Search & Filter** - Search cryptocurrencies and filter transactions
- **Statistics Dashboard** - Trading statistics and portfolio overview
- **Data Persistence** - All data stored locally in browser (localStorage)
- **Modern UI** - Beautiful, intuitive interface with dark mode support
- **Real-time Updates** - Instant price updates and portfolio recalculation

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Binance WebSocket API** - Real-time market data (wss://stream.binance.com:9443)
- **localStorage** - Client-side data persistence
- **date-fns** - Date formatting utilities
- **React Context API** - State management

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Modern web browser with WebSocket support

## Getting Started

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Abeed-Mantoo/CryptoTrading.git
cd CryptoTrading
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser




## Project Structure

```
CryptoTrading/
├── app/                          # Next.js app directory
│   ├── page.tsx                 # Dashboard (home page)
│   ├── trading/
│   │   └── page.tsx            # Trading interface
│   ├── history/
│   │   └── page.tsx            # Transaction history
│   ├── layout.tsx              # Root layout with providers
│   └── globals.css             # Global styles
├── components/                   # React components
│   ├── Dashboard/
│   │   ├── PriceCard.tsx       # Individual price card
│   │   ├── PriceList.tsx       # Price list with search
│   │   ├── PriceSearch.tsx     # Search component
│   │   ├── WalletSummary.tsx   # Portfolio summary
│   │   └── ConnectionStatus.tsx # WebSocket status
│   ├── Trading/
│   │   ├── TradeForm.tsx       # Buy/Sell form
│   │   ├── WalletDisplay.tsx   # Wallet & holdings display
│   │   └── SymbolSelector.tsx  # Crypto selector
│   ├── History/
│   │   └── TransactionHistory.tsx # Transaction table
│   └── Layout/
│       └── Header.tsx           # Navigation header
├── lib/                          # Utility functions
│   ├── binanceWebSocket.ts      # WebSocket client
│   ├── binanceUtils.ts          # Binance data utilities
│   ├── storage.ts               # localStorage helpers
│   └── dateUtils.ts             # Date formatting
├── context/
│   └── TradingContext.tsx       # Global state management
├── hooks/
│   ├── useWebSocket.ts          # WebSocket hook
│   └── useLocalStorage.ts       # Storage hook (placeholder)
├── types/
│   └── index.ts                 # TypeScript definitions
├── public/                       # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Usage Guide

### Dashboard
- View real-time prices for popular cryptocurrencies
- Search and filter cryptocurrencies
- See portfolio summary with total balance and P&L
- Monitor WebSocket connection status

### Trading
1. Select a cryptocurrency from the symbol selector
2. Choose Buy or Sell
3. Enter quantity (use "Max" button for maximum)
4. Enter or confirm price (use "Use Market Price" for current price)
5. Review total and balance preview
6. Submit order

### Transaction History
- View all transactions in a sortable table
- Filter by type (Buy/Sell/All)
- Search by symbol or transaction ID
- Sort by any column (date, symbol, quantity, price, total)
- View trading statistics

### Wallet & Holdings
- See available balance (USDT)
- View all holdings with:
  - Quantity owned
  - Average purchase price
  - Current market price
  - Total value
  - Profit/Loss (absolute and percentage)

## WebSocket Integration

The app connects directly to Binance WebSocket API:
- **Endpoint**: `wss://stream.binance.com:9443`
- **Streams**: Ticker streams for real-time price updates
- **Auto-reconnect**: Automatic reconnection with exponential backoff
- **Ping/Pong**: Handles connection health checks

### Supported Streams
- `{symbol}@ticker` - 24hr ticker statistics
- Combined streams for multiple symbols

## 💾 Data Storage

All data is stored locally in the browser using localStorage:
- **Transactions**: Complete transaction history
- **Wallet**: Balance and holdings data

Data persists across browser sessions. To reset:
```javascript
localStorage.clear();
```


### Environment Variables

No environment variables required! The app works entirely client-side.

## Testing

Run the linter:
```bash
npm run lint
```

Build check:
```bash
npm run build
```

## Key Features Explained

### Real-time Price Updates
- Connects to Binance WebSocket on app load
- Subscribes to 10 popular cryptocurrencies
- Updates prices automatically as they change
- Visual indicators for price changes (green/red)

### Trading Simulation
- Validates balance before buy orders
- Validates holdings before sell orders
- Calculates holdings automatically
- Updates portfolio value in real-time
- Saves all transactions to localStorage

### Portfolio Management
- Tracks average purchase price
- Calculates profit/loss per holding
- Updates portfolio value with current prices
- Shows total portfolio value (balance + holdings)




## Contact

mantooabeed@gmail.com
For questions or issues, please open an issue on GitHub.

---

**Note**: This is a simulation app. No real money is involved. All trading is simulated client-side for educational purposes.


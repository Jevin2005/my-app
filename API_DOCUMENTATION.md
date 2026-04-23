# Stock API Documentation

This application implements a **Hybrid Stock Data Strategy** utilizing both **Finnhub** and **Alpha Vantage** APIs to ensure reliability, comprehensive data coverage, and adherence to rate limits.

## Architecture Overview

The `StockDataService` orchestrates data fetching using the following priority strategy:

1.  **Real-Time Quotes**: Finnhub (Primary) -> Alpha Vantage (Fallback) -> Mock Data (Last Resort)
2.  **Company Profile**: Alpha Vantage (Primary, better details) -> Finnhub (Fallback) -> Mock Data
3.  **Historical Data**: Alpha Vantage (Primary) -> Finnhub (Fallback) -> Mock Data
4.  **News**: Finnhub (Primary) -> Mock Data

### Caching Strategy

To respect API rate limits and improve performance, an in-memory caching layer is implemented:

*   **Quotes**: 10 seconds (Matches typical update frequency)
*   **Historical Data**: 5 minutes
*   **News**: 15 minutes
*   **Default**: 1 minute

## Authentication

The application requires the following environment variables in `.env.local`:

```env
FINNHUB_API_KEY=your_finnhub_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
```

## API Methods

The `StockDataService` exposes the following methods via Server Actions:

### `getStockDetails(symbol: string)`

Aggregates all available data for a stock symbol.

*   **Returns**: `Promise<StockDetails>`
*   **Usage**: Main entry point for the Stock Details page.

### `getQuote(symbol: string)`

Fetches real-time price and change data.

*   **Returns**: `Promise<StockQuote>`
*   **Strategy**: Prioritizes Finnhub for low latency.

### `getHistoricalData(symbol: string, range: string)`

Fetches historical price data for charts.

*   **Returns**: `Promise<HistoricalDataPoint[]>`
*   **Ranges**: '1M', '3M', '6M', '1Y'

## Real-Time Updates (WebSocket)

For live price updates, the application uses Finnhub's WebSocket API.

*   **Hook**: `useStockWebSocket(symbol)`
*   **Behavior**:
    *   Connects to `wss://ws.finnhub.io?token=API_KEY`
    *   Subscribes to the specific symbol.
    *   Updates the UI in real-time.
    *   Falls back to polling (every 10s) if WebSocket fails or disconnects.

## Error Handling

*   **Rate Limits**: The service automatically switches providers if a rate limit error (429) is detected.
*   **Invalid Data**: Checks for "zero" data (common in invalid Finnhub responses) and treats it as an error to trigger fallback.
*   **User Feedback**: UI displays clear error messages and allows manual retry.

## Testing

Run the test suite with:

```bash
npm test
```

*   **Unit Tests**: Covers `StockDataService` logic, caching, and provider fallbacks.
*   **Component Tests**: Verifies `StockDetailsClient` rendering, updates, and error states.

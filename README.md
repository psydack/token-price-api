# Token Price API

x402 API for real-time USD prices and market cap for common crypto tokens.

## Endpoint

### POST /api/price

Request:

```json
{ "symbols": ["btc", "eth", "sol"] }
```

Response:

```json
{
  "source": "coingecko",
  "symbols": ["btc", "eth", "sol"],
  "unknown": [],
  "prices": {
    "bitcoin": { "usd": 50000 },
    "ethereum": { "usd": 3000 },
    "solana": { "usd": 120 }
  }
}
```

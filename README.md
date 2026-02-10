# Token Price API

x402 API for real-time crypto pricing with two pricing tiers:

- `GET /api/price/top100` -> **$0.05** (top 100 most popular coins)
- `POST /api/price/token` -> **$0.001** (one specific token)
- `POST /api/price` -> **$0.001** (legacy alias for specific token)

## Endpoints

### GET /api/price/top100

```json
{
  "count": 100,
  "currency": "usd",
  "coins": [
    {
      "id": "bitcoin",
      "symbol": "btc",
      "name": "Bitcoin",
      "rank": 1,
      "priceUsd": 68000
    }
  ]
}
```

### POST /api/price/token

```json
{
  "token": "btc"
}
```

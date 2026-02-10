---
name: token-price-api
provider: psydack
version: 1.0.0
generated: 2026-02-10T00:00:00.000Z
source: https://www.clawmart.xyz
endpoints: 3
---

# Token Price API

Provider: **psydack** | Network: **base** | Protocol: **x402**

## Endpoints

### GET /api/price/top100

Get realtime top 100 coins by market cap.

Price: **$0.05**

### POST /api/price/token

Get realtime data for one token (symbol or CoinGecko id).

Price: **$0.001**

### POST /api/price

Legacy alias for `POST /api/price/token`.

```json
{ "token": "btc" }
```

require('dotenv').config();
const express = require('express');
const { paymentMiddleware } = require('@x402/express');
const { x402ResourceServer, HTTPFacilitatorClient } = require('@x402/core/server');
const { registerExactEvmScheme } = require('@x402/evm/exact/server');
const { normalizeTokenInput, fetchTop100Markets, findCoinFromTop100 } = require('./priceService');

const app = express();
app.use(express.json());

const WALLET_ADDRESS = process.env.WALLET_ADDRESS;
const PORT = process.env.APP_PORT || process.env.PORT || 3000;
const FACILITATOR_URL = process.env.FACILITATOR_URL || 'https://x402.org/facilitator';
const NETWORK = process.env.NETWORK || 'eip155:84532';
const PRICE_TOP100 = '$0.05';
const PRICE_TOKEN = '$0.001';

if (!WALLET_ADDRESS) {
  console.error('ERROR: WALLET_ADDRESS environment variable is required');
  process.exit(1);
}

const facilitatorClient = new HTTPFacilitatorClient({ url: FACILITATOR_URL });
const x402Server = new x402ResourceServer(facilitatorClient);
registerExactEvmScheme(x402Server);

app.use(paymentMiddleware({
  'GET /api/price/top100': {
    accepts: [{ scheme: 'exact', price: PRICE_TOP100, network: NETWORK, payTo: WALLET_ADDRESS }],
    description: 'Get realtime data for top 100 most popular coins by market cap',
    mimeType: 'application/json'
  },
  'POST /api/price': {
    accepts: [{ scheme: 'exact', price: PRICE_TOKEN, network: NETWORK, payTo: WALLET_ADDRESS }],
    description: 'Get realtime data for one specific token by symbol or CoinGecko id',
    mimeType: 'application/json'
  },
  'POST /api/price/token': {
    accepts: [{ scheme: 'exact', price: PRICE_TOKEN, network: NETWORK, payTo: WALLET_ADDRESS }],
    description: 'Get realtime data for one specific token by symbol or CoinGecko id',
    mimeType: 'application/json'
  }
}, x402Server));

app.get('/api/price/top100', async (req, res) => {
  try {
    const coins = await fetchTop100Markets();
    return res.json({
      source: 'coingecko',
      count: coins.length,
      currency: 'usd',
      updatedAt: new Date().toISOString(),
      coins
    });
  } catch (error) {
    return res.status(502).json({
      error: 'UPSTREAM_ERROR',
      message: 'Failed to fetch top 100 market data',
      details: String(error.message || error)
    });
  }
});

async function handleTokenPrice(req, res) {
  try {
    const token = normalizeTokenInput(req.body?.token);
    if (!token) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'Provide token:string (symbol or CoinGecko id). Example: {"token":"btc"}'
      });
    }

    const top100 = await fetchTop100Markets();
    const coin = findCoinFromTop100(top100, token);
    if (!coin) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'Token not found in current top 100. Use /api/price/top100 first.'
      });
    }

    return res.json({
      source: 'coingecko',
      currency: 'usd',
      tokenInput: token,
      token: coin,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    return res.status(502).json({
      error: 'UPSTREAM_ERROR',
      message: 'Failed to fetch token price data',
      details: String(error.message || error)
    });
  }
}

app.post('/api/price', handleTokenPrice);
app.post('/api/price/token', handleTokenPrice);

app.get('/', (req, res) => {
  res.json({
    service: 'Token Price API',
    status: 'online',
    endpoints: {
      legacyToken: 'POST /api/price',
      top100: 'GET /api/price/top100',
      token: 'POST /api/price/token'
    },
    examples: {
      top100: { method: 'GET', path: '/api/price/top100' },
      token: { method: 'POST', path: '/api/price/token', body: { token: 'btc' } }
    },
    payment: {
      top100: PRICE_TOP100,
      token: PRICE_TOKEN,
      network: NETWORK,
      protocol: 'x402'
    }
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`token-price-api listening on ${PORT}`);
  });
}

module.exports = app;

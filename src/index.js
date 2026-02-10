require('dotenv').config();
const express = require('express');
const { paymentMiddleware } = require('@x402/express');
const { x402ResourceServer, HTTPFacilitatorClient } = require('@x402/core/server');
const { registerExactEvmScheme } = require('@x402/evm/exact/server');
const { normalizeSymbols, mapSymbolsToIds, fetchPrices } = require('./priceService');

const app = express();
app.use(express.json());

const WALLET_ADDRESS = process.env.WALLET_ADDRESS;
const PORT = process.env.APP_PORT || process.env.PORT || 3000;
const FACILITATOR_URL = process.env.FACILITATOR_URL || 'https://x402.org/facilitator';
const NETWORK = process.env.NETWORK || 'eip155:84532';
const PRICE = '$0.00025';

if (!WALLET_ADDRESS) {
  console.error('ERROR: WALLET_ADDRESS environment variable is required');
  process.exit(1);
}

const facilitatorClient = new HTTPFacilitatorClient({ url: FACILITATOR_URL });
const x402Server = new x402ResourceServer(facilitatorClient);
registerExactEvmScheme(x402Server);

app.use(paymentMiddleware({
  'POST /api/price': {
    accepts: [{ scheme: 'exact', price: PRICE, network: NETWORK, payTo: WALLET_ADDRESS }],
    description: 'Get USD prices and market cap for popular tokens by symbol',
    mimeType: 'application/json'
  }
}, x402Server));

app.post('/api/price', async (req, res) => {
  try {
    const symbols = normalizeSymbols(req.body?.symbols);
    if (symbols.length === 0) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'Provide symbols: string[] with at least one value. Example: ["btc","eth"]'
      });
    }

    const { ids, unknown } = mapSymbolsToIds(symbols);
    if (ids.length === 0) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'No supported symbols provided',
        unknown,
        supported: Object.keys(require('./priceService').SYMBOL_TO_ID)
      });
    }

    const prices = await fetchPrices(ids);
    return res.json({
      source: 'coingecko',
      symbols,
      unknown,
      prices
    });
  } catch (error) {
    return res.status(502).json({
      error: 'UPSTREAM_ERROR',
      message: 'Failed to fetch price data',
      details: String(error.message || error)
    });
  }
});

app.get('/', (req, res) => {
  res.json({
    service: 'Token Price API',
    status: 'online',
    endpoint: 'POST /api/price',
    example: { symbols: ['btc', 'eth', 'sol'] },
    payment: { price: PRICE, network: NETWORK, protocol: 'x402' }
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`token-price-api listening on ${PORT}`);
  });
}

module.exports = app;

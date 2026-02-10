jest.mock('@x402/express', () => ({
  paymentMiddleware: () => (req, res, next) => next()
}));

const request = require('supertest');
const app = require('../src/index');

describe('token-price-api', () => {
  test('returns 400 when symbols are missing', async () => {
    const response = await request(app).post('/api/price').send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('BAD_REQUEST');
  });

  test('returns prices for valid symbols', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        bitcoin: { usd: 50000, usd_market_cap: 900000000000 },
        ethereum: { usd: 3000, usd_market_cap: 350000000000 }
      })
    }));

    const response = await request(app).post('/api/price').send({ symbols: ['btc', 'eth'] });

    expect(response.statusCode).toBe(200);
    expect(response.body.prices.bitcoin.usd).toBe(50000);
    expect(response.body.prices.ethereum.usd).toBe(3000);

    global.fetch = originalFetch;
  });
});

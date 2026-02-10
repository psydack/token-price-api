jest.mock('@x402/express', () => ({
  paymentMiddleware: () => (req, res, next) => next()
}));

const request = require('supertest');
const app = require('../src/index');

describe('token-price-api', () => {
  test('returns top100 market data', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ([
        {
          id: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          market_cap_rank: 1,
          current_price: 50000,
          market_cap: 900000000000,
          price_change_percentage_24h: 1.5
        }
      ])
    }));

    const response = await request(app).get('/api/price/top100');

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.coins[0].symbol).toBe('btc');

    global.fetch = originalFetch;
  });

  test('returns 400 when token is missing', async () => {
    const response = await request(app).post('/api/price/token').send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('BAD_REQUEST');
  });

  test('returns token data for valid token', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ([
        {
          id: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          market_cap_rank: 1,
          current_price: 50000,
          market_cap: 900000000000,
          price_change_percentage_24h: 1.5
        }
      ])
    }));

    const response = await request(app).post('/api/price/token').send({ token: 'btc' });

    expect(response.statusCode).toBe(200);
    expect(response.body.token.id).toBe('bitcoin');
    expect(response.body.token.priceUsd).toBe(50000);

    global.fetch = originalFetch;
  });
});

const SYMBOL_TO_ID = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
  usdc: 'usd-coin',
  usdt: 'tether',
  bnb: 'binancecoin',
  matic: 'matic-network',
  link: 'chainlink'
};

function normalizeSymbols(symbols) {
  if (!Array.isArray(symbols) || symbols.length === 0) {
    return [];
  }
  return symbols.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
}

function mapSymbolsToIds(symbols) {
  const unknown = [];
  const ids = [];

  for (const symbol of symbols) {
    const id = SYMBOL_TO_ID[symbol];
    if (!id) {
      unknown.push(symbol);
      continue;
    }
    ids.push(id);
  }

  return { ids: [...new Set(ids)], unknown };
}

async function fetchPrices(ids) {
  const params = new URLSearchParams({
    ids: ids.join(','),
    vs_currencies: 'usd',
    include_24hr_change: 'true',
    include_market_cap: 'true'
  });

  const url = `https://api.coingecko.com/api/v3/simple/price?${params.toString()}`;
  const response = await fetch(url, { headers: { accept: 'application/json' } });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`coingecko_error_${response.status}:${text.slice(0, 200)}`);
  }

  return response.json();
}

module.exports = {
  SYMBOL_TO_ID,
  normalizeSymbols,
  mapSymbolsToIds,
  fetchPrices
};

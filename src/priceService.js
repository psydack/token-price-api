async function fetchJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`coingecko_error_${response.status}:${text.slice(0, 200)}`);
  }
  return response.json();
}

function normalizeTokenInput(token) {
  return String(token || '').trim().toLowerCase();
}

function formatTopMarketRow(row) {
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    rank: row.market_cap_rank,
    priceUsd: row.current_price,
    marketCapUsd: row.market_cap,
    change24hPct: row.price_change_percentage_24h
  };
}

async function fetchTop100Markets() {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: '100',
    page: '1',
    sparkline: 'false',
    price_change_percentage: '24h'
  });

  const url = `https://api.coingecko.com/api/v3/coins/markets?${params.toString()}`;
  const rows = await fetchJson(url);
  return Array.isArray(rows) ? rows.map(formatTopMarketRow) : [];
}

function findCoinFromTop100(top100, tokenInput) {
  const token = normalizeTokenInput(tokenInput);
  if (!token) {
    return null;
  }

  return (
    top100.find((coin) => coin.id === token) ||
    top100.find((coin) => coin.symbol === token) ||
    null
  );
}

module.exports = {
  normalizeTokenInput,
  fetchTop100Markets,
  findCoinFromTop100
};

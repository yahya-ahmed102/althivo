const ENV = globalThis.process?.env || {}, UA = globalThis.process?.versions ? {'User-Agent': 'ALTHIVO'} : {};
const CB = ENV.ALTHIVO_CB || 'https://api.exchange.coinbase.com', TD = ENV.ALTHIVO_TD || 'https://api.twelvedata.com', SOL = ENV.ALTHIVO_SOL || 'https://api.mainnet-beta.solana.com', SPARE = ENV.ALTHIVO_SPARE || 'https://solana-rpc.publicnode.com';
const FRAMES = {'1m': [60, '1min', 1, 2], '5m': [300, '5min', 1, 2], '15m': [900, '15min', 1, 2], '1h': [3600, '1h', 1, 2], '4h': [3600, '4h', 4, 4], '1d': [86400, '1day', 1, 2], '1w': [86400, '1week', 7, 4]};
const COIN = /^[A-Z0-9]+-(USD|USDT|USDC|EUR|GBP|BTC)$/, SYMBOL = /^[A-Z0-9.:/-]{1,24}$/;
const get = async (u, o = {}) => { let r; try { r = await fetch(u, {signal: AbortSignal.timeout(12000), headers: {...UA, ...o.headers}, method: o.method, body: o.body}) } catch { throw Error('The market data did not load. Check your connection.') } const j = await r.json().catch(() => null); if (!r.ok || j?.status === 'error') throw Error(j?.message === 'NotFound' ? 'That symbol was not found.' : r.status === 429 || j?.code === 429 ? 'The market data limit was reached. Wait a minute.' : String(j?.message || 'The market data did not load.').slice(0, 200)); return j };
const bundle = (l, n, span) => { if (n === 1) return l; const m = new Map(); for (const c of l) { const size = span * n, shift = n === 7 ? 345600 : 0, k = Math.floor((c.t - shift) / size) * size + shift, a = m.get(k); if (!a) m.set(k, {...c, t: k}); else { a.h = Math.max(a.h, c.h); a.l = Math.min(a.l, c.l); a.c = c.c; a.v += c.v } } return [...m.values()] };

export async function candles({symbol, frame, key}) {
  const f = FRAMES[frame], s = String(symbol).toUpperCase().trim(); if (!f || !SYMBOL.test(s)) throw Error('That symbol was not found.');
  if (COIN.test(s)) {
    const now = Math.floor(Date.now() / 1000), span = f[0] * 300, page = i => get(`${CB}/products/${s}/candles?granularity=${f[0]}&start=${new Date((now - span * (i + 1)) * 1000).toISOString()}&end=${new Date((now - span * i) * 1000).toISOString()}`);
    const l = (await Promise.all(Array.from({length: f[3]}, (_, i) => page(f[3] - 1 - i)))).flat(), seen = new Map(l.map(c => [c[0], c]));
    return {symbol: s, live: true, candles: bundle([...seen.values()].sort((a, b) => a[0] - b[0]).map(([t, l, h, o, c, v]) => ({t, o, h, l, c, v})), f[2], f[0])};
  }
  if (!key) throw Error('KEY_NEEDED');
  const j = await get(`${TD}/time_series?symbol=${encodeURIComponent(s)}&interval=${f[1]}&outputsize=500&timezone=UTC&apikey=${encodeURIComponent(key)}`);
  return {symbol: s, live: false, candles: (j.values || []).map(c => ({t: Date.parse(c.datetime.replace(' ', 'T') + (c.datetime.length > 10 ? 'Z' : 'T00:00:00Z')) / 1000, o: +c.open, h: +c.high, l: +c.low, c: +c.close, v: +(c.volume || 0)})).reverse()};
}

let list = null, listed = 0;
export async function markets() {
  if (list && Date.now() - listed < 36e5) return list; const j = await get(`${CB}/products`);
  list = {crypto: j.filter(p => p.quote_currency === 'USD' && p.status === 'online' && !p.trading_disabled && !/^(USDT|USDC|DAI|PYUSD|EURC|GUSD|PAX)$/.test(p.base_currency)).map(p => p.id).filter(x => COIN.test(x)).sort()}; listed = Date.now(); return list;
}

export async function quotes({symbols, key}) {
  const all = [...new Set((symbols || []).map(s => String(s).toUpperCase()))].filter(s => SYMBOL.test(s)).slice(0, 30), coins = all.filter(s => COIN.test(s)), rest = all.filter(s => !COIN.test(s)).slice(0, 8), out = {};
  const work = [...coins]; await Promise.all(Array.from({length: 5}, async () => { for (let s; s = work.shift();) try { const j = await get(`${CB}/products/${s}/stats`); if (+j.last) out[s] = {p: +j.last, o: +j.open, h: +j.high, l: +j.low, v: +j.volume} } catch {} }));
  if (rest.length && key) try { const j = await get(`${TD}/quote?symbol=${encodeURIComponent(rest.join(','))}&apikey=${encodeURIComponent(key)}`); for (const s of rest) { const q = rest.length === 1 ? j : j[s]; if (+q?.close) out[s] = {p: +q.close, o: +q.previous_close || +q.open, h: +q.high, l: +q.low, v: +(q.volume || 0)} } } catch {}
  return out;
}

const COINS = {EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: 'USDC', Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: 'USDT', DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: 'BONK', JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: 'JUP'};
export async function wallet({address}) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address || '')) throw Error('That does not look like a Solana address.'); const rpc = (method, params, at = SOL) => get(at, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params})}).then(j => { if (j.error) throw Error('Solana did not answer. Try again in a minute.'); return j.result });
  const spare = async () => ({sol: (await rpc('getBalance', [address], SPARE)).value / 1e9, tokens: [], part: true});
  if (!globalThis.process?.versions) return spare();
  try {
    const [b, t] = await Promise.all([rpc('getBalance', [address]), rpc('getTokenAccountsByOwner', [address, {programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'}, {encoding: 'jsonParsed'}])]);
    return {sol: b.value / 1e9, tokens: (t.value || []).map(x => x.account.data.parsed.info).map(i => ({mint: i.mint, name: COINS[i.mint] || '', amount: +i.tokenAmount.uiAmountString || 0})).filter(x => x.amount > 0).sort((a, b) => !!b.name - !!a.name || b.amount - a.amount).slice(0, 40)};
  } catch (e) { return spare().catch(() => { throw e }) }
}

// База: Redis. Стол хранится одной записью с номером версии, запись проходит только если версия не изменилась.
import Redis from 'ioredis';

const K = 'g101:', DAY = 86400, LIMIT = 300000;               // лимит команд игры в месяц: база общая с другими проектами
const url = () => process.env.REDIS_URL || process.env.KV_URL;
const opts = { maxRetriesPerRequest: 3, enableReadyCheck: false, connectTimeout: 8000, keepAlive: 10000, retryStrategy: n => Math.min(n * 200, 3000) };
const month = () => new Date().toISOString().slice(0, 7);
let db, sub, used = 0, total = 0;
const subs = new Map();

export const ready = () => !!url();
const count = (n = 1) => {
  used += n; total += n;
  if (used >= 200) { const n = used; used = 0; const k = K + 'use:' + month(); db.multi().incrby(k, n).expire(k, 40 * DAY).exec().then(a => { total = Number(a[0][1]); }).catch(() => {}); }
};
function open() {
  if (db) return;
  if (!url()) throw Error('nodb');
  db = new Redis(url(), opts); sub = new Redis(url(), { ...opts, maxRetriesPerRequest: null });
  db.on('error', e => console.error('redis', e.message)); sub.on('error', e => console.error('redis sub', e.message));
  sub.on('message', (ch, m) => { const f = subs.get(ch); if (f) try { f(JSON.parse(m)); } catch (e) { console.error('msg', e.message); } });
  db.get(K + 'use:' + month()).then(n => { total = Number(n) || 0; }).catch(() => {});
}
export const full = () => total > LIMIT;

const CAS = `local c = redis.call('GET', KEYS[1])
if ARGV[1] == '0' then if c then return 0 end
elseif not c or cjson.decode(c).v ~= tonumber(ARGV[1]) then return 0 end
redis.call('SET', KEYS[1], ARGV[2], 'EX', ${DAY})
redis.call('PUBLISH', KEYS[1], ARGV[2])
return 1`;

export async function load(code) { open(); count(); const s = await db.get(K + 'r:' + code); return s && JSON.parse(s); }
export async function save(r, from) { open(); count(4); return await db.eval(CAS, 1, K + 'r:' + r.code, from, JSON.stringify(r)) === 1; }
export async function on(ch, f) { open(); count(); subs.set(K + ch, f); await sub.subscribe(K + ch); }
export async function off(ch) { subs.delete(K + ch); await sub.unsubscribe(K + ch).catch(() => {}); }
export const send = (ch, m) => { open(); count(); return db.publish(K + ch, JSON.stringify(m)); };

export async function lobby(code, row) { open(); count(2); await (row ? db.hset(K + 'pub', code, JSON.stringify(row)) : db.hdel(K + 'pub', code)); await db.publish(K + 'lobby', '1'); }
export async function lobbies() { open(); count(); const h = await db.hgetall(K + 'pub'), old = Date.now() - 2 * 3600e3; return Object.entries(h).map(([code, s]) => ({ code, ...JSON.parse(s) })).filter(x => x.at > old).sort((a, b) => b.at - a.at).slice(0, 30); }

const empty = { games: 0, wins: 0, history: [] };
export async function profile(id) { open(); count(); const s = await db.hget(K + 'stats', id); return s ? JSON.parse(s) : empty; }
let top = null, topAt = 0;
export async function ranking(fresh) {
  if (!fresh && top && Date.now() - topAt < 60000) return top;
  open(); count();
  const h = await db.hgetall(K + 'stats');
  top = Object.entries(h).map(([id, s]) => { const { name, av, games, wins } = JSON.parse(s); return { id, name, av, games, wins }; }).sort((a, b) => b.wins - a.wins || a.games - b.games).slice(0, 100);
  topAt = Date.now(); return top;
}
// Итог партии пишет тот, чья запись закрыла игру. Опоздавшие и боты не считаются.
export async function record(r) {
  const ps = r.p.filter(p => !p.bot && !p.late), n = r.p.filter(p => !p.late).length;
  await Promise.all(ps.map(async p => {
    const x = { ...await profile(p.id) }, won = !p.out;
    x.name = p.name; x.av = p.av; x.games++; if (won) x.wins++;
    x.history = [{ at: Date.now(), won, score: p.score, n }, ...x.history].slice(0, 30);
    count(); await db.hset(K + 'stats', p.id, JSON.stringify(x));
  }));
  topAt = 0;
}
export async function ping() { open(); count(); return await db.ping() === 'PONG'; }

// Соединение игроков с сервером. Экземпляров может быть несколько: их связывает Redis.
import http from 'node:http';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { WebSocketServer } from 'ws';
import * as E from '../lib/engine.js';
import * as S from '../lib/store.js';

const rooms = new Map();                                        // код → { r, socks, timer }: только столы, где есть наши игроки
const home = new Set();                                         // те, кто сейчас на главном экране
const hash = s => createHash('sha256').update('101:' + s).digest('hex').slice(0, 20);
const tell = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('');

function show(L) {
  const now = Date.now();
  for (const ws of L.socks) {
    const i = L.r.p.findIndex(p => p.id === ws.id && !p.left);
    if (i < 0) { L.socks.delete(ws); ws.code = null; tell(ws, { t: 'out' }); drop(L); } else if (L.r.p[i].conn !== ws.cid && L.r.p[i].conn) { L.socks.delete(ws); ws.code = null; tell(ws, { t: 'moved' }); drop(L); } else tell(ws, E.view(L.r, i, now));
  }
  clearTimeout(L.timer);
  if (L.r.due && L.socks.size) L.timer = setTimeout(() => change(L.r.code, (r, now) => E.tick(r, now)).catch(fail), Math.max(30, L.r.due - now + randomInt(60)));
}
const fail = e => console.error('room', e.message);
function got(r) { const L = rooms.get(r.code); if (L && r.v > L.r.v) { L.r = r; show(L); } }
function drop(L) { if (!L.socks.size && !L.hold && rooms.get(L.r.code) === L) { clearTimeout(L.timer); rooms.delete(L.r.code); S.off('r:' + L.r.code); } }

// Единственный путь изменения стола. fn правит копию; при гонке перечитываем и повторяем.
async function change(code, fn) {
  let r = rooms.get(code)?.r || await S.load(code);
  for (let k = 0; k < 6 && r; k++) {
    const from = r.v, was = r.phase, c = structuredClone(r), now = Date.now(), pub = row(r);
    if (!fn(c, now)) return null;
    E.rush(c, now); c.v++;
    if (await S.save(c, from)) {
      got(c);
      if (c.phase === 'end' && was !== 'end') { await S.record(c); S.send('lobby', 1).catch(fail); }
      const now2 = row(c);
      if (JSON.stringify(pub) !== JSON.stringify(now2)) S.lobby(code, now2 && { ...now2, at: Date.now() }).catch(fail);
      return c;
    }
    r = await S.load(code); if (r) got(r);
  }
  return null;
}
const row = r => r.public && r.phase === 'lobby' && r.p.length < E.MAX && r.p.some(p => p.conn) ? { name: r.p[E.host(r)]?.name, n: r.p.length } : null;

async function enter(ws, m) {
  const held = [];
  try { return await seatIn(ws, m, L => { L.hold = (L.hold || 0) + 1; held.push(L); }); }
  finally { for (const L of held) { L.hold--; drop(L); } }
}
async function seatIn(ws, m, hold) {
  let code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const me = { id: ws.id, name: String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Игрок', av: Number.isInteger(m.av) && m.av >= 0 && m.av < 12 ? m.av : 0, conn: ws.cid };
  if (!code) {
    if (S.full()) return tell(ws, { t: 'err', k: 'limit' });
    if (ws.made > 5) return tell(ws, { t: 'err', k: 'slow' });
    ws.made++;
    for (let k = 0; k < 5; k++) { const r = E.newRoom(newCode(), { public: m.public, secs: m.secs }); E.join(r, me, Date.now()); r.v = 1; if (await S.save(r, 0)) { code = r.code; if (r.public) S.lobby(code, { ...row(r), at: Date.now() }).catch(fail); break; } }
    if (!code) return tell(ws, { t: 'err', k: 'net' });
  }
  let L = rooms.get(code);
  if (L) hold(L); else {
    const r = await S.load(code);
    if (!r) return tell(ws, { t: 'err', k: 'none' });
    L = rooms.get(code);
    if (L) hold(L); else { L = { r, socks: new Set() }; hold(L); rooms.set(code, L); await S.on('r:' + code, m => m.sig ? relay(code, m) : got(m)); const f = await S.load(code); if (f) got(f); }
  }
  if (ws.code && ws.code !== code) { const o = rooms.get(ws.code); if (o) { o.socks.delete(ws); drop(o); } }
  let seat = -1;
  if (!L.r.p.some(p => p.conn === ws.cid)) { await change(code, (r, now) => (seat = E.join(r, me, now)) >= 0); if (seat < 0) return tell(ws, { t: 'err', k: 'full' }); }
  if (ws.readyState !== 1) return gone(ws, code);
  home.delete(ws);
  ws.code = code; L.socks.add(ws); show(L);
}

const gone = (ws, code) => change(code, (r, now) => {
  const i = r.p.findIndex(p => p.conn === ws.cid);
  if (i < 0) return false;
  r.p[i].conn = null; r.p[i].mic = false;
  if (r.phase === 'play' && r.turn === i && !r.p[i].auto) r.due = Math.min(r.due, now + 20000);
  return true;
}).catch(fail);

// Сигналы голосовой связи: напрямую, а если игрок на другом экземпляре, то через базу.
function relay(code, m) { const L = rooms.get(code); for (const w of L?.socks || []) if (w.id === m.to) { tell(w, { t: 'sig', from: m.sig, d: m.d }); return true; } return false; }

async function lobbyOut(list = home) {
  if (!list.size) return;
  const [rows, top] = await Promise.all([S.lobbies(), S.ranking()]);
  for (const ws of list) tell(ws, { t: 'lobby', rows, top });
}
let lobbySub, lobbyTimer;
const watch = () => lobbySub ||= S.on('lobby', () => { clearTimeout(lobbyTimer); lobbyTimer = setTimeout(() => lobbyOut().catch(fail), 400); }).catch(e => { lobbySub = null; throw e; });

async function handle(ws, m) {
  if (m.t === 'ping') return tell(ws, { t: 'pong' });
  if (m.t === 'hello') {
    if (ws.id || typeof m.token !== 'string' || !/^[0-9a-f]{32,64}$/.test(m.token)) return;
    ws.id = hash(m.token); tell(ws, { t: 'you', id: ws.id });
    if (!S.ready()) return tell(ws, { t: 'err', k: 'nodb' });
    if (m.join?.code) await enter(ws, m.join);
    if (!ws.code) { home.add(ws); await watch(); await lobbyOut(new Set([ws])); }
    return;
  }
  if (!ws.id) return;
  if (m.t === 'join') return enter(ws, m);
  if (m.t === 'profile') return tell(ws, { t: 'profile', me: await S.profile(ws.id), top: await S.ranking() });
  if (m.t === 'home') { home.add(ws); await watch(); return lobbyOut(new Set([ws])); }
  const code = ws.code; if (!code) return;
  if (m.t === 'sig') { if (JSON.stringify(m.d || null).length < 20000 && rooms.get(code)?.r.p.some(p => p.id === m.to) && !relay(code, { to: m.to, sig: ws.id, d: m.d })) await S.send('r:' + code, { sig: ws.id, to: m.to, d: m.d }); return; }
  const done = await change(code, (r, now) => { const i = r.p.findIndex(p => p.id === ws.id && !p.left); return i >= 0 && E.act(r, i, m, now); });
  if (!done && rooms.get(code)?.socks.has(ws)) { const r = rooms.get(code).r, i = r.p.findIndex(p => p.id === ws.id && !p.left); if (i >= 0) tell(ws, E.view(r, i, Date.now())); }
}

let health = { at: 0 };
const server = http.createServer(async (q, a) => {
  if (Date.now() - health.at > 60000) { let db = false; try { db = S.ready() && await S.ping(); } catch (e) { fail(e); } health = { at: Date.now(), db }; }
  a.writeHead(health.db ? 200 : 503, { 'content-type': 'application/json', 'cache-control': 'no-store' }); a.end(JSON.stringify({ ok: health.db, db: health.db }));
});
const wss = new WebSocketServer({ server, maxPayload: 32768, verifyClient: ({ origin, req }) => { try { return !origin || new URL(origin).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch { return false; } } });
wss.on('connection', ws => {
  Object.assign(ws, { cid: randomUUID(), made: 0, coins: 200, coinAt: Date.now(), queue: Promise.resolve() });
  ws.on('message', d => {
    const now = Date.now(); ws.coins = Math.min(200, ws.coins + (now - ws.coinAt) / 125) - 1; ws.coinAt = now;   // не больше 8 сообщений в секунду
    if (ws.coins < 0) return ws.close(4008);
    let m; try { m = JSON.parse(d); } catch { return; }
    if (!m || typeof m !== 'object') return;
    ws.queue = ws.queue.then(() => handle(ws, m)).catch(e => { fail(e); tell(ws, { t: 'err', k: 'net' }); });
  });
  ws.on('error', () => {});
  ws.on('close', () => { home.delete(ws); ws.queue = ws.queue.then(() => { const code = ws.code, L = rooms.get(code); if (!code) return; L?.socks.delete(ws); return gone(ws, code).finally(() => L && drop(L)); }); });
});
export default server;

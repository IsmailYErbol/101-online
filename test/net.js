// Сетевая проверка: два сервера, одна база, 8 игроков на разных серверах, обрывы, гонки.
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import { randomBytes } from 'node:crypto';
import WebSocket from 'ws';
import Redis from 'ioredis';
const ext = process.env.URL101, env = { ...process.env, REDIS_URL: 'redis://localhost:6399' };
const P = ext ? [] : [3101, 3102].map(p => spawn('node', ['dev.js'], { env: { ...env, PORT: p }, stdio: ['ignore', 'ignore', 'inherit'] }));
const urls = ext ? [ext] : ['ws://localhost:3101/api/ws', 'ws://localhost:3102/api/ws'];
const N = Number(process.env.N) || 8, wait = ms => new Promise(f => setTimeout(f, ms));
const until = async (f, what, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw Error('не дождались: ' + what); await wait(15); } };
class C {
  constructor(k) { this.k = k; this.token = randomBytes(24).toString('hex'); this.leaks = 0; }
  open(code) { const ws = this.ws = new WebSocket(urls[this.k++ % urls.length]); this.s = null; this.err = null;
    ws.on('open', () => this.tx({ t: 'hello', token: this.token, join: code && { code, name: 'Игрок' + this.n, av: 1 } }));
    ws.on('message', d => { const m = JSON.parse(d); if (ws !== this.ws) return; if (m.t === 'state') { this.s = m; if (m.phase === 'play' && m.p.some(p => p.hand)) this.leaks++; } if (m.t === 'err') this.err = m.k; if (m.t === 'lobby') this.lobby = m; if (m.t === 'profile') this.prof = m; if (m.t === 'sig') this.sig = m; }); ws.on('error', e => { this.err = e.message; }); return this; }
  tx(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
}
let code = 1;
try {
  if (!ext) { const db = new Redis(env.REDIS_URL); await db.flushall(); db.disconnect(); }
  await wait(ext ? 0 : 900);
  const cs = Array.from({ length: N }, (_, i) => { const c = new C(i); c.n = i; return c; }), look = new C(1);
  look.open(); await until(() => look.lobby, 'список столов');
  cs[0].open(); await wait(600); cs[0].tx({ t: 'join', name: 'Хозяин', av: 2, public: true, secs: 40 }); await until(() => cs[0].s, 'создание');
  const room = cs[0].s.code; await until(() => look.lobby.rows.some(x => x.code === room), 'стол в открытых');
  cs.slice(1).forEach(c => c.open(room));                                  // все заходят одновременно
  await until(() => cs.every(c => c.s?.p.length === N), 'все за столом');
  if (N === 8) { look.tx({ t: 'join', code: room, name: 'Девятый' }); await until(() => look.err === 'full', 'девятому отказ'); }
  cs[1].tx({ t: 'start' }); await wait(300); assert.equal(cs[0].s.phase, 'lobby', 'не хозяин не начинает');
  cs[2].tx({ t: 'sig', to: cs[3].s.p[cs[3].s.you].id, d: { x: 1 } }); await until(() => cs[3].sig, 'голосовой сигнал между серверами');
  cs[0].tx({ t: 'start' }); await until(() => cs.every(c => c.s.phase === 'play'), 'раздача');
  const lat = []; let moves = 0, last = -1, rounds = 0, cuts = 0; const T0 = Date.now(), max = Number(process.env.MOVES) || 1e9;
  while (cs[0].s.phase !== 'end' && moves < max) {
    await until(() => cs.every(c => c.s) && new Set(cs.map(c => c.s.v)).size === 1 && cs[0].s.v > last, 'одинаковый стол у всех, ход ' + moves);
    const s = cs[0].s; last = s.v;
    if (s.phase === 'round') { rounds++; cs[s.host].tx({ t: 'next' }); continue; }
    if (s.phase !== 'play') break;
    const me = cs.find(c => c.s.you === s.turn), t = Date.now();
    if (++moves % 40 === 0) { cuts++; const c = cs[moves / 40 % N | 0]; c.ws.terminate(); await wait(30); c.open(room); await until(() => c.s?.p[c.s.you].on, 'возврат после обрыва'); await wait(250); last = -1; continue; }
    const can = me.s.legal;
    if (moves % 9 === 0 && can.length) { me.tx({ t: 'play', c: can[0] }); me.tx({ t: 'play', c: can[0] }); cs.find(c => c !== me).tx({ t: 'take' }); }   // двойное нажатие и чужой ход
    else me.tx(can.length ? { t: 'play', c: can[moves % can.length] } : { t: 'take' });
    await until(() => cs.every(c => c.s.v > s.v), 'ответ на ход'); lat.push(Date.now() - t);
  }
  assert.equal(cs.reduce((a, c) => a + c.leaks, 0), 0, 'чужие карты видны');
  lat.sort((a, b) => a - b); console.log(`игроков ${N}, раундов ${rounds}, ходов ${moves}, обрывов ${cuts}; ход доходит до всех: обычно ${lat[lat.length >> 1]} мс, худшие 5% ${lat[lat.length * .95 | 0]} мс; ${Math.round((Date.now() - T0) / 1000)} с`);
  if (cs[0].s.phase === 'end') {
    const w = cs.find(c => !c.s.p[c.s.you].out); await wait(500); w.tx({ t: 'profile' }); await until(() => w.prof, 'профиль'); assert.equal(w.prof.me.wins, 1); assert.equal(w.prof.me.games, 1); assert(w.prof.top.length >= N || ext);
    cs[cs[0].s.host].tx({ t: 'again' }); await until(() => cs.every(c => c.s.phase === 'lobby'), 'реванш');
  }
  cs.forEach(c => c.tx({ t: 'leave' })); await wait(400);
  console.log('сеть: ok'); code = 0;
} catch (e) { console.error(e); } finally { P.forEach(p => p.kill()); process.exit(code); }

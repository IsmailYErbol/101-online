// Правила «101». Чистая логика: комната на входе, изменённая комната на выходе, без сети и базы.
import { randomInt } from 'node:crypto';

export const RANKS = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SUITS = ['♠', '♥', '♦', '♣'];
export const MAX = 8;
const COST = { 6: 6, 7: 7, 8: 8, 9: 0, 10: 10, J: 2, Q: 3, K: 4, A: 11 };
export const rank = c => c.slice(0, -1), suit = c => c.at(-1);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const alive = r => r.p.filter(p => !p.out);
const next = (r, i) => { do i = (i + 1) % r.p.length; while (r.p[i].out); return i; };
const say = (r, k, a = {}) => { r.ev = { n: (r.ev?.n || 0) + 1, k, ...a }; };
const penalty = (c, old) => rank(c) === '6' ? old + 1 : rank(c) === '7' ? old + 2 : c === 'K♠' ? 4 : 0;
export const handCost = h => h.length === 1 && rank(h[0]) === 'Q' ? (h[0] === 'Q♠' ? 40 : 20) : h.reduce((s, c) => s + COST[rank(c)], 0);

export function newRoom(code, opt = {}) {
  return { code, v: 0, phase: 'lobby', public: !!opt.public, secs: [20, 40, 60].includes(opt.secs) ? opt.secs : 40, p: [], deck: [], discard: [], turn: 0, start: 0, pen: 0, kind: '', extra: false, drawn: false, idle: 0, round: 0, due: 0, chat: [], ev: { n: 0, k: 'lobby' } };
}

// Две колоды при 6+ игроках: в одной на 36 карт после раздачи на восьмерых остаётся всего 3.
export const decks = n => n >= 6 ? 2 : 1;

function draw(r, p, n) {
  let got = 0;
  while (got < n) {
    if (!r.deck.length) r.deck = shuffle(r.discard.splice(0, r.discard.length - 1));
    if (!r.deck.length) break;
    p.hand.push(r.deck.pop()); got++;
  }
  return got;
}

export function legal(r, i) {
  const h = r.p[i].hand, top = r.discard.at(-1), duel = alive(r).length === 2;
  if (r.phase !== 'play' || r.turn !== i || r.p[i].out) return [];
  return h.filter(c => {
    if (rank(c) === '8' && h.length === 1) return false;           // восьмёркой закончить нельзя
    if (r.pen) return !duel && r.kind !== 'K' && rank(c) === r.kind; // 6 на 6, 7 на 7; король пик не отбивается; один на один только брать
    return rank(c) === 'Q' || suit(c) === (r.suit || suit(top)) || !r.suit && rank(c) === rank(top);   // дама ложится на любую карту, после неё ходят в заказанную масть
  });
}

function round(r, start, now) {
  const n = alive(r).length;
  r.deck = []; for (let d = 0; d < decks(n); d++) for (const s of SUITS) for (const k of RANKS) r.deck.push(k + s);
  shuffle(r.deck);
  for (const p of r.p) { p.hand = []; p.last = 0; if (!p.out) draw(r, p, 4); }
  const c = r.deck.pop();
  Object.assign(r, { discard: [c], suit: '', phase: 'play', drawn: false, idle: 0, round: r.round + 1, turn: start, pen: penalty(c, 0), kind: rank(c), extra: rank(c) === '8' });
  if (rank(c) === 'A') r.turn = next(r, start);
  say(r, 'deal'); clock(r, now);
}

function finish(r, w, now, dead) {
  const n = r.p.length;
  let loser = w, max = -1;
  for (let k = 1; k <= n; k++) {
    const i = (w + k) % n, p = r.p[i];
    if (p.out) continue;
    p.last = i === w && !dead && rank(r.discard.at(-1)) === 'Q' ? (r.discard.at(-1) === 'Q♠' ? -40 : -20) : handCost(p.hand);   // закончил дамой: очки списываются
    p.score += p.last;
    if (p.score === 101) p.score = 0;
    if (p.last > max) { max = p.last; loser = i; }
  }
  const live = alive(r), least = Math.min(...live.map(p => p.score));
  // Если при «рыбе» перебрали все сразу, остаётся тот, у кого меньше.
  const keep = least > 101 ? live.find(p => p.score === least) : null;
  for (const p of live) if (p.score > 101 && p !== keep) p.out = true;
  r.start = r.p[loser].out ? next(r, loser) : loser;
  r.phase = alive(r).length === 1 ? 'end' : 'round';
  say(r, r.phase === 'end' ? 'win' : dead ? 'fish' : 'round', { i: r.phase === 'end' ? r.p.findIndex(p => !p.out) : w });
  clock(r, now);
}

// «Рыба»: почти все карты на руках, и одни и те же ходят по кругу. Без этого раунд может не кончиться никогда.
const stuck = r => { r.idle = r.deck.length + r.discard.length <= 4 ? r.idle + 1 : 0; return r.idle > 6 * alive(r).length; };
const fish = (r, now) => finish(r, r.p.reduce((b, q, j) => q.out ? b : b < 0 || handCost(q.hand) < handCost(r.p[b].hand) ? j : b, -1), now, true);

export function play(r, i, c, now, s) {
  if (!legal(r, i).includes(c)) return false;
  const p = r.p[i], old = r.pen;
  p.hand.splice(p.hand.indexOf(c), 1); r.discard.push(c);
  Object.assign(r, { drawn: false, suit: rank(c) !== 'Q' ? '' : SUITS.includes(s) ? s : suit(c), pen: penalty(c, old), kind: rank(c), extra: rank(c) === '8' });
  if (!p.hand.length) {
    if (r.pen) draw(r, r.p[next(r, i)], r.pen);
    finish(r, i, now); return true;
  }
  if (!r.extra) { r.turn = next(r, i); if (rank(c) === 'A') r.turn = next(r, r.turn); }
  if (stuck(r)) { fish(r, now); return true; }
  say(r, 'play', { i, c, s: r.suit }); clock(r, now); return true;
}

export function take(r, i, now) {
  if (r.phase !== 'play' || r.turn !== i || r.drawn) return false;
  const p = r.p[i], n = r.pen || 1, got = draw(r, p, n);
  let pass = true;
  if (r.pen) { r.pen = 0; r.extra = false; }
  else if (got && legal(r, i).includes(p.hand.at(-1))) { pass = false; r.drawn = !r.extra; }
  else if (got && r.extra) pass = false;                              // восьмёрку нужно закрыть: тянем дальше
  if (pass) { r.extra = false; r.turn = next(r, i); }
  say(r, 'take', { i, c: got });
  if (stuck(r)) { fish(r, now); return true; }
  clock(r, now); return true;
}

export function bot(r, now) {
  const i = r.turn, p = r.p[i], can = legal(r, i);
  if (!can.length) return take(r, i, now);
  const foe = r.p[next(r, i)].hand.length;
  const val = c => {
    const rest = p.hand.slice(); rest.splice(rest.indexOf(c), 1);
    let v = COST[rank(c)];
    if (rank(c) === '8') v = rest.some(x => rank(x) !== '8' && suit(x) === suit(c)) ? 14 : -20;
    if (foe <= 2 && (penalty(c, 0) || rank(c) === 'A')) v += 15;
    if (rank(c) === 'Q' && rest.length && foe > 1) v -= 6;          // дама подходит всегда, а в конце списывает очки: бот её бережёт
    if (rank(c) === 'Q' && foe <= 1) v += c === 'Q♠' ? 30 : 12;
    return v + 2 * rest.filter(x => suit(x) === suit(c)).length;
  };
  const c = can.reduce((a, c) => val(c) > val(a) ? c : a), rest = p.hand.filter(x => x !== c && rank(x) !== 'Q'), many = s => rest.filter(x => suit(x) === s).length;
  return play(r, i, c, now, SUITS.reduce((a, s) => many(s) > many(a) ? s : a, suit(c)));    // даме бот заказывает масть, которой у него больше
}

// Срок, к которому стол должен сдвинуться сам, если игрок молчит.
export function clock(r, now) {
  const p = r.p[r.turn];
  r.due = r.phase === 'round' ? now + 20000 : r.phase !== 'play' ? 0
    : now + (p.bot ? 1100 : p.auto ? 1800 : !p.conn ? Math.min(20, r.secs) * 1000 : r.secs * 1000);
}

export function tick(r, now) {
  if (!r.due || now < r.due - 50) return false;
  if (r.phase === 'round') { round(r, r.start, now); return true; }
  if (r.phase !== 'play') return false;
  const p = r.p[r.turn];
  if (!p.bot && !p.auto && (p.miss = (p.miss || 0) + 1) >= 2) p.auto = true;
  return bot(r, now);
}

// За столом остались одни боты: доигрываем сразу, чтобы никто не ждал.
export function rush(r, now) {
  if (r.phase === 'lobby' || r.phase === 'end' || r.p.some(p => !p.out && !p.bot)) return;
  for (let k = 0; k < 20000 && r.phase !== 'end'; k++) r.phase === 'round' ? round(r, r.start, now) : bot(r, now);
  if (r.phase !== 'end') { const l = alive(r).sort((a, b) => a.score - b.score); l.slice(1).forEach(p => { p.out = true; }); r.phase = 'end'; r.due = 0; say(r, 'win', { i: r.p.indexOf(l[0]) }); }
}

// Главный за столом: первый живой игрок на связи.
export const host = r => { const k = r.p.findIndex(p => !p.bot && !p.left && p.conn); return k < 0 ? r.p.findIndex(p => !p.bot && !p.left) : k; };

export function join(r, { id, name, av, conn }, now) {
  let i = r.p.findIndex(p => p.id === id && !p.left);
  if (i < 0) {
    if (r.p.filter(p => !p.left).length >= MAX || r.p.length >= 16) return -1;
    i = r.p.length;
    const late = r.phase !== 'lobby';                                 // опоздавший смотрит и входит в следующую игру
    r.p.push({ id, name, av, hand: [], score: 0, last: 0, out: late, late });
    say(r, 'join', { i });
  }
  Object.assign(r.p[i], { name, av, conn, auto: false, miss: 0 });
  if (r.phase === 'play' && r.turn === i) clock(r, now);
  return i;
}

export function leave(r, i, now) {
  const p = r.p[i];
  if (!p || p.left) return;
  if (r.phase === 'lobby') { r.p.splice(i, 1); say(r, 'left', { name: p.name }); return; }
  const was = !p.out, mine = r.phase === 'play' && r.turn === i;
  if (r.phase === 'play' && was) r.deck.unshift(...p.hand);
  Object.assign(p, { left: true, out: true, conn: null, hand: [] });
  say(r, 'left', { name: p.name });
  if (!was || r.phase === 'end') return;
  if (alive(r).length === 1) { r.phase = 'end'; r.due = 0; say(r, 'win', { i: r.p.findIndex(q => !q.out) }); return; }
  if (r.start === i) r.start = next(r, i);
  if (mine) { r.pen = 0; r.extra = false; r.drawn = false; r.turn = next(r, i); clock(r, now); }
}

// Действия игроков. true: стол изменился.
export function act(r, i, m, now) {
  const p = r.p[i], boss = host(r) === i;
  if (!p || p.left) return false;
  if (m.t === 'play' || m.t === 'take') {
    const ok = m.t === 'play' ? play(r, i, String(m.c), now, m.s) : take(r, i, now);
    if (ok) { p.miss = 0; p.auto = false; }
    return ok;
  }
  if (m.t === 'back') { if (!p.auto) return false; p.auto = false; p.miss = 0; if (r.turn === i) clock(r, now); return true; }
  if (m.t === 'leave') { leave(r, i, now); return true; }
  if (m.t === 'chat') {
    const s = String(m.s || '').trim().slice(0, 200);
    if (!s) return false;
    r.chat.push({ n: (r.chat.at(-1)?.n || 0) + 1, w: p.name, a: p.av, id: p.id, s }); r.chat = r.chat.slice(-40); return true;
  }
  if (m.t === 'mic') { if (!!p.mic === !!m.on) return false; p.mic = !!m.on; return true; }
  if (!boss) return false;
  if (m.t === 'bot') {
    if (r.phase !== 'lobby' || r.p.length >= MAX) return false;
    const used = new Set(r.p.map(q => q.name)), name = ['Батыр', 'Айсұлу', 'Дос', 'Ерке', 'Самал', 'Тұлпар', 'Жұлдыз'].find(n => !used.has(n));
    r.p.push({ id: 'b' + randomInt(1e9), bot: true, name, av: 11, hand: [], score: 0 }); say(r, 'join', { i: r.p.length - 1 }); return true;
  }
  if (m.t === 'kick') { const k = r.p.findIndex(q => q.id === m.id); if (k < 0 || k === i) return false; leave(r, k, now); return true; }
  if (m.t === 'open') { if (r.phase !== 'lobby') return false; r.public = !!m.on; return true; }
  if (m.t === 'secs') { if (r.phase !== 'lobby' || ![20, 40, 60].includes(m.s)) return false; r.secs = m.s; return true; }
  if (m.t === 'start') { if (r.phase !== 'lobby' || r.p.length < 2) return false; r.round = 0; round(r, randomInt(r.p.length), now); return true; }
  if (m.t === 'next') { if (r.phase !== 'round') return false; round(r, r.start, now); return true; }
  if (m.t === 'again') {
    if (r.phase !== 'end') return false;
    r.p = r.p.filter(q => !q.left);
    for (const q of r.p) Object.assign(q, { hand: [], score: 0, last: 0, out: false, late: false, auto: false, miss: 0 });
    Object.assign(r, { phase: 'lobby', discard: [], deck: [], due: 0, pen: 0, extra: false, drawn: false, turn: 0, start: 0 }); say(r, 'lobby'); return true;
  }
  return false;
}

// То, что видит один игрок: чужие карты и колода не уходят с сервера.
export function view(r, i, now) {
  const over = r.phase === 'round' || r.phase === 'end';
  return { t: 'state', v: r.v, code: r.code, phase: r.phase, public: r.public, secs: r.secs, you: i, host: host(r), round: r.round,
    p: r.p.map(p => ({ id: p.id, name: p.name, av: p.av, n: p.hand.length, score: p.score, last: p.last, out: !!p.out, late: !!p.late, left: !!p.left, bot: !!p.bot, on: !!p.bot || !!p.conn, auto: !!p.auto, mic: !!p.mic, hand: over && !p.late ? p.hand : undefined })),
    hand: r.p[i].hand, legal: legal(r, i), top: r.discard.at(-1), suit: r.phase === 'play' ? r.suit || '' : '', under: r.discard.slice(-3, -1), deck: r.deck.length, turn: r.turn, pen: r.pen, kind: r.kind, extra: r.extra, drawn: r.drawn,
    left: r.due ? Math.max(0, r.due - now) : 0, ev: r.ev, chat: r.chat };
}

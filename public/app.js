import { T } from './i18n.js';
const $ = id => document.getElementById(id), app = $('app'), sheet = $('sheet');
const AV = ['', '', '', '', '🦁', '🦊', '🐻', '🐯', '🦉', '🐆', '🐬', '🤖'], SUIT = '♠♥♦♣', RANK = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const IC = { play: 'M4 7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15 7l4 1.2a1.5 1.5 0 0 1 1 1.9L17.5 18', rating: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.5 5 4 5M16 6h4c0 3-1.5 5-4 5M12 14v4M8 20h8', profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5', settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5v-5M9 19.5v-5',
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z', gear: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM19 12l2-1.4-1.8-3.2-2.3.9-1.7-1L14.8 5h-3.6l-.4 2.3-1.7 1-2.3-.9L5 10.6 7 12l-2 1.4 1.8 3.2 2.3-.9 1.7 1 .4 2.3h3.6l.4-2.3 1.7-1 2.3.9 1.8-3.2z', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.8-3.6 3.2-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c1.9.8 3 2.6 3.5 5.2', plus: 'M12 5v14M5 12h14', code: 'M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14', bot: 'M6 9h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2ZM12 9V5M12 4.5v.1M9 13v1.5M15 13v1.5M2 13v3M22 13v3', cards: 'M8 5.5 16.5 4a1.5 1.5 0 0 1 1.7 1.2l2 10.5a1.5 1.5 0 0 1-1.2 1.7l-5 .9M5 7h7a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 12 20H5a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 5 7Z', go: 'M7 4.5v15l12.5-7.5z',
  exit: 'M15 5l-7 7 7 7', chat: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4a2 2 0 0 1-2-2z', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21', help: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.1', x: 'M6 6l12 12M18 6L6 18' };

// память телефона: в приватном режиме может быть недоступна
const mem = { get(k) { try { return JSON.parse(localStorage.getItem('101.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('101.' + k, JSON.stringify(v)); } catch {} } };
let token = mem.get('token'); if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(24)), x => x.toString(16).padStart(2, '0')).join(''); mem.set('token', token); }
const set = Object.assign({ name: '', av: Math.floor(Math.random() * 11), felt: 'green', cards: 'white', lang: /^kk/.test(navigator.language) ? 1 : 0, sound: true, vibe: true, friends: [] }, mem.get('set'));
const keep = () => { mem.set('set', set); look(); };
const t = (k, ...a) => (T[k]?.[set.lang] ?? k).replace(/\{(\d)\}/g, (_, i) => a[i]);
function look() {
  const f = { green: ['#1c8a4b', '#0b4a2b'], blue: ['#2569b0', '#10305e'], wine: ['#9c2f49', '#4d1526'] }[set.felt], s = document.documentElement.style;
  s.setProperty('--felt1', f[0]); s.setProperty('--felt2', f[1]); s.setProperty('--paper', set.cards === 'cream' ? '#ecdcb9' : '#fbf8f1'); document.documentElement.lang = ['ru', 'kk', 'en'][set.lang];
}

function h(tag, a = {}, ...kids) {
  const e = document.createElement(tag); if (tag === 'button') e.type = 'button';
  for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; if (k === 'on') e.onclick = v; else if (k === 'style') e.style.cssText = v; else if (k === 'cls') e.className = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
const NS = 'http://www.w3.org/2000/svg';
function icon(k) { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IC[k]); s.append(p); return s; }
function pip(c, cls = '') { const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); s.setAttribute('class', 's ' + cls); u.setAttribute('href', '#s' + SUIT.indexOf(c.at(-1))); s.append(u); return s; }
const red = c => '♥♦'.includes(c.at(-1)) ? ' red' : '';
const suits = { '♠': 'пики', '♥': 'черви', '♦': 'бубны', '♣': 'трефы' };
// середина карты: у цифр столько мастей, сколько очков, у туза одна большая, у картинок буква в золотой рамке
const SPREAD = { 6: [[0, 0], [2, 0], [0, 2], [2, 2], [0, 4], [2, 4]], 7: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [0, 4], [2, 4]], 8: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]], 9: [[0, 0], [2, 0], [0, 1.33], [2, 1.33], [1, 2], [0, 2.66], [2, 2.66], [0, 4], [2, 4]], 10: [[0, 0], [2, 0], [1, .66], [0, 1.33], [2, 1.33], [0, 2.66], [2, 2.66], [1, 3.33], [0, 4], [2, 4]] };
function middle(c) {
  const k = c.slice(0, -1);
  if (k === 'A') return h('span', { cls: 'mdl ace' }, pip(c));
  if (!SPREAD[k]) return h('span', { cls: 'mdl pic' }, h('b', {}, k), pip(c));
  return h('span', { cls: 'mdl' }, SPREAD[k].map(([x, y]) => { const p = pip(c); p.style.cssText = `left:${x * 50}%;top:${y * 25}%` + (y > 2 ? ';rotate:180deg' : ''); return p; }));
}
const card = (c, a = {}) => h(a.on ? 'button' : 'div', { ...a, cls: 'card' + red(c) + (c.length > 2 ? ' ten' : '') + ' ' + (a.cls || ''), 'aria-label': c.slice(0, -1) + ' ' + suits[c.at(-1)] }, h('span', { cls: 'k' }, c.slice(0, -1)), pip(c, 'm'), middle(c));
const back = () => { const d = h('div', { cls: 'card cardback' }), s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 40 57'); p.setAttribute('d', 'M20 18c-3 5-9 8-9 13.5a4.5 4.5 0 0 0 7.8 3L17 39.5h6l-1.8-5a4.5 4.5 0 0 0 7.8-3C29 26 23 23 20 18Z'); s.append(p); d.append(s); return d; };
const mini = c => h('span', { cls: 'mini' + red(c) }, c.slice(0, -1), pip(c));
const av = (i, tag = 'div', a = {}) => h(tag, { 'aria-hidden': tag === 'div' ? 'true' : null, ...a, cls: 'av ' + (a.cls || '') + (i < 4 ? ' pic' : ''), style: i < 4 ? `background-image:url(/img/a${i}.webp)` : '' }, AV[i] || '');
const btn = (s, on, cls = '', a = {}) => h('button', { cls: 'btn ' + cls, on, ...a }, s);
let toastT; function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

// ---------- звук ----------
let ac; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} };
document.addEventListener('pointerdown', wake, { passive: true });
function tone(f, d = .1, v = .07, at = 0, type = 'triangle') { if (!set.sound || !ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), T0 = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, T0); g.gain.exponentialRampToValueAtTime(.0001, T0 + d); o.connect(g).connect(ac.destination); o.start(T0); o.stop(T0 + d); }
const snd = { card: () => { tone(210, .07, .12); tone(1400, .025, .03, 0, 'square'); }, take: () => tone(320, .06, .06), turn: () => { tone(660, .12); tone(990, .18, .07, .1); if (set.vibe) navigator.vibrate?.(40); }, hit: () => { tone(160, .22, .13, 0, 'sawtooth'); if (set.vibe) navigator.vibrate?.([30, 40, 60]); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, .08, i * .12)), msg: () => tone(880, .08, .04) };

// ---------- связь ----------
let ws, up = false, tries = 0, lastIn = 0, retry, room = mem.get('room'), me = '', S = null, lobby = null, prof = null, tab = 'play', lostAt = 0, busy = false, swap = 0;
const link = new URLSearchParams(location.search).get('room'); let asked = link ? link.toUpperCase().slice(0, 6) : '';
if (link) history.replaceState(null, '', '/');
if (asked && asked === room) asked = '';
const tx = m => { if (up && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; };
const who = () => ({ name: set.name, av: set.av });
function open(quiet) {
  clearTimeout(retry);
  const w = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/ws'), old = ws;
  if (quiet) swap = Date.now(); else { ws = w; up = false; }
  w.onopen = () => w.send(JSON.stringify({ t: 'hello', token, join: room && !asked ? { code: room, ...who() } : null }));
  w.onmessage = e => { const m = JSON.parse(e.data); if (quiet && w !== ws) { if (m.t !== 'you') { ws = w; quiet = false; up = true; old.onclose = old.onmessage = null; old.close(); } else return; } if (w !== ws) return; lastIn = Date.now(); hear(m); };
  w.onclose = () => { if (w !== ws) return; up = false; lostAt ||= Date.now(); retry = setTimeout(open, Math.min(8000, 300 * 2 ** tries++)); setTimeout(lostBar, 1800); };
  w.born = Date.now();
}
setInterval(() => {
  if (!ws) return;
  if (up && Date.now() - lastIn > 32000) { ws.onclose(); ws.onclose = null; ws.close(); return; }
  tx({ t: 'ping' });
  if (up && !document.hidden && Date.now() - ws.born > 240000) { ws.born = Date.now() - 220000; open(true); }      // меняем соединение заранее, до 5-минутного предела сервера
}, 12000);
const back2 = () => { if (document.hidden) return; if (!up || Date.now() - lastIn > 20000) { if (ws) { ws.onclose = null; ws.close(); } tries = 0; open(); } awake(); };
document.addEventListener('visibilitychange', back2); addEventListener('online', back2);
let lock; async function awake() { try { if (S && S.phase !== 'lobby' && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); } catch {} }
function lostBar() { const b = document.querySelector('.lost'); if (up || !lostAt) return b?.remove(); if (!b) app.prepend(h('div', { cls: 'lost' }, t('lost2'))); }
let quit = '';
const home = why => { quit = room || ''; room = null; after = null; mem.set('room', null); S = null; shut(); hangup(); if (why) toast(why); tx({ t: 'home' }); tx({ t: 'profile' }); draw(); };

function hear(m) {
  if (m.t === 'pong') return;
  if (m.t === 'you') { me = m.id; up = true; tries = 0; lostAt = 0; lostBar(); return; }
  if (m.t === 'lobby') { lobby = m; if (!prof) tx({ t: 'profile' }); if (!room) { S = null; if (tab !== 'settings') draw(); } return; }
  if (m.t === 'profile') { prof = m; if (!S) draw(); return; }
  if (m.t === 'sig') return signal(m);
  if (m.t === 'out') return room && home(t('kicked'));
  if (m.t === 'moved') { if (Date.now() - swap < 10000) return; ws.onclose = null; S = null; app.replaceChildren(h('div', { cls: 'scroll' }, h('h2', {}, t('moved')), btn(t('play'), () => location.reload()))); return; }
  if (m.t === 'err') { busy = false; toast(t('e_' + m.k)); if (m.k === 'none' || m.k === 'full') { room = null; mem.set('room', null); if (S) home(); else { asked = ''; draw(); } } after = null; return; }
  if (m.t !== 'state' || m.code === quit) return;
  const old = S; busy = false; m.at = Date.now(); S = m; asked = '';
  if (room !== m.code) { room = m.code; mem.set('room', room); seen = m.chat.at(-1)?.n || 0; }
  if (after && S.phase === 'lobby') { const f = after; after = null; f(); }
  news(old); awake(); mesh();
}

// ---------- экраны ----------
let seen = 0, over = '';
function draw() { if (S) return S.phase === 'lobby' ? drawLobby() : drawTable(); drawHome(); }
function mount(...k) { const s = app.querySelector('.scroll'), y = s?.dataset.k === (S ? 'lobby' : tab) ? s.scrollTop : 0; app.replaceChildren(...k); const n = app.querySelector('.scroll'); if (n) { n.dataset.k = S ? 'lobby' : tab; n.scrollTop = y; } lostBar(); }
const typing = () => document.activeElement?.matches?.('#app input');
const sw = (on, f, label) => h('button', { cls: 'sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), 'aria-label': label, on: f });
const seg = (list, cur, f) => h('div', { cls: 'seg' }, list.map(([v, s]) => h('button', { cls: v === cur ? 'on' : '', 'aria-pressed': String(v === cur), on: () => f(v) }, s)));
let after = null;
const need = f => set.name.trim() ? f() : nameSheet(f);
const enter = (code, opt = {}) => need(() => { if (busy) return; if (!tx({ t: 'join', code, ...who(), ...opt })) return toast(t('lost2')); busy = true; quit = ''; shut(); setTimeout(() => { busy = false; }, 4000); });
const avGrid = f => h('div', { cls: 'avs' }, AV.slice(0, 11).map((_, i) => av(i, 'button', { cls: set.av === i ? 'on' : '', 'aria-label': t('avatar') + ' ' + (i + 1), 'aria-pressed': String(set.av === i), on: () => f(i) })));
const nameField = go => h('input', { id: 'nm', cls: 'field', placeholder: t('name'), 'aria-label': t('name'), maxLength: 16, value: set.name, autocomplete: 'off', enterKeyHint: 'done', oninput: e => { set.name = e.target.value; keep(); }, onkeydown: e => { if (e.key === 'Enter') { e.target.blur(); go?.(); } } });
function nameSheet(f) {
  const ok = () => { if (!set.name.trim()) { const i = $('nm'); i.focus(); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); return; } shut(); draw(); f?.(); };
  const body = () => [nameField(ok), h('div', { cls: 'gap' }), avGrid(i => { set.av = i; keep(); sheet.querySelector('.body').replaceChildren(...body()); })];
  modal('name', t('who'), body(), btn(f ? t('go') : t('save'), ok, 'gold'));
}
function codeSheet() {
  const c = h('input', { cls: 'field code-in', placeholder: t('code'), 'aria-label': t('code'), maxLength: 6, autocapitalize: 'characters', autocomplete: 'off', enterKeyHint: 'go', onkeydown: e => { if (e.key === 'Enter') go(); } }), go = () => c.value.trim() ? enter(c.value.trim()) : c.focus();
  modal('code', t('t3'), c, btn(t('enter'), go, 'gold')); c.focus();
}
const tables = () => modal('tables', t('open'), lobList(), btn(t('create'), () => enter('', { public: true }), 'gold'));
const quick = () => { const r = lobby?.rows?.[0]; r ? enter(r.code) : enter('', { public: true }); };
const withBots = () => need(() => { after = () => { for (let i = 0; i < 3; i++) tx({ t: 'bot' }); tx({ t: 'start' }); }; enter(''); });
// уровень считается из сыгранных партий и побед
function level(p) { const xp = (p?.games || 0) * 20 + (p?.wins || 0) * 60; let l = 1, n = 60, x = xp; while (x >= n) { x -= n; l++; n += 40; } return [l, Math.round(x / n * 100)]; }
const profileChip = () => { const [l, x] = level(prof?.me); return h('button', { cls: 'chip', on: () => nameSheet() }, h('span', { cls: 'ring' }, av(set.av, 'span')), h('span', { cls: 'who' }, h('b', { cls: 'cut' }, set.name.trim() || t('name')), h('small', {}, t('level', l)), h('i', {}, h('i', { style: `width:${Math.max(4, x)}%` })))); };

function drawHome() {
  if (typing() && app.querySelector('.tabs')) return;
  document.body.className = 'home';
  const b = { play: homePlay, rating: homeRating, profile: homeProfile, settings: homeSettings }[tab]();
  mount(h('div', { cls: 'scroll' + (tab === 'play' ? ' front' : '') }, b), h('nav', { cls: 'tabs' }, ['play', 'rating', 'profile', 'settings'].map(k => h('button', { cls: tab === k ? 'on' : '', 'aria-current': tab === k ? 'page' : null, on: () => { tab = k; document.activeElement?.blur(); if (k !== 'settings') tx({ t: 'profile' }); if (k === 'play') tx({ t: 'home' }); draw(); } }, icon(k === 'play' ? 'home' : k), t(k === 'play' ? 'home' : k)))));
  const o = $('lob'); if (o && sheet.dataset.k === 'tables') o.replaceWith(lobList());
}
const lobList = () => { const L = lobby?.rows || []; return h('div', { id: 'lob', cls: L.length ? 'list' : 'soft' }, L.length ? L.map(r => h('button', { cls: 'item', on: () => enter(r.code) }, h('span', { cls: 'grow cut' }, r.name), h('span', { cls: 'soft num' }, r.n + '/8'))) : t('noopen')); };
const hero = () => h('div', { cls: 'hero' }, h('img', { src: '/img/hero.webp', alt: '101 Online', width: 626, height: 514 }));
function homePlay() {
  const tile = (c, ic, k, sub, f) => h('button', { cls: 'tile ' + c, on: f }, icon(ic), h('b', {}, t(k)), h('small', {}, sub));
  const top = h('div', { cls: 'hometop' }, profileChip(), ib('help', rules, t('rules')));
  if (asked) return [top, hero(), h('div', { cls: 'invite' }, h('p', {}, t('invited')), h('p', { cls: 'big' }, asked)), h('div', { cls: 'gap' }), !set.name.trim() && nameField(), h('div', { cls: 'gap' }), h('button', { cls: 'play', on: () => enter(asked) }, icon('go'), t('go')), btn(t('other'), () => { asked = ''; draw(); }, 'line gap')];
  return [top, hero(), h('button', { cls: 'play', on: quick }, icon('go'), t('go')), h('div', { cls: 'tiles' }, tile('green', 'people', 't1', t('t1s', lobby?.rows?.length || 0), tables), tile('blue', 'plus', 't2', t('t2s'), () => enter('')), tile('violet', 'code', 't3', t('t3s'), codeSheet), tile('ruby', 'bot', 't4', t('t4s'), withBots))];
}
let rateTab = 'all';
function homeRating() {
  const top = (prof?.top || lobby?.top || []).map((x, i) => ({ ...x, pos: i + 1 })), L = rateTab === 'all' ? top : top.filter(x => set.friends.includes(x.id) || x.id === me);
  return [h('h2', {}, t('rating')), seg([['all', t('all')], ['friends', t('friends')]], rateTab, v => { rateTab = v; draw(); }), h('div', { cls: 'gap' }),
    L.length ? h('div', { cls: 'list' }, L.map(x => { const f = set.friends.includes(x.id); return h('div', { cls: 'item' }, h('span', { cls: 'num soft' }, String(x.pos)), av(x.av), h('div', { cls: 'grow' }, h('div', { cls: 'cut' }, x.name + (x.id === me ? ` (${t('you')})` : '')), h('div', { cls: 'soft small' }, `${t('games')}: ${x.games}`)), h('span', { cls: 'num' }, String(x.wins)),
      x.id !== me && h('button', { cls: 'star' + (f ? ' on' : ''), 'aria-label': t('friends') + ': ' + x.name, 'aria-pressed': String(f), on: () => { set.friends = f ? set.friends.filter(y => y !== x.id) : [...set.friends, x.id]; keep(); draw(); } }, '★')); })) : h('p', { cls: 'soft' }, t('norate')),
    rateTab === 'friends' && !set.friends.length && h('p', { cls: 'soft gap' }, t('nofr'))];
}
function homeProfile() {
  const p = prof?.me || { games: 0, wins: 0, history: [] };
  return [h('h2', {}, t('profile')), h('div', { cls: 'gapb' }, profileChip()), h('div', { cls: 'stats' }, [[t('wins'), p.wins], [t('games'), p.games], [t('rate'), (p.games ? Math.round(p.wins / p.games * 100) : 0) + '%']].map(([a, b]) => h('div', {}, h('strong', { cls: 'num' }, String(b)), h('span', { cls: 'soft small' }, a)))),
    h('h3', {}, t('ach')), h('div', { cls: 'list' }, [1, 5, 20].map(n => h('div', { cls: 'item' }, h('span', { cls: 'grow' + (p.wins >= n ? '' : ' soft') }, t('a' + n)), h('span', { cls: p.wins >= n ? 'star on' : 'soft num', style: p.wins >= n ? 'height:auto;text-align:right' : '' }, p.wins >= n ? '★' : `${p.wins}/${n}`)))),
    h('h3', {}, t('history')), p.history.length ? h('div', { cls: 'list' }, p.history.map(x => h('div', { cls: 'item' }, h('div', { cls: 'grow' }, h('div', {}, t(x.won ? 'won' : 'lost')), h('div', { cls: 'soft small' }, new Date(x.at).toLocaleDateString(['ru', 'kk', 'en'][set.lang], { day: 'numeric', month: 'long' }) + ', ' + t('players', x.n))), h('span', { cls: 'num' }, `${num(x.score)} ${t('pts')}`)))) : h('p', { cls: 'soft' }, t('nohist'))];
}
function homeSettings() {
  const pick = (k, v) => { set[k] = v; keep(); draw(); }, tog = k => h('div', { cls: 'item' }, h('span', { cls: 'grow' }, t(k)), sw(set[k], () => pick(k, !set[k]), t(k)));
  return [h('h2', {}, t('settings')), h('div', { cls: 'list' }, h('div', { cls: 'set' }, h('p', {}, t('lang')), seg([[0, 'Русский'], [1, 'Қазақша'], [2, 'English']], set.lang, v => pick('lang', v))),
    h('div', { cls: 'set' }, h('p', {}, t('avatar')), avGrid(i => pick('av', i))),
    h('div', { cls: 'set' }, h('p', {}, t('felt')), seg(['green', 'blue', 'wine'].map(k => [k, t(k)]), set.felt, v => pick('felt', v))), h('div', { cls: 'set' }, h('p', {}, t('cards')), seg(['white', 'cream'].map(k => [k, t(k)]), set.cards, v => pick('cards', v))), tog('sound'), 'vibrate' in navigator && tog('vibe'))];
}

const ib = (k, on, label, cls = '', n = 0) => h('button', { cls: 'ic ' + cls, on, 'aria-label': label }, icon(k), n > 0 && h('i', {}, String(n)));
const unread = () => S.chat.filter(m => m.n > seen && m.id !== me).length;
const topBar = () => h('div', { cls: 'top' }, S.phase === 'lobby' && ib('exit', askLeave, t('leave')), h('div', { cls: 'title' }, icon('rating'), h('div', {}, h('b', {}, t('room', S.code)), S.round > 0 && S.phase !== 'lobby' && h('small', {}, t('round', S.round)))), ib('mic', voice, t('mic'), stream ? 'on' : ''), ib('chat', chat, t('chat'), '', unread()), ib('gear', gameMenu, t('menu')));
const gameMenu = () => { const row = k => h('div', { cls: 'item' }, h('span', { cls: 'grow' }, t(k)), sw(set[k], () => { set[k] = !set[k]; keep(); gameMenu(); }, t(k))); modal('menu', t('menu'), h('div', { cls: 'list' }, row('sound'), 'vibrate' in navigator && row('vibe')), [btn(t('rules'), rules, 'line'), btn(t('leave'), askLeave, 'warn'), btn(t('close'), shut, 'line')], sheet.dataset.k === 'menu'); };
const boss = () => S.host === S.you, bossName = () => S.p[S.host]?.name || '';

async function invite() {
  const url = location.origin + '/?room=' + S.code;
  if (navigator.share) { try { await navigator.share({ title: '101', text: t('share') + S.code, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt(t('invite'), url); }
}
function drawLobby() {
  over = ''; document.body.className = 'home';
  const P = S.p, b = boss();
  mount(topBar(), h('div', { cls: 'scroll', style: 'padding-top:8px;padding-bottom:24px' }, h('div', { cls: 'invite', style: 'margin-top:4px' }, h('p', {}, t('code')), h('p', { cls: 'big' }, S.code), btn(t('invite'), invite, 'gold gap')),
    h('h3', {}, `${t('table')}: ${P.length}/8`), h('div', { cls: 'list' }, P.map((p, i) => h('div', { cls: 'item' }, av(p.av), h('div', { cls: 'grow' }, h('div', { cls: 'cut' }, p.name + (i === S.you ? ` (${t('you')})` : '')), (i === S.host || !p.on) && h('div', { cls: 'soft small' }, p.on ? t('boss') : t('off'))), p.mic && h('span', { cls: 'micdot', style: 'position:static' }, icon('mic')), b && i !== S.you && h('button', { cls: 'ic', style: 'background:none', 'aria-label': t('kick', p.name), on: () => p.bot ? tx({ t: 'kick', id: p.id }) : ask(t('kick', p.name), '', t('remove'), () => tx({ t: 'kick', id: p.id })) }, icon('x')))), b && P.length < 8 && h('button', { cls: 'item', on: () => tx({ t: 'bot' }) }, av(11), h('span', { cls: 'grow' }, t('addbot')))),
    P.length >= 6 && h('p', { cls: 'soft small gap' }, t('decks')),
    b && h('div', { cls: 'list gap' }, h('div', { cls: 'item' }, h('div', { cls: 'grow' }, t('pub'), h('div', { cls: 'soft small' }, t('pubhint'))), sw(S.public, () => tx({ t: 'open', on: !S.public }), t('pub'))), h('div', { cls: 'set' }, h('p', {}, t('secs')), seg([20, 40, 60].map(n => [n, t('sec', n)]), S.secs, v => tx({ t: 'secs', s: v }))))),
  h('div', { cls: 'mine', style: 'max-width:556px;padding-inline:18px' }, b ? btn(P.length < 2 ? t('need') : t('begin'), () => tx({ t: 'start' }), '', { disabled: P.length < 2 }) : h('p', { cls: 'soft', style: 'text-align:center;padding:14px' }, t('wait', bossName()))));
}

const SPOT = [[], [[50, 13]], [[22, 15], [78, 15]], [[13, 31], [50, 12], [87, 31]], [[12, 50], [29, 13], [71, 13], [88, 50]], [[12, 64], [16, 27], [50, 11], [84, 27], [88, 64]], [[12, 73], [12, 40], [32, 12], [68, 12], [88, 40], [88, 73]], [[12, 77], [12, 46], [22, 15], [50, 11], [78, 15], [88, 46], [88, 77]]];
const WIDE = [[], [[50, 15]], [[13, 34], [87, 34]], [[9, 42], [50, 15], [91, 42]], [[8, 48], [29, 15], [71, 15], [92, 48]], [[8, 52], [20, 17], [50, 15], [80, 17], [92, 52]], [[7, 56], [15, 22], [37, 15], [63, 15], [85, 22], [93, 56]], [[7, 58], [13, 25], [31, 15], [50, 15], [69, 15], [87, 25], [93, 58]]];
const ring = p => { const all = p.auto ? 1800 : p.bot ? 1100 : (p.on ? S.secs : Math.min(20, S.secs)) * 1000, left = Math.max(0, S.left - (Date.now() - S.at)); return `--p:${Math.min(100, left / all * 100)};animation-duration:${left}ms`; };
const face = (p, now) => h('div', { cls: 'face' + (now ? ' turn' : ''), style: now ? ring(p) : '' }, av(p.av), p.mic && h('span', { cls: 'micdot' }, icon('mic')));
const order = c => SUIT.indexOf(c.at(-1)) * 20 + RANK.indexOf(c.slice(0, -1));
function hint() {
  if (S.phase !== 'play') return ['', 0];
  if (S.turn !== S.you) return [t('turn', S.p[S.turn].name), 0];
  if (S.pen) return [t(S.legal.length ? 'beat' : 'mustTake', S.pen), 1];
  if (S.extra) return [t('cover'), 1];
  return [t(S.drawn ? 'drawn' : S.legal.length ? 'yours' : 'nothing'), 1];
}
const num = n => String(n).replace('-', '−');
const plate = (p, sub) => h('div', { cls: 'plate' }, h('div', { cls: 'nm cut' }, h('i', { cls: p.on ? 'dot' : 'dot off' }), p.name), h('div', { cls: 'sc num' + (sub ? ' sub' : '') }, sub || num(p.score)));
let sel = null;
function drawTable() {
  document.body.className = 'game';
  const P = S.p, me1 = P[S.you], mine = S.phase === 'play' && S.turn === S.you, wide = innerWidth > innerHeight, low = wide && innerHeight < 500, big = innerWidth >= 700 && innerHeight >= 620;
  const foes = []; for (let k = 1; k < P.length; k++) { const i = (S.you + k) % P.length; if (!P[i].left) foes.push(i); }
  const spots = (wide ? WIDE : SPOT)[Math.min(7, foes.length)], [say, hot] = hint(), can = mine && !S.drawn, ok = mine ? S.legal : [], few = foes.length <= 3 && !low;
  const live = P.filter(p => !p.out && !p.left), best = S.round > 1 ? Math.min(...live.map(p => p.score)) : -1, lead = p => !p.out && p.score === best && live.filter(q => q.score === best).length === 1;
  if (!ok.includes(sel)) sel = null; if (!sel && ok.length === 1) sel = ok[0];
  const seats = foes.slice(0, 7).map((i, k) => { const p = P[i], now = S.phase === 'play' && S.turn === i, n = Math.min(p.n, 5);
    return h('div', { cls: 'seat' + (now ? ' now' : '') + (p.out ? ' dead' : '') + (few ? ' few' : ''), 'data-i': i, style: `left:${spots[k][0]}%;top:${spots[k][1]}%` },
      h('div', { cls: 'who' }, face(p, now), lead(p) && h('span', { cls: 'crown' }, '1'), !p.out && p.n > 0 && h('div', { cls: 'fan' + (spots[k][0] > 60 ? ' l' : ''), 'aria-label': p.n + ' карт' }, Array.from({ length: n }, (_, j) => h('i', { style: `rotate:${(j - (n - 1) / 2) * 11}deg` })), h('b', { cls: p.n === 1 ? 'one' : '' }, String(p.n)))),
      plate(p, p.late ? t('late') : p.out ? t('out') : !p.on ? t('off') : p.auto ? t('auto') : '')); });
  const tk = () => { if (can) tx({ t: 'take' }); };
  const mid = h('div', { cls: 'mid', style: `--cw:${big ? 86 : low ? 56 : innerHeight < 700 ? 58 : 70}px` }, h('div', { cls: 'piles' }, h('button', { cls: 'deck', id: 'deck', disabled: !can || (S.legal.length > 0), 'aria-label': t('take'), on: tk }, back(), h('span', { cls: 'num' }, String(S.deck))),
    h('div', { cls: 'disc', id: 'disc' }, S.under.map((c, i) => { const d = card(c); d.style.transform = `rotate(${i ? 9 : -11}deg)`; return d; }), S.top && card(S.top, { cls: 'lit' }), S.pen > 0 && h('span', { cls: 'pen' }, '+' + S.pen), S.suit && h('span', { cls: 'order' + red(S.suit), 'aria-label': t('order') + ': ' + T.suits[set.lang][SUIT.indexOf(S.suit)] }, pip(S.suit)))), h('div', { cls: 'say' + (hot ? ' hot' : ''), role: 'status' }, say));
  // рука веером, при большом числе карт в два ряда
  const W = low ? Math.min(innerWidth * .46, 460) : Math.min(innerWidth, 820) - (S.hand.length > 5 ? 52 : 28), H = [...S.hand].sort((a, b) => order(a) - order(b)), cw = big ? 84 : low ? 58 : innerHeight < 700 ? 56 : 68, rows = H.length > 1 && (W - cw) / (H.length - 1) < 23 ? 2 : 1, per = Math.ceil(H.length / rows), hh = Math.round(cw * 1.42) + (rows - 1) * Math.round(cw * .8) + (rows === 1 ? 8 : 0);
  const throwIt = (c, e, s) => {
    if (c[0] === 'Q' && S.hand.length > 1 && !s) return askSuit(c); from = box(e); if (e) e.style.visibility = 'hidden'; sel = null; tx({ t: 'play', c, s }); };
  const askSuit = c => modal('suit', t('suitq'), [h('p', { cls: 'soft', style: 'text-align:center;margin-bottom:14px' }, t('suitt')), h('div', { cls: 'suits' }, [...SUIT].map((s, i) => h('button', { cls: 'suitb' + red(s), on: () => { shut(); if (S?.turn === S?.you && S.legal.includes(c)) throwIt(c, app.querySelector(`.hand [data-c="${c}"]`), s); } }, pip(s), T.suits[set.lang][i])))], btn(t('close'), shut, 'line'));
  const hand = h('div', { cls: 'hand', style: `--cw:${cw}px;--hh:${hh}px;width:${W}px` }, H.map((c, k) => {
    const r = Math.floor(k / per), n = r === rows - 1 ? H.length - per * (rows - 1) : per, st = Math.min(cw * (rows === 1 ? .82 : 1), n > 1 ? (W - cw) / (n - 1) : 0), j = k % per, x = (W - cw - st * (n - 1)) / 2 + st * j, off = rows === 1 ? j - (n - 1) / 2 : 0, turn = off * Math.min(5, 20 / n), y = Math.abs(off) ** 2 * Math.min(1.8, 14 / n ** 1.5), yes = ok.includes(c);
    return card(c, { cls: (mine ? yes ? 'yes' : 'no' : '') + (yes && c === sel && H.indexOf(c) === k ? ' sel' : ''), 'data-c': c, style: `left:${x}px;top:${r * Math.round(cw * .8) + y}px;--r:${turn}deg`, on: e => {
      const el = e.currentTarget; if (yes) { if (sel === c) return throwIt(c, el); sel = c; el.parentNode.querySelectorAll('.sel').forEach(q => q.classList.remove('sel')); el.classList.add('sel'); const g = app.querySelector('.move'); if (g) g.disabled = false; tone(520, .04, .03); } else { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } } }); }));
  const out = me1.out, now = mine && !ok.length;
  mount(topBar(), h('div', { cls: 'table' }, h('div', { cls: 'rim' }, h('div', { cls: 'felt' })), seats, mid), h('div', { cls: 'mine' + (out ? ' watch' : '') },
    me1.auto && S.phase === 'play' && !out && h('div', { cls: 'auto' }, h('span', {}, t('autotext')), btn(t('back'), () => tx({ t: 'back' }))),
    h('div', { cls: 'mybox' + (mine ? ' now' : '') }, face(me1, mine), plate(me1, me1.late ? t('watchl') : out ? t('out') : '')), !out && hand,
    !out && h('div', { cls: 'acts' }, h('button', { cls: 'act take' + (now ? ' need' : ''), disabled: !can, on: tk }, icon('cards'), S.pen && mine ? t('taken', S.pen) : [h('span', { cls: 'lng' }, t('take')), h('span', { cls: 'sht' }, t('short'))]), h('button', { cls: 'act move', disabled: !sel, on: () => { if (sel) throwIt(sel, app.querySelector('.hand .sel')); } }, icon('go'), t('move')))));
}

// ---------- события и анимация ----------
let from = null; const still = matchMedia('(prefers-reduced-motion:reduce)');
const box = e => e?.getBoundingClientRect();
function fly(node, a, b, d = 260, wait = 0) {
  if (still.matches || !a || !b || document.hidden) return;
  $('fly').append(node); const w = box($('disc'))?.width || 60; node.style.setProperty('--cw', w + 'px');
  const at = (r, s, o) => ({ transform: `translate(${r.left + r.width / 2 - w / 2}px,${r.top + r.height / 2 - w * .71}px) scale(${s})`, opacity: o });
  node.animate([at(a, .7, 1), at(b, 1, 1)], { duration: d, delay: wait, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'both' }).onfinish = () => node.remove();
}
const seatBox = i => i === S.you ? box(document.querySelector('.hand')) : box(document.querySelector(`.seat[data-i="${i}"] .face`));
function news(old) {
  const e = S.ev, fresh = old && old.code === S.code && e.n > old.ev.n, seat = fresh && e.k === 'play' ? e.i === S.you ? from || seatBox(e.i) : seatBox(e.i) : null; from = null;
  if (sheet.dataset.k === 'suit' && (S.phase !== 'play' || S.turn !== S.you)) shut();
  draw();
  const m = S.chat.at(-1); if (m && old && m.n > (old.chat.at(-1)?.n || 0) && m.id !== me) { snd.msg(); if (chatOpen) seen = m.n; else toast(m.w + ': ' + m.s.slice(0, 80)); }
  if (chatOpen) chatFill();
  if (fresh) {
    if (e.k === 'play' && seat) { const pile = $('disc'); const c = pile?.querySelector('.lit'); fly(card(e.c), seat, box(pile), 230); if (!still.matches && c) c.animate([{ opacity: 0 }, { opacity: 0, offset: .95 }, { opacity: 1 }], { duration: 230 }); snd.card(); }
    if (e.k === 'take') { for (let k = 0; k < Math.min(e.c, 5); k++) fly(back(), box($('deck')), seatBox(e.i), 260, k * 70); snd.take(); }
    if (e.k === 'deal') { S.p.forEach((p, i) => { if (!p.out) fly(back(), box($('deck')), seatBox(i), 300, i * 60); }); snd.take(); }
    if (e.k === 'left') toast(`${e.name}: ${t('gone')}`);
  }
  if (S.phase === 'play' && S.turn === S.you && (old?.turn !== S.you || old?.phase !== 'play')) S.pen ? snd.hit() : snd.turn();
  const key = S.code + S.phase + S.round;
  if (S.phase === 'round' || S.phase === 'end') { if (over !== key) { over = key; setTimeout(() => S && over === key && result(), fresh ? 650 : 0); } else if (sheet.dataset.k === 'res') result(true); }
  else { over = ''; if (sheet.dataset.k === 'res') shut(); }
}
let cd;
function result(again) {
  const end = S.phase === 'end', win = S.ev.i ?? S.p.findIndex(p => !p.out), w = end ? S.p.findIndex(p => !p.out) : win;
  if (!again) end && w === S.you ? snd.win() : tone(440, .2);
  const L = S.p.map((p, i) => ({ ...p, i })).filter(p => !p.late && !p.left).sort((a, b) => a.out - b.out || a.score - b.score);
  const title = end ? w === S.you ? t('youwin') : t('champ', S.p[w]?.name) : S.ev.k === 'fish' ? t('fish') : S.ev.k === 'round' ? t('wonround', S.p[win]?.name) : t('round', S.round);
  const left = h('span', { cls: 'num' }), b = boss();
  modal('res', title, h('div', { cls: 'list res' }, L.map(p => h('div', { cls: 'item' + (p.i === w ? ' win' : '') }, av(p.av), h('div', { cls: 'grow' }, h('div', { cls: 'cut' }, p.name + (p.i === S.you ? ` (${t('you')})` : '')), p.hand?.length ? h('div', { cls: 'hc' }, p.hand.map(mini)) : null, p.last < 0 && h('div', { cls: 'soft small' }, t('byq')), p.last > 0 && p.score === 0 && h('div', { cls: 'soft small' }, t('burn')), p.out && h('div', { cls: 'soft small' }, t('out'))), h('span', { cls: 'num add' + (p.last < 0 ? ' less' : '') }, p.last ? (p.last > 0 ? '+' : '−') + Math.abs(p.last) : ''), h('span', { cls: 'num tot' }, num(p.score))))),
    end ? [b ? btn(t('again'), () => tx({ t: 'again' })) : h('p', { cls: 'soft', style: 'text-align:center;padding:14px 0 4px' }, t('waitagain', bossName())), btn(t('leave'), () => { tx({ t: 'leave' }); home(); }, 'line')] : b ? btn([t('nextr') + ' ', left], () => tx({ t: 'next' })) : h('p', { cls: 'soft', style: 'text-align:center;padding:14px 0 4px' }, t('nextr') + ' ', left), again);
  clearInterval(cd); if (!end) { const f = () => { left.textContent = S ? Math.max(0, Math.ceil((S.left - (Date.now() - S.at)) / 1000)) : ''; }; f(); cd = setInterval(f, 500); }
}

// ---------- окна ----------
let chatOpen = false;
function modal(k, title, body, foot, same) {
  const y = same ? sheet.querySelector('.body')?.scrollTop : 0;
  chatOpen = k === 'chat'; sheet.dataset.k = k; sheet.hidden = false;
  const p = h('div', { cls: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: same ? 'animation:none' : '' }, h('h2', {}, title), h('div', { cls: 'body' }, body), foot);
  sheet.replaceChildren(p); p.querySelector('.body').scrollTop = y || 0;
}
function shut() { const k = sheet.dataset.k; sheet.hidden = true; sheet.dataset.k = ''; sheet.replaceChildren(); clearInterval(cd); chatOpen = false; if (S && k && k !== 'res' && (S.phase === 'round' || S.phase === 'end')) result(true); }
sheet.onclick = e => { if (e.target === sheet && sheet.dataset.k !== 'res') { shut(); if (S) draw(); } };
addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden && sheet.dataset.k !== 'res') { shut(); if (S) draw(); } });
const ask = (title, text, yes, f) => modal('ask', title, h('p', { cls: 'soft', style: 'text-align:center' }, text), [btn(yes, () => { shut(); f(); }, 'warn'), btn(t('stay'), shut, 'line')]);
const askLeave = () => { const p = S.p[S.you], live = S.phase !== 'lobby' && S.phase !== 'end' && !p.out; ask(t('leaveq'), t(live ? 'leavet' : 'leavel'), t('leave'), () => { tx({ t: 'leave' }); home(); }); };
const rules = () => modal('rules', t('rules'), h('div', { cls: 'rules' }, T.r[set.lang].map(([a, b]) => [h('b', {}, a), h('p', {}, b)])), btn(t('close'), shut, 'line'));
function chat() {
  const i = h('input', { cls: 'field', placeholder: t('msg'), 'aria-label': t('msg'), maxLength: 200, autocomplete: 'off', enterKeyHint: 'send', onkeydown: e => { if (e.key === 'Enter') go(); } }), go = () => { const s = i.value.trim(); if (s && tx({ t: 'chat', s })) i.value = ''; i.focus(); };
  modal('chat', t('chat'), h('div', { cls: 'msgs', id: 'msgs' }), [h('div', { cls: 'quick' }, ['😂', '😎', '😱', '🔥', '👏', '🤝', '😡', '🙈'].map(s => h('button', { on: () => tx({ t: 'chat', s }) }, s))), h('div', { cls: 'row gap' }, i, btn(t('send'), go, '', { style: 'margin-top:0' }))]);
  seen = S.chat.at(-1)?.n || seen; chatFill(); draw();
}
function chatFill() { const m = $('msgs'); if (!m || !S) return; m.replaceChildren(...(S.chat.length ? S.chat.map(x => h('div', { cls: 'bub' + (x.id === me ? ' my' : '') }, x.id !== me && h('small', {}, (AV[x.a] || '') + ' ' + x.w), x.s)) : [h('p', { cls: 'soft' }, t('nochat'))])); m.parentElement.scrollTop = 1e9; }

// ---------- голос: игроки соединяются напрямую ----------
let stream = null; const peers = new Map(), ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
function hang(id) { const p = peers.get(id); if (p) { peers.delete(id); p.pc.close(); p.a.remove(); } }
function hangup() { stream?.getTracks().forEach(x => x.stop()); stream = null; [...peers.keys()].forEach(hang); }
function peer(id) {
  if (peers.has(id)) return peers.get(id);
  const pc = new RTCPeerConnection(ICE), a = h('audio', { autoplay: true }); a.setAttribute('playsinline', ''); $('audio').append(a);
  const p = { pc, a, q: [], making: false, skip: false }; peers.set(id, p);
  pc.ontrack = e => { a.srcObject = e.streams[0] || new MediaStream([e.track]); a.play().catch(() => document.addEventListener('pointerdown', () => a.play().catch(() => {}), { once: true })); };
  pc.onicecandidate = e => { if (e.candidate) tx({ t: 'sig', to: id, d: { c: e.candidate } }); };
  pc.onnegotiationneeded = async () => { try { p.making = true; await pc.setLocalDescription(); tx({ t: 'sig', to: id, d: { s: pc.localDescription } }); } catch (e) { console.warn(e); } finally { p.making = false; } };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { hang(id); mesh(); } };
  stream?.getTracks().forEach(x => pc.addTrack(x, stream)); return p;
}
function mesh() { if (!S) return; const ids = S.p.filter(p => !p.bot && !p.left && p.on && p.id !== me).map(p => p.id); for (const id of peers.keys()) if (!ids.includes(id)) hang(id); if (stream) { ids.forEach(peer); if (!S.p[S.you].mic) tx({ t: 'mic', on: true }); } }
async function signal({ from: id, d }, twice) {
  if (!S?.p.some(p => p.id === id) || !d) return;
  const p = peer(id), pc = p.pc;
  try {
    if (d.s) {
      const clash = d.s.type === 'offer' && (p.making || pc.signalingState !== 'stable'); p.skip = clash && me < id; if (p.skip) return;
      await pc.setRemoteDescription(d.s); for (const c of p.q.splice(0)) await pc.addIceCandidate(c);
      if (d.s.type === 'offer') { await pc.setLocalDescription(); tx({ t: 'sig', to: id, d: { s: pc.localDescription } }); }
    } else if (d.c && !p.skip) pc.remoteDescription ? await pc.addIceCandidate(d.c) : p.q.push(d.c);
  } catch (e) { console.warn(e); if (d.s?.type === 'offer' && !twice) { hang(id); await signal({ from: id, d }, true); } }
}
async function voice() {
  if (stream) { stream.getTracks().forEach(x => x.stop()); for (const p of peers.values()) p.pc.getSenders().forEach(s => s.track && p.pc.removeTrack(s)); stream = null; tx({ t: 'mic', on: false }); toast(t('micoff')); return draw(); }
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { return toast(t('micno')); }
  if (!S) return hangup();
  for (const p of peers.values()) stream.getTracks().forEach(x => p.pc.addTrack(x, stream));
  tx({ t: 'mic', on: true }); mesh(); toast(t('micon')); draw();
}

addEventListener('resize', () => { if (S && !typing() && S.phase !== 'lobby') drawTable(); });
document.addEventListener('gesturestart', e => e.preventDefault());
look(); draw(); open();

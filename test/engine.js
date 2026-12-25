import assert from 'node:assert';
import * as E from '../lib/engine.js';
const mk = n => { const r = E.newRoom('T'); for (let i = 0; i < n; i++) E.join(r, { id: 'u' + i, name: 'N' + i, av: 0, conn: 'c' }, 0); return r; };
const set = (r, o) => Object.assign(r, { phase: 'play', turn: 0, pen: 0, extra: false, drawn: false, idle: 0 }, o);
const H = (r, ...h) => r.p.forEach((p, i) => { p.hand = h[i] || ['9♦', '10♦']; });
let r = mk(3);
// 6 и 7 копятся, король пик не отбивается
H(r, ['6♥', '9♠'], ['6♠', '7♥', 'K♥'], ['A♠', '10♠']); set(r, { discard: ['9♥'], deck: ['9♣', '9♦', 'J♦', 'J♣', 'J♥'] });
assert(E.play(r, 0, '6♥', 0)); assert.equal(r.pen, 1); assert.deepEqual(E.legal(r, 1), ['6♠']);
E.play(r, 1, '6♠', 0); assert.equal(r.pen, 2); E.take(r, 2, 0); assert.equal(r.p[2].hand.length, 4); assert.equal(r.turn, 0); assert.equal(r.pen, 0);
H(r, ['K♠', '9♠'], ['K♥', '6♠']); set(r, { discard: ['9♠'], deck: ['9♣', '9♦', 'J♦', 'J♣', 'J♥'] }); E.play(r, 0, 'K♠', 0); assert.equal(r.pen, 4); assert.deepEqual(E.legal(r, 1), []);
// туз пропускает, восьмёрку закрывают, ей не заканчивают
H(r, ['A♠', '9♠']); set(r, { discard: ['9♠'], deck: ['J♦'] }); E.play(r, 0, 'A♠', 0); assert.equal(r.turn, 2);
H(r, ['8♠', '8♥']); set(r, { discard: ['9♠'], deck: ['J♦', '10♥'] }); E.play(r, 0, '8♠', 0); assert.equal(r.turn, 0); assert.deepEqual(E.legal(r, 0), []); E.take(r, 0, 0); assert.equal(r.turn, 0); assert.deepEqual(E.legal(r, 0), ['8♥']);
// счёт: ровно 101 сгорает, перебор выбывает, одна дама 20/40, последняя шестёрка даёт карту следующему
H(r, ['6♠'], ['A♥'], ['Q♠']); r.p.forEach((p, i) => { p.score = [5, 85, 62][i]; p.out = false; }); set(r, { discard: ['9♠'], deck: ['J♦', '6♣'] });
r.p[1].score = 84; E.play(r, 0, '6♠', 0); assert.equal(r.p[1].score, 0, '84+11+6'); assert(r.p[2].out, '62+40'); assert.equal(r.phase, 'round'); assert.equal(r.start, 0, 'выбыл сильнейший штраф, ходит следующий');
assert.equal(E.handCost(['Q♥']), 20); assert.equal(E.handCost(['Q♥', '9♦']), 3);
// один на один: 6 и 7 не переводятся, ни за столом на двоих, ни когда двое остались
for (const n of [2, 3]) { r = mk(n); H(r, ['6♥', '9♠'], ['6♠', '7♥', 'K♥']); if (n === 3) r.p[2].out = true; set(r, { discard: ['9♥'], deck: ['9♣', '9♦', 'J♦', 'J♣'] });
  E.play(r, 0, '6♥', 0); assert.deepEqual(E.legal(r, 1), []); assert(!E.play(r, 1, '6♠', 0)); E.take(r, 1, 0); assert.equal(r.p[1].hand.length, 4); assert.equal(r.pen, 0); assert.equal(r.turn, 0); }
// любая дама ложится на любую карту и закрывает восьмёрку, но штраф не снимает
for (const q of ['Q♠', 'Q♥', 'Q♦', 'Q♣']) for (const top of ['9♠', '10♥', 'A♦', 'J♣', '8♠']) { r = mk(3); H(r, [q, '10♠', '7♥']); set(r, { discard: [top], deck: ['J♦'], kind: E.rank(top), extra: top === '8♠' }); assert(E.legal(r, 0).includes(q), q + ' на ' + top); assert(E.play(r, 0, q, 0)); assert.equal(r.turn, 1); assert(!r.extra); }
for (const top of ['6♠', '7♠', 'K♠']) { r = mk(3); H(r, ['Q♠', 'Q♥']); set(r, { discard: [top], deck: ['J♦'], pen: 1, kind: E.rank(top) }); assert.deepEqual(E.legal(r, 0), []); }
r = mk(3); H(r, ['Q♥', '10♠'], ['9♠', '9♥', 'Q♣']); set(r, { discard: ['9♣'], deck: ['J♦'] }); E.play(r, 0, 'Q♥', 0); assert.deepEqual(E.legal(r, 1), ['9♥', 'Q♣']);
// положивший даму заказывает масть; заказ держится, пока его не закрыли; без выбора остаётся масть самой дамы
r = mk(3); H(r, ['Q♥', '10♠'], ['9♠', '9♥', 'Q♣'], ['K♦', '9♦']); set(r, { discard: ['9♣'], deck: ['J♦', 'J♥'] }); assert(E.play(r, 0, 'Q♥', 0, '♠')); assert.equal(E.view(r, 1, 0).suit, '♠'); assert.deepEqual(E.legal(r, 1), ['9♠', 'Q♣']);
E.play(r, 1, 'Q♣', 0, '♦'); assert.deepEqual(E.legal(r, 2), ['K♦', '9♦']); E.play(r, 2, '9♦', 0); assert.equal(r.suit, ''); 
r = mk(3); H(r, ['Q♥', '10♠'], ['9♣', '10♣']); set(r, { discard: ['9♣'], deck: ['J♥', 'J♦'] }); E.play(r, 0, 'Q♥', 0, 'X'); assert.equal(r.suit, '♥'); E.take(r, 1, 0); assert.equal(r.suit, '♥', 'заказ не пропадает, если взяли карту');
// закончил дамой: минус 20, пиковой минус 40, счёт может стать отрицательным; остальным очки как обычно
for (const [q, was, now] of [['Q♥', 50, 30], ['Q♠', 50, 10], ['Q♠', 5, -35], ['Q♦', 20, 0]]) { r = mk(3); H(r, [q], ['A♥'], ['Q♠']); r.p[0].score = was; set(r, { discard: ['9♣'], deck: ['J♦'] }); E.play(r, 0, q, 0); assert.equal(r.p[0].score, now); assert.equal(r.p[1].score, 11); assert.equal(r.p[2].score, 40); assert.equal(r.phase, 'round'); assert.equal(r.start, 2); }
r = mk(2); H(r, ['9♠'], ['A♥']); r.p[0].score = 50; set(r, { discard: ['9♣'], deck: ['J♦'] }); E.play(r, 0, '9♠', 0); assert.equal(r.p[0].score, 50);
// чужие карты не утекают
r = mk(8); E.act(r, 0, { t: 'start' }, 0); const s = JSON.stringify(E.view(r, 3, 0)); assert(!s.includes('"hand":[]') && E.view(r, 3, 0).p.every(p => p.hand === undefined) && !s.includes('conn'));
assert(!E.act(r, (r.turn + 1) % 8, { t: 'take' }, 0), 'чужой ход'); assert(!E.act(r, r.turn, { t: 'play', c: 'Z♠' }, 0));
// полные игры: карты не теряются, всё заканчивается, с уходами по дороге
const stat = {};
for (let n = 2; n <= 8; n++) {
  let rounds = 0, moves = 0, fish = 0; const G = 400;
  for (let g = 0; g < G; g++) {
    const r = mk(n); E.act(r, 0, { t: 'start' }, 0); let now = 0, k = 0, total = 36 * E.decks(n), rd = 0;
    while (r.phase !== 'end') {
      if (++k > 20000) throw Error('зависло ' + n);
      if (r.round !== rd) { rd = r.round; total = r.deck.length + r.discard.length + r.p.reduce((s, p) => s + p.hand.length, 0); assert.equal(total % 36, 0); }
      if (r.phase === 'round') { if (r.ev.k === 'fish') fish++; rounds++; assert(E.act(r, E.host(r), { t: 'next' }, now)); continue; }
      if (g % 5 === 0 && k === 60) { E.leave(r, 1 % n, now); continue; }
      if (g % 7 === 0 && Math.random() < .3) E.take(r, r.turn, now); else E.bot(r, now);
      moves++; assert.equal(r.deck.length + r.discard.length + r.p.reduce((s, p) => s + p.hand.length, 0), total);
      if (r.phase === 'play') assert(!r.p[r.turn].out);
    }
    assert.equal(r.p.filter(p => !p.out).length, 1);
  }
  stat[n] = { rounds: (rounds / G).toFixed(1), moves: Math.round(moves / G), fish };
}
console.table(stat);
// все люди выбыли: боты доигрывают сразу
r = mk(1); for (let i = 0; i < 7; i++) E.act(r, 0, { t: 'bot' }, 0); E.act(r, 0, { t: 'start' }, 0); r.p[0].out = true; E.rush(r, 0); assert.equal(r.phase, 'end');
console.log('правила: ok');

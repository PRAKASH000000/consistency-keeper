'use strict';
const assert = require('assert');
const L = require('../logic.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('sequence cycles reference/camera/light', () => {
  assert.strictEqual(L.nextNeeded(0), 'reference');
  assert.strictEqual(L.nextNeeded(1), 'camera');
  assert.strictEqual(L.nextNeeded(2), 'light');
  assert.strictEqual(L.nextNeeded(3), 'reference');
});
t('correct token scores with combo', () => {
  assert.deepStrictEqual(L.scoreFor('reference', 'reference', 2),
    { points: 120, combo: 3, lifeLost: false, correct: true });
});
t('wrong token small points, combo reset', () => {
  const r = L.scoreFor('light', 'reference', 5);
  assert.strictEqual(r.points, 10); assert.strictEqual(r.combo, 0); assert.strictEqual(r.correct, false);
});
t('drift costs a life', () => {
  const r = L.scoreFor('drift', 'reference', 5);
  assert.strictEqual(r.lifeLost, true); assert.strictEqual(r.points, 0);
});
t('collision respects radius and padding', () => {
  assert.strictEqual(L.collides({ x: 0, y: 0, r: 20 }, { x: 30, y: 0, r: 20 }), true);
  assert.strictEqual(L.collides({ x: 0, y: 0, r: 20 }, { x: 50, y: 0, r: 20 }), false);
});
t('levels and speed rise', () => {
  assert.strictEqual(L.levelFor(0), 1); assert.strictEqual(L.levelFor(6), 2);
  assert.ok(L.speedFor(3) > L.speedFor(1));
});
t('rng is deterministic and in range', () => {
  const a = L.rng(42), b = L.rng(42);
  for (let i = 0; i < 20; i++) { const v = a(); assert.strictEqual(v, b()); assert.ok(v >= 0 && v < 1); }
});
t('spawn kinds are valid, needed is common', () => {
  const rand = L.rng(7); let needed = 0;
  for (let i = 0; i < 1000; i++) {
    const k = L.spawnKind(rand, 'camera');
    assert.ok(['reference', 'camera', 'light', 'drift'].includes(k));
    if (k === 'camera') needed++;
  }
  assert.ok(needed > 300, 'needed token should spawn often, got ' + needed);
});
t('grade bands', () => {
  assert.strictEqual(L.grade(2600), 'Director');
  assert.strictEqual(L.grade(100), 'First take');
});
console.log(n + '/' + n + ' tests passed');

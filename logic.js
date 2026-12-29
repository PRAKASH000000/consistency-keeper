// Consistency Keeper - pure game logic (browser + Node). Original code, MIT.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ConsistencyLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SEQUENCE = ['reference', 'camera', 'light'];
  function nextNeeded(collected) { return SEQUENCE[collected % SEQUENCE.length]; }
  function scoreFor(kind, needed, combo) {
    if (kind === 'drift') return { points: 0, combo: 0, lifeLost: true, correct: false };
    if (kind === needed) return { points: 100 + combo * 10, combo: combo + 1, lifeLost: false, correct: true };
    return { points: 10, combo: 0, lifeLost: false, correct: false };
  }
  function collides(a, b, pad) {
    pad = pad || 0;
    return Math.abs(a.x - b.x) < (a.r + b.r - pad) && Math.abs(a.y - b.y) < (a.r + b.r - pad);
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function levelFor(collected) { return 1 + Math.floor(collected / 6); }
  function speedFor(level) { return 90 + (level - 1) * 22; } // px/sec fall speed
  // Deterministic RNG so tests and daily seeds are reproducible.
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function spawnKind(rand, needed) {
    var r = rand();
    if (r < 0.28) return 'drift';
    if (r < 0.72) return needed; // needed token is common enough to keep flow
    var others = SEQUENCE.filter(function (k) { return k !== needed; });
    return others[Math.floor(rand() * others.length)];
  }
  function grade(score) {
    if (score >= 2500) return 'Director';
    if (score >= 1500) return 'On-model pro';
    if (score >= 800) return 'Steady creator';
    if (score >= 300) return 'Warming up';
    return 'First take';
  }
  return { SEQUENCE: SEQUENCE, nextNeeded: nextNeeded, scoreFor: scoreFor, collides: collides,
           clamp: clamp, levelFor: levelFor, speedFor: speedFor, rng: rng, spawnKind: spawnKind, grade: grade };
});

// Consistency Keeper - canvas game. Original code, MIT. No assets, no tracking.
(function () {
  'use strict';
  var L = window.ConsistencyLogic;
  var canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var ICON = { reference: '🖼', camera: '🎥', light: '💡', drift: '🌀' };
  var NAMES = {
    en: { reference: 'Reference', camera: 'Camera', light: 'Light', drift: 'Drift' },
    ta: { reference: 'குறிப்பு', camera: 'கேமரா', light: 'ஒளி', drift: 'மாற்றம்' }
  };
  var TEXT = {
    en: { tagline: 'AI clips got longer — now keep the character the same in every shot.', score: 'Score', level: 'Level', next: 'Next',
      howto: 'Move with arrow keys / WASD, drag, or tap-and-hold. Collect 🖼 Reference → 🎥 Camera → 💡 Light in order for combo points. Avoid 🌀 Drift — it costs a life.',
      over: 'Final take!', again: 'Play again', share: 'Copy my score', pause: 'Pause', resume: 'Resume', restart: 'Restart', lang: 'தமிழ்' },
    ta: { tagline: 'AI கிளிப்கள் நீளமாகின — இப்போது ஒவ்வொரு ஷாட்டிலும் கதாபாத்திரத்தை அதேபடி வைக்கவும்.', score: 'மதிப்பெண்', level: 'நிலை', next: 'அடுத்து',
      howto: 'அம்புக்குறிகள் / WASD, இழுத்தல் அல்லது தொட்டுப் பிடித்தல் மூலம் நகரவும். 🖼 குறிப்பு → 🎥 கேமரா → 💡 ஒளி வரிசையில் சேகரிக்கவும். 🌀 மாற்றத்தைத் தவிர்க்கவும் — ஒரு உயிர் போகும்.',
      over: 'இறுதி டேக்!', again: 'மீண்டும் விளையாடு', share: 'என் மதிப்பெண்ணை நகலெடு', pause: 'இடைநிறுத்து', resume: 'தொடர்', restart: 'மீண்டும் தொடங்கு', lang: 'English' }
  };
  var lang = 'en', state, keys = {}, pointer = null, last = 0, spawnAt = 0;
  var rand = L.rng(Date.now() % 100000);

  function reset() {
    state = { x: W / 2, y: H - 70, r: 22, score: 0, lives: 3, time: 60, collected: 0, combo: 0, items: [], paused: false, done: false };
    document.getElementById('over').hidden = true;
    syncHud();
  }
  function needed() { return L.nextNeeded(state.collected); }
  function syncHud() {
    document.getElementById('score').textContent = state.score;
    document.getElementById('lives').textContent = state.lives;
    document.getElementById('time').textContent = Math.ceil(state.time);
    document.getElementById('level').textContent = L.levelFor(state.collected);
    document.getElementById('next').textContent = ICON[needed()] + ' ' + NAMES[lang][needed()];
  }
  function spawn() {
    var kind = L.spawnKind(rand, needed());
    state.items.push({ kind: kind, x: 30 + rand() * (W - 60), y: -30, r: 20 });
  }
  function endGame() {
    state.done = true;
    var best = Math.max(state.score, +(localStorage.getItem('ck-best') || 0));
    localStorage.setItem('ck-best', best);
    document.getElementById('overTitle').textContent = TEXT[lang].over;
    document.getElementById('overText').textContent =
      state.score + ' pts · ' + L.grade(state.score) + ' · best ' + best +
      (lang === 'ta' ? ' · சிறந்த மதிப்பெண் இந்த உலாவியில் மட்டும் சேமிக்கப்படும்.' : ' · Best is saved only in this browser.');
    document.getElementById('over').hidden = false;
  }
  function step(dt) {
    if (state.paused || state.done) return;
    state.time -= dt;
    if (state.time <= 0 || state.lives <= 0) { state.time = Math.max(0, state.time); syncHud(); endGame(); return; }
    var sp = 320;
    if (keys.ArrowLeft || keys.a) state.x -= sp * dt;
    if (keys.ArrowRight || keys.d) state.x += sp * dt;
    if (keys.ArrowUp || keys.w) state.y -= sp * dt;
    if (keys.ArrowDown || keys.s) state.y += sp * dt;
    if (pointer) { state.x += (pointer.x - state.x) * Math.min(1, dt * 10); state.y += (pointer.y - state.y) * Math.min(1, dt * 10); }
    state.x = L.clamp(state.x, 24, W - 24); state.y = L.clamp(state.y, 24, H - 24);
    spawnAt -= dt;
    if (spawnAt <= 0) { spawn(); spawnAt = Math.max(0.45, 0.95 - L.levelFor(state.collected) * 0.06); }
    var fall = L.speedFor(L.levelFor(state.collected));
    state.items = state.items.filter(function (it) {
      it.y += fall * dt;
      if (L.collides(state, it, 6)) {
        var res = L.scoreFor(it.kind, needed(), state.combo);
        state.score += res.points; state.combo = res.combo;
        if (res.lifeLost) state.lives -= 1;
        if (res.correct) state.collected += 1;
        syncHud();
        return false;
      }
      return it.y < H + 40;
    });
    syncHud();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    // depth rings (true layered look, not flat)
    for (var i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(120,160,255,' + (0.05 + i * 0.03) + ')';
      ctx.beginPath(); ctx.ellipse(W / 2, H * 0.92, 60 + i * 55, 16 + i * 12, 0, 0, Math.PI * 2); ctx.stroke();
    }
    state.items.forEach(function (it) {
      ctx.beginPath(); ctx.fillStyle = it.kind === 'drift' ? '#5b1f3d' : (it.kind === needed() ? '#274d2d' : '#22305e');
      ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fill();
      ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ICON[it.kind], it.x, it.y + 1);
    });
    // red-scarf stickman (original character)
    var x = state.x, y = state.y;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 18, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 14);
    ctx.moveTo(x, y + 2); ctx.lineTo(x - 14, y + 10); ctx.moveTo(x, y + 2); ctx.lineTo(x + 14, y - 6);
    ctx.moveTo(x, y + 14); ctx.lineTo(x - 12, y + 30); ctx.moveTo(x, y + 14); ctx.lineTo(x + 12, y + 30); ctx.stroke();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 8, y - 10); ctx.quadraticCurveTo(x + 16, y - 14, x + 24, y - 2); ctx.stroke();
    if (state.paused) { ctx.fillStyle = '#fff'; ctx.font = 'bold 28px system-ui'; ctx.fillText('⏸', W / 2, H / 2); }
  }
  function loop(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    step(dt); draw(); requestAnimationFrame(loop);
  }
  function applyLang() {
    var t = TEXT[lang];
    document.getElementById('tagline').textContent = t.tagline;
    document.getElementById('scoreLabel').textContent = t.score;
    document.getElementById('levelLabel').textContent = t.level;
    document.getElementById('nextLabel').textContent = t.next;
    document.getElementById('howto').textContent = t.howto;
    document.getElementById('langBtn').textContent = t.lang;
    document.getElementById('pauseBtn').textContent = state && state.paused ? t.resume : t.pause;
    document.getElementById('restartBtn').textContent = t.restart;
    document.getElementById('againBtn').textContent = t.again;
    document.getElementById('shareBtn').textContent = t.share;
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
    syncHud();
  }
  document.addEventListener('keydown', function (e) { keys[e.key] = true; if (e.key.indexOf('Arrow') === 0) e.preventDefault(); });
  document.addEventListener('keyup', function (e) { keys[e.key] = false; });
  function toCanvas(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  canvas.addEventListener('pointerdown', function (e) { pointer = toCanvas(e); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) { if (pointer) pointer = toCanvas(e); });
  canvas.addEventListener('pointerup', function () { pointer = null; });
  canvas.addEventListener('pointercancel', function () { pointer = null; });
  document.getElementById('langBtn').onclick = function () { lang = lang === 'en' ? 'ta' : 'en'; applyLang(); };
  document.getElementById('pauseBtn').onclick = function () { state.paused = !state.paused; applyLang(); };
  document.getElementById('restartBtn').onclick = reset;
  document.getElementById('againBtn').onclick = reset;
  document.getElementById('shareBtn').onclick = function () {
    var txt = 'I scored ' + state.score + ' in Consistency Keeper 🎬 Play free: ' + location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(txt);
    this.textContent = lang === 'ta' ? 'நகலெடுக்கப்பட்டது ✓' : 'Copied ✓';
  };
  reset(); applyLang(); requestAnimationFrame(loop);
})();

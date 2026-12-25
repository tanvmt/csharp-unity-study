// Nhạc nền và hiệu ứng 8-bit, tất cả tạo bằng code (Web Audio), không có file âm thanh. Mặc định tắt.
globalThis.Sfx = (() => {
  const KEY = 'csu-study-audio', VOICES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const CHORDS = { C: [0, 4, 7], G: [7, 11, 14], Am: [9, 12, 16], F: [5, 9, 12], Em: [4, 7, 11], Dm: [2, 5, 9], E: [4, 8, 11] };

  // Mỗi ô nhịp 8 nốt móc đơn. "-" là ngân tiếp nốt trước, "." là nghỉ.
  const TRACKS = {
    map: { bpm: 104, lead: 'triangle', leadVol: .2, arpVol: .035, chords: 'C G Am F C Em F G Am F C G Am F Dm G', notes: `
      E5 - G5 - E5 D5 C5 -   D5 - B4 - G4 - . .     C5 - E5 - A5 G5 E5 -   F5 - E5 - C5 - . .
      G5 - E5 - C5 D5 E5 -   B4 - E5 - G5 - E5 -    A5 - G5 F5 E5 D5 C5 -  D5 - - - . . G4 -
      A4 - C5 - E5 - - -     F5 - E5 - C5 - - -     G4 - C5 - E5 - - -     D5 - C5 - B4 - - -
      A4 - C5 - E5 - A5 -    G5 - F5 - E5 - C5 -    D5 - F5 - A5 - F5 -    G5 - - - D5 - . .` },
    boss: { bpm: 152, lead: 'square', leadVol: .075, arpVol: .03, drums: true, chords: 'Am Am F G Am C Dm E Dm Am Dm E F G E E', notes: `
      A4 . A4 C5 E5 - D5 C5  B4 . C5 B4 A4 - E4 -   A4 . A4 C5 F5 - E5 C5  D5 - B4 - G4 - B4 -
      A4 . C5 E5 A5 - G5 E5  G5 - E5 - C5 - E5 -    F5 - D5 F5 E5 D5 C5 B4 G#4 - B4 - E5 - - -
      D5 . D5 E5 F5 - E5 D5  C5 . C5 D5 E5 - C5 A4  F5 . E5 D5 A4 - D5 -   E5 - D5 - B4 - G#4 -
      A5 - G5 F5 C5 - F5 -   B5 - A5 G5 D5 - G5 -   G#5 - E5 - B4 - E5 -   E5 D5 B4 G#4 E4 - - -` }
  };
  const hz = semi => 261.63 * 2 ** (semi / 12); // tính từ C4
  const noteHz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return hz(VOICES[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12); };
  for (const t of Object.values(TRACKS)) { t.notes = t.notes.trim().split(/\s+/); t.chords = t.chords.split(' '); t.step = 30 / t.bpm; }

  // [tần số đầu, tần số cuối, bắt đầu, dài, dạng sóng, âm lượng]; dạng 'noise' là tiếng xì.
  const seq = (list, gap, len, type = 'square', vol = .1) => list.map((f, i) => [f, f, i * gap, len, type, vol]);
  const FX = {
    step: [[900, 500, 0, .045, 'noise', .05]],
    click: [[720, 560, 0, .05, 'square', .05]],
    pick: [[600, 760, 0, .09, 'triangle', .16]],
    right: seq([659, 988], .08, .16, 'triangle', .24),
    wrong: seq([233, 175], .11, .18, 'triangle', .26),
    hit: [[2200, 500, 0, .13, 'noise', .3], [420, 130, 0, .15, 'square', .11]],
    crit: [[3200, 400, 0, .26, 'noise', .36], [640, 110, 0, .22, 'square', .13], ...seq([784, 1175], .07, .14, 'square', .08)],
    hurt: [[800, 200, 0, .2, 'noise', .3], [200, 70, 0, .28, 'sawtooth', .13]],
    heal: seq([523, 659, 784, 1047], .06, .16, 'triangle', .2),
    scan: [[500, 1500, 0, .24, 'sine', .16], [1500, 900, .22, .16, 'sine', .11]],
    win: [...seq([523, 659, 784], .11, .13), [1047, 1047, .33, .42, 'square', .11]],
    lose: seq([392, 330, 262, 196], .16, .24, 'triangle', .26),
    level: [...seq([523, 659, 784, 1047, 1319], .08, .12), [1568, 1568, .4, .5, 'square', .1]]
  };

  let noiseBuf = null;
  function voice(ctx, out, f0, f1, at, len, type, vol) {
    const g = ctx.createGain(), end = at + len; let src;
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .006);
    g.gain.exponentialRampToValueAtTime(.0008, end);
    if (type === 'noise') {
      if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = .7; flt.frequency.setValueAtTime(f0, at); flt.frequency.exponentialRampToValueAtTime(f1, end);
      src = ctx.createBufferSource(); src.buffer = noiseBuf; src.connect(flt).connect(g);
    } else { src = ctx.createOscillator(); src.type = type; src.frequency.setValueAtTime(f0, at); if (f1 !== f0) src.frequency.exponentialRampToValueAtTime(f1, end); src.connect(g); }
    g.connect(out); src.start(at); src.stop(end + .02);
  }
  // Lên lịch một nốt móc đơn của bài nhạc.
  function playStep(ctx, out, name, i, at) {
    const t = TRACKS[name], bar = Math.floor(i / 8) % t.chords.length, k = i % 8, chord = CHORDS[t.chords[bar]], d = t.step, n = t.notes[i % t.notes.length];
    if (n !== '-' && n !== '.') { let len = 1; while (k + len < 8 && t.notes[(i + len) % t.notes.length] === '-') len++; const f = noteHz(n); voice(ctx, out, f, f, at, d * len * .95 + .05, t.lead, t.leadVol); }
    const a = hz(chord[[0, 1, 2, 1][k % 4]] + (chord[0] > 6 ? 0 : 12)); voice(ctx, out, a, a, at, d * .8, 'square', t.arpVol);
    const root = chord[0] - 24 + (chord[0] < 4 ? 12 : 0);
    if (t.drums) {
      const b = hz(root + (k % 2 ? 12 : 0)); voice(ctx, out, b, b, at, d * .85, 'triangle', .26);
      if (k % 4 === 0) voice(ctx, out, 150, 45, at, .13, 'sine', .42);
      if (k % 4 === 2) voice(ctx, out, 1800, 1200, at, .11, 'noise', .2);
      voice(ctx, out, 7000, 6000, at, .03, 'noise', .07);
    } else {
      if (k % 4 === 0) { const b = hz(root + (k ? 7 : 0)); voice(ctx, out, b, b, at, d * 3.4, 'triangle', .24); }
      if (k % 4 === 2) voice(ctx, out, 6000, 5000, at, .03, 'noise', .035);
    }
  }

  const cfg = { music: false, sfx: false, musicVol: 50, sfxVol: 70 };
  const browser = typeof document !== 'undefined';
  if (browser) try {
    const x = JSON.parse(localStorage.getItem(KEY));
    if (x) for (const k in cfg) { if (typeof x[k] === typeof cfg[k]) cfg[k] = typeof x[k] === 'number' ? Math.max(0, Math.min(100, x[k])) : x[k]; }
    else if (localStorage.getItem('csu-study-sound') === '1') cfg.sfx = true; // nút âm thanh bản trước
  } catch {}

  let ctx = null, bus = null, scene = null, cur = null, lastPlay = -1e9, lastName = '';
  const pos = { map: 0, boss: 0 }; // quay lại thì nhạc chơi tiếp, không về đầu bài
  function start() {
    if (ctx) return true;
    try {
      ctx = new AudioContext();
      const lim = ctx.createDynamicsCompressor(); lim.connect(ctx.destination);
      bus = { music: ctx.createGain(), sfx: ctx.createGain() };
      bus.music.connect(lim); bus.sfx.connect(lim); levels();
      setInterval(pump, 100);
      return true;
    } catch { ctx = null; return false; }
  }
  function levels() { if (ctx) for (const k of ['music', 'sfx']) bus[k].gain.setTargetAtTime(cfg[k] ? (cfg[k + 'Vol'] / 100) ** 2 * 1.6 : 0, ctx.currentTime, .03); }
  function pump() {
    const want = cfg.music ? scene : null;
    if (cur && cur.name !== want) { const g = cur.out; g.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => g.disconnect(), 1200); pos[cur.name] = cur.i; cur = null; }
    if (ctx.state !== 'running' || !want) return;
    if (!cur) { const out = ctx.createGain(); out.connect(bus.music); out.gain.setValueAtTime(0, ctx.currentTime); out.gain.setTargetAtTime(1, ctx.currentTime, .25); cur = { name: want, i: Math.floor(pos[want] / 8) * 8, at: ctx.currentTime + .08, out }; }
    if (cur.at < ctx.currentTime) cur.at = ctx.currentTime + .05; // máy bị khựng: bỏ qua, không dồn nốt
    while (cur.at < ctx.currentTime + .35) { playStep(ctx, cur.out, cur.name, cur.i++, cur.at); cur.at += TRACKS[cur.name].step; }
  }
  // Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm hoặc gõ phím. Tab bị ẩn thì im lặng.
  function wake() { if ((cfg.music || cfg.sfx) && !document.hidden && start() && ctx.state !== 'running') ctx.resume().catch(() => {}); }
  function play(name) {
    lastPlay = performance.now(); lastName = name;
    if (!cfg.sfx || !ctx || ctx.state === 'closed' || document.hidden) return;
    for (const [f0, f1, at, len, type, vol] of FX[name]) voice(ctx, bus.sfx, f0, f1, ctx.currentTime + .005 + at, len, type, vol);
  }
  function set(k, v) {
    cfg[k] = v; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {}
    wake(); levels();
    const b = document.querySelector(`[data-audio="${k}"]`); if (b) { b.setAttribute('aria-pressed', v); b.textContent = b.textContent.replace(/: .*/, v ? ': bật' : ': tắt'); }
    if (k.startsWith('sfx') && cfg.sfx) play('pick');
  }

  if (browser) {
    const box = document.getElementById('audio'), row = (k, n) => `<div><button data-audio="${k}" aria-pressed="${cfg[k]}">${n}: ${cfg[k] ? 'bật' : 'tắt'}</button><input type="range" min="0" max="100" step="5" value="${cfg[k + 'Vol']}" data-vol="${k}" aria-label="Âm lượng ${n.toLowerCase()}"></div>`;
    const NAMES = { music: 'Nhạc nền', sfx: 'Hiệu ứng' };
    box.innerHTML = `<summary>Âm thanh</summary><div class="dialog">${row('music', NAMES.music)}${row('sfx', NAMES.sfx)}<small>Nhạc phát khi đi trên bản đồ và lúc đấu trùm.</small></div>`;
    box.addEventListener('click', e => { const k = e.target.closest('[data-audio]')?.dataset.audio; if (k) set(k, !cfg[k]); });
    box.addEventListener('input', e => { if (e.target.dataset.vol) { cfg[e.target.dataset.vol + 'Vol'] = +e.target.value; levels(); } });
    box.addEventListener('change', e => { if (e.target.dataset.vol) set(e.target.dataset.vol + 'Vol', +e.target.value); });
    addEventListener('pointerdown', e => { wake(); if (box.open && !box.contains(e.target)) box.open = false; }, true);
    addEventListener('keydown', e => { wake(); if (e.key === 'Escape' && box.open) { box.open = false; box.firstChild.focus(); } }, true);
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else wake(); });
    // Tiếng bấm nút chung, trừ khi lần bấm đó đã có tiếng riêng.
    addEventListener('click', e => { if (performance.now() - lastPlay > 60 && e.target.closest?.('button,a,summary')) play('click'); });
    const see = () => { scene = { battle: 'boss', world: 'map', title: 'map' }[document.body.dataset.scene] || null; };
    see(); new MutationObserver(see).observe(document.body, { attributes: true, attributeFilter: ['data-scene'] });
  }
  return { play, set, playStep, voice, TRACKS, FX, CHORDS, noteHz, get state() { return { ...cfg, scene, track: cur?.name || null, step: cur?.i || 0, ctx: ctx?.state || null, last: lastName }; } };
})();

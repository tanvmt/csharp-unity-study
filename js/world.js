// Thế giới 2D nhìn từ trên xuống và sân đấu, vẽ bằng canvas. Phần đầu là dữ liệu thuần, test được bằng Node.
globalThis.World = (() => {
  const W = 46, H = 28, T = 16;
  // 10 vùng: hàng trên từ trái sang phải, hàng dưới từ phải sang trái.
  const SITES = Array.from({ length: 10 }, (_, i) => i < 5 ? { x: 5 + 9 * i, y: 8 } : { x: 5 + 9 * (9 - i), y: 20 });
  // Mỗi vùng có chỗ cho 2 con bug.
  const BUGS = SITES.map(s => [{ x: s.x - 3, y: s.y + 4 }, { x: s.x + 3, y: s.y - 4 }]);
  // Người đứng cạnh đường. Bạn đứng ngay phía trên để nói chuyện.
  const NPCS = [{ id: 'sage', x: 8, y: 12 }, { id: 'smith', x: 17, y: 12 }, { id: 'libr', x: 35, y: 12 }, { id: 'exam', x: 44, y: 24 }];
  const BIOMES = [
    { a: '#5aa84f', b: '#6fbd5c', road: '#d9b777', sky: ['#7cc8f2', '#b6e3f7'], hill: '#3f8f5a', things: ['tree', 'tree', 'mush'] },
    { a: '#4d5a52', b: '#5b6a5f', road: '#8b8577', sky: ['#2b2f52', '#565c8a'], hill: '#363d4d', things: ['grave', 'grave', 'dead'] },
    { a: '#4a3f5e', b: '#574a6e', road: '#7a6c8f', sky: ['#1c162e', '#3a2f58'], hill: '#2c2344', things: ['rock', 'rock', 'mush'] },
    { a: '#9a8a6c', b: '#a99a7b', road: '#d3c6a3', sky: ['#c08a55', '#ecc98d'], hill: '#7d6a4c', things: ['pillar', 'books'] },
    { a: '#6e6a5a', b: '#7d7867', road: '#a39b85', sky: ['#6f8785', '#aebfb4'], hill: '#4f5148', things: ['barrel', 'crate'] },
    { a: '#d2b06a', b: '#dfc07c', road: '#f0dba4', sky: ['#ee9f5a', '#f9d596'], hill: '#b07f45', things: ['target', 'rock'] },
    { a: '#2f6f4a', b: '#3a8056', road: '#83a063', sky: ['#7a2e2e', '#d9683f'], hill: '#1f4a38', things: ['pine', 'pine', 'tree'] },
    { a: '#cdbb84', b: '#dac993', road: '#a77f4f', sky: ['#4eb0dd', '#a5e0f2'], hill: '#2f86ad', things: ['barrel', 'crate'] },
    { a: '#cfdcea', b: '#e1ebf5', road: '#a4b4cb', sky: ['#7587c9', '#c5d0f2'], hill: '#8fa3c8', things: ['pine', 'pillar'] },
    { a: '#3a4a78', b: '#46588b', road: '#7f93c9', sky: ['#141c40', '#3d5391'], hill: '#25336a', things: ['crystal', 'crystal', 'rock'] }
  ];
  const rnd = (x, y, s = 0) => { let n = Math.imul((x * 374761 + y * 668265 + s * 69069) | 0, 1274126177); n ^= n >>> 13; n = Math.imul(n, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  function region(x, y) {
    const c = Math.max(0, Math.min(4, Math.floor((x + Math.round(rnd(0, y, 5) * 2 - 1)) / 9)));
    return y + Math.round(rnd(x, 0, 6) * 2 - 1) < 14 ? c : 9 - c;
  }
  const road = (x, y) => ((y === 10 || y === 22) && x >= 4 && x <= 43) || (x === 43 && y >= 10 && y <= 22) || SITES.some(s => s.x === x && y > s.y && y <= s.y + 2);
  const water = (x, y) => y >= 25 && x >= 19 && x <= 26;
  const edge = (x, y) => x <= 0 || y <= 0 || x >= W - 1 || y >= H - 1;
  const gate = (x, y) => SITES.some(s => Math.abs(x - s.x) <= 1 && y <= s.y && y >= s.y - 3);
  function thing(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H || water(x, y) || gate(x, y)) return null;
    const list = BIOMES[region(x, y)].things, pick = list[Math.floor(rnd(x, y, 2) * list.length)];
    if (edge(x, y)) return pick;
    if ([-1, 0, 1].some(d => road(x, y + d) || road(x + d, y))) return null;
    if (NPCS.some(n => Math.abs(x - n.x) <= 1 && Math.abs(y - n.y) <= 1)) return null;
    if (SITES.some(s => Math.abs(x - s.x) <= 2 && Math.abs(y - s.y) <= 4) || BUGS.flat().some(b => Math.abs(x - b.x) <= 1 && Math.abs(y - b.y) <= 1)) return null;
    return rnd(x, y, 1) < .2 ? pick : null;
  }
  const solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H || water(x, y) || gate(x, y) || NPCS.some(n => n.x === x && n.y === y) || !!thing(x, y);
  const front = i => ({ x: SITES[i].x, y: SITES[i].y + 1 });
  // BFS: đường ngắn nhất, danh sách các ô phải bước qua. null nếu không tới được.
  function path(a, b) {
    const id = p => p.y * W + p.x, from = new Map([[id(a), null]]), queue = [a];
    for (const p of queue) {
      if (p.x === b.x && p.y === b.y) { const out = []; for (let c = p; from.get(id(c)); c = from.get(id(c))) out.unshift(c); return out; }
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = { x: p.x + dx, y: p.y + dy }; if (!solid(n.x, n.y) && !from.has(id(n))) { from.set(id(n), p); queue.push(n); } }
    }
    return null;
  }
  const near = p => {
    const i = SITES.findIndex(s => Math.abs(p.x - s.x) <= 1 && p.y - s.y >= 1 && p.y - s.y <= 2);
    if (i >= 0) return { type: 'site', i };
    const n = NPCS.find(n => Math.max(Math.abs(p.x - n.x), Math.abs(p.y - n.y)) <= 1);
    if (n) return { type: 'npc', id: n.id };
    for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if (Math.max(Math.abs(p.x - BUGS[i][j].x), Math.abs(p.y - BUGS[i][j].y)) <= 1) return { type: 'bug', i, j };
    return null;
  };

  // ---- Vẽ ----
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit(cv, scale) {
    const r = cv.getBoundingClientRect(), w = Math.max(80, Math.ceil(r.width / scale)), h = Math.max(60, Math.ceil(r.height / scale));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; return g;
  }
  let ground = null;
  function drawGround() {
    if (ground) return ground;
    ground = document.createElement('canvas'); ground.width = W * T; ground.height = H * T;
    const g = ground.getContext('2d'), dot = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const b = BIOMES[region(x, y)], px = x * T, py = y * T;
      if (water(x, y)) { dot('#2f86c0', px, py, T, T); for (let i = 0; i < 2; i++) dot('#6fc0e6', px + Math.floor(rnd(x, y, i) * 10), py + 3 + i * 7, 5, 1); if (!water(x, y - 1)) dot('#e8f4f8', px, py, T, 2); continue; }
      dot(b.a, px, py, T, T);
      for (let i = 0; i < 5; i++) { const u = Math.floor(rnd(x, y, 10 + i) * 14), v = Math.floor(rnd(x, y, 20 + i) * 14); dot(b.b, px + u, py + v, 2, 1); dot(b.b, px + u, py + v + 1, 1, 1); }
      if (road(x, y)) {
        const e = '#00000026', n = [[0, -1, 0, 0, T, 2], [0, 1, 0, 14, T, 2], [-1, 0, 0, 0, 2, T], [1, 0, 14, 0, 2, T]];
        dot(b.road, px, py, T, T);
        for (const [dx, dy, u, v, w, h] of n) if (!road(x + dx, y + dy)) dot(e, px + u, py + v, w, h);
        for (let i = 0; i < 3; i++) dot(e, px + 2 + Math.floor(rnd(x, y, 30 + i) * 11), py + 2 + Math.floor(rnd(x, y, 40 + i) * 11), 2, 1);
      }
      // Trộn màu ở ranh giới hai vùng cho khỏi thấy ô vuông.
      const here = region(x, y);
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const X = Math.min(W - 1, Math.max(0, x + dx)), Y = Math.min(H - 1, Math.max(0, y + dy)), o = region(X, Y);
        if (o === here || water(X, Y) || road(x, y) !== road(X, Y)) continue;
        for (let i = 0; i < 26; i++) {
          const u = Math.floor(rnd(x + dx * 50, y + dy * 50, 50 + i) * 14), v = Math.floor(rnd(x + dx * 50, y + dy * 50, 90 + i) ** 2 * 8);
          dot(road(x, y) ? BIOMES[o].road : BIOMES[o].a, px + (dx ? (dx < 0 ? v : 14 - v) : u), py + (dy ? (dy < 0 ? v : 14 - v) : u), 2, 2);
        }
      }
      if (here === 0 && !road(x, y) && rnd(x, y, 7) < .3) { const u = 3 + Math.floor(rnd(x, y, 8) * 8), v = 4 + Math.floor(rnd(x, y, 9) * 8), c = rnd(x, y, 11) < .5 ? '#ff8fa3' : '#ffe27a'; dot(c, px + u - 1, py + v, 3, 1); dot(c, px + u, py + v - 1, 1, 3); dot('#fff', px + u, py + v, 1, 1); }
    }
    return ground;
  }
  function drawGate(g, i, state, t) {
    const s = SITES[i], x = (s.x - 1) * T, y = (s.y - 3) * T, b = BIOMES[i], r = (c, u, v, w, h) => { g.fillStyle = c; g.fillRect(x + u, y + v, w, h); };
    r('#17131f', 0, 6, 48, 42); r('#17131f', 6, 0, 36, 8);
    r('#8f98a8', 2, 8, 44, 38); r('#c3cad6', 8, 2, 32, 6); r('#c3cad6', 2, 8, 44, 2); r('#6a7284', 2, 26, 44, 1); r('#6a7284', 12, 10, 1, 36); r('#6a7284', 36, 10, 1, 36);
    r('#17131f', 13, 13, 22, 35);
    if (state === 'locked') { r('#2a2740', 14, 14, 20, 34); for (let k = 0; k < 4; k++) r('#5a6172', 16 + k * 5, 14, 2, 34); r('#ffcf4a', 21, 26, 6, 6); r('#17131f', 23, 28, 2, 3); }
    else { r(b.sky[0], 14, 14, 20, 34); const k = calm() ? 0 : Math.floor(t / 250) % 3; for (let q = 0; q < 5; q++) r(b.sky[1], 15 + (q * 7 + k * 3) % 17, 16 + q * 6, 3, 2); }
    if (state === 'won') { r('#ffcf4a', 4, 12, 6, 14); r('#ffcf4a', 38, 12, 6, 14); r('#c9302f', 5, 13, 4, 10); r('#c9302f', 39, 13, 4, 10); }
  }
  const big = cv => Math.max(3, Math.round(Math.max(cv.clientWidth / 480, cv.clientHeight / 300))); // cỡ một pixel
  // Hạt bay trong không khí theo từng vùng: [màu, hướng ngang, hướng dọc, nhấp nháy]
  const AIR = [['#fff6c9', 8, 3, 0], ['#a9f7d0', 4, -5, 1], ['#b99be8', 3, 6, 0], ['#fff0c8', 5, 4, 0], ['#c9c4a8', 9, 5, 0], ['#ffe9b8', 16, 2, 0], ['#d8ff7a', 5, -4, 1], ['#ffffff', 14, 2, 0], ['#ffffff', 6, 15, 0], ['#8ff3ff', 2, -7, 1]];
  function drawAir(g, w, h, i, t) {
    if (calm()) return;
    const [c, vx, vy, blink] = AIR[i];
    g.fillStyle = c;
    for (let k = 0; k < 34; k++) {
      const sp = .6 + rnd(k, 3) * .9, x = (((rnd(k, 1) * w + t * vx * sp + Math.sin(t + k) * 6) % w) + w) % w, y = (((rnd(k, 2) * h + t * vy * sp) % h) + h) % h;
      g.globalAlpha = blink ? Math.max(0, Math.sin(t * 2 + k * 1.7)) * .9 : .55;
      g.fillRect(Math.round(x), Math.round(y), k % 4 ? 1 : 2, k % 4 ? 1 : 2);
    }
    g.globalAlpha = 1;
  }
  let miniBase = null;
  function mini(cv, pos, gates) {
    const g = cv.getContext('2d'), dot = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (!miniBase) { miniBase = document.createElement('canvas'); miniBase.width = W * 2; miniBase.height = H * 2; const m = miniBase.getContext('2d'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = BIOMES[region(x, y)]; m.fillStyle = water(x, y) ? '#2f86c0' : road(x, y) ? b.road : b.a; m.fillRect(x * 2, y * 2, 2, 2); } }
    g.drawImage(miniBase, 0, 0);
    SITES.forEach((s, i) => { dot('#0a0f1e', s.x * 2 - 2, s.y * 2 - 5, 6, 6); dot({ locked: '#8f98a8', open: '#ff5a5f', won: '#ffcf4a' }[gates[i]], s.x * 2 - 1, s.y * 2 - 4, 4, 4); });
    NPCS.forEach(n => dot('#8ff3ff', n.x * 2, n.y * 2, 2, 2));
    dot('#0a0f1e', pos.x * 2 - 1, pos.y * 2 - 1, 4, 4); dot('#fff', pos.x * 2, pos.y * 2, 2, 2);
  }
  // Di chuyển tự do, tính bằng ô. Thân nhân vật là hình hộp nhỏ quanh chân, trượt theo tường thay vì dính lại.
  const BODY = .3;
  const free = (x, y) => [-BODY, BODY].every(a => [-BODY, BODY].every(b => !solid(Math.round(x + a), Math.round(y + b))));
  function walk(p, dx, dy, dist) {
    const len = Math.hypot(dx, dy), out = { x: p.x, y: p.y };
    if (!len) return out;
    for (let left = dist; left > 1e-6; left -= .1) { // chia bước nhỏ để máy khựng cũng không xuyên tường
      const d = Math.min(.1, left), u = dx / len * d, v = dy / len * d;
      const goX = u && free(out.x + u, out.y), goY = v && free(goX ? out.x + u : out.x, out.y + v);
      if (goX) out.x += u;
      if (goY) out.y += v;
      if (goX || goY) continue;
      // Kẹt ở mép ô: nhích dần vào giữa ô để lọt qua khe một ô.
      const c = dx ? 'y' : 'x', to = Math.round(out[c]), off = to - out[c], next = { ...out, [c]: Math.abs(off) < d ? to : out[c] + Math.sign(off) * d };
      if (!off || (dx && dy) || solid(Math.round(out.x) + Math.sign(dx), Math.round(out.y) + Math.sign(dy)) || !free(next.x, next.y)) break;
      Object.assign(out, next);
    }
    return out;
  }
  // opt: start, gate(i) -> 'locked' | 'open' | 'won', bug(i, j) -> số sao hoặc null, onNear(near), onStep(pos), onEnter(near)
  function mount(cv, opt) {
    // pos: ô đang đứng (số nguyên), at: vị trí thật. pad: phần bản đồ bị hộp thoại che.
    let pos = solid(opt.start.x, opt.start.y) ? front(0) : { ...opt.start }, at = { ...pos }, way = [], face = 'down', left = false, want = null, held = null, last = performance.now(), cur, pad = null;
    const SPEED = 6.7 / 1000; // ô mỗi mili giây
    const tell = () => { const n = near(pos), k = JSON.stringify(n); if (k !== cur) { cur = k; opt.onNear(n); } opt.onStep(pos); };
    const look = (dx, dy) => { if (Math.abs(dx) > .01 && Math.abs(dx) >= Math.abs(dy)) { face = 'side'; left = dx < 0; } else if (Math.abs(dy) > .01) face = dy < 0 ? 'up' : 'down'; };
    // Đi trong một khung hình. Trả về true nếu nhân vật có nhích.
    function move(dt) {
      const x = at.x, y = at.y;
      let dist = SPEED * dt;
      if (held) { way = []; want = null; look(...held); at = walk(at, ...held, dist); }
      else while (way.length && dist > 0) {
        const t = way[0], dx = t.x - at.x, dy = t.y - at.y, d = Math.hypot(dx, dy);
        look(dx, dy);
        if (d <= dist) { at = { ...t }; way.shift(); dist -= d; } else { at = { x: at.x + dx / d * dist, y: at.y + dy / d * dist }; dist = 0; }
      }
      const p = { x: Math.round(at.x), y: Math.round(at.y) };
      if (p.x !== pos.x || p.y !== pos.y) { pos = p; if ((p.x + p.y) % 2) Sfx.play('step'); tell(); }
      if (!held && !way.length && want) { const n = near(pos); want = null; if (n) opt.onEnter(n); }
      return at.x !== x || at.y !== y;
    }
    function frame(now) {
      if (!cv.isConnected) return;
      const dt = Math.min(100, now - last), scene = opt.scene(); last = now;
      if (scene === 'battle') return requestAnimationFrame(frame);
      const walking = scene === 'world' && move(dt);
      const px = big(cv), cover = scene === 'title' ? 0 : opt.cover() / px;
      pad = pad === null || calm() ? cover : pad + (cover - pad) * .15;
      const g = fit(cv, px), hx = Math.round(at.x * T), hy = Math.round(at.y * T);
      const tour = scene === 'title' && !calm() ? Math.sin(now / 14000) * W * T * .3 : 0; // màn hình tiêu đề: máy quay lướt qua thế giới
      const cx = Math.round(Math.max(0, Math.min(W * T - cv.width, tour ? W * T / 2 + tour - cv.width / 2 : hx + 8 - cv.width / 2))), cy = Math.round(Math.max(0, Math.min(H * T - cv.height + pad, hy + 8 - (cv.height - pad) / 2)));
      cv.cam = { x: cx, y: cy, hero: at };
      g.setTransform(1, 0, 0, 1, -cx, -cy);
      g.drawImage(drawGround(), 0, 0);
      const list = [], bob = (s, h) => calm() ? 0 : Math.round(Math.sin(now / 260 + s) * h);
      const put = (img, x, y, k = 1, dy = 0, flip) => list.push([y, () => {
        const w = img.width * k, h = img.height * k, u = Math.round(x + 8 - w / 2), v = Math.round(y + 16 - h + dy);
        g.fillStyle = '#0000003a'; g.fillRect(Math.round(x + 8 - w * .36), Math.round(y + 14), Math.round(w * .72), 3);
        if (flip) { g.save(); g.translate(u + w, v); g.scale(-1, 1); g.drawImage(img, 0, 0, w, h); g.restore(); } else g.drawImage(img, u, v, w, h);
      }]);
      const x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1, x1 = x0 + Math.ceil(cv.width / T) + 2, y1 = y0 + Math.ceil(cv.height / T) + 3;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = thing(x, y); if (o) put(Sprites.canvas(o), x * T, y * T); }
      SITES.forEach((s, i) => {
        const st = opt.gate(i);
        list.push([(s.y - 1) * T, () => drawGate(g, i, st, now)]);
        if (st !== 'won') put(Sprites.canvas('p' + (i + 1), st === 'locked' ? 'shadow' : ''), s.x * T, s.y * T, 2, bob(i, 1.4));
        BUGS[i].forEach((b, j) => {
          const n = opt.bug(i, j);
          if (n === undefined) return;
          if (n === null) put(Sprites.canvas('bug'), b.x * T + (calm() ? 0 : Math.round(Math.sin(now / 700 + i + j * 2) * 5)), b.y * T, 1, bob(i * 3 + j, 1));
          else list.push([b.y * T, () => { for (let k = 0; k < 3; k++) { g.fillStyle = '#17131f'; g.fillRect(b.x * T + k * 6 - 1, b.y * T + 6, 5, 5); g.fillStyle = k < n ? '#ffcf4a' : '#6a7284'; g.fillRect(b.x * T + k * 6, b.y * T + 7, 3, 3); } }]);
        });
      });
      NPCS.forEach((n, i) => {
        put(Sprites.canvas(n.id), n.x * T, n.y * T, 1, bob(i * 2, .6));
        if (opt.mark(n.id) && Math.abs(pos.x - n.x) + Math.abs(pos.y - n.y) > 1) list.push([n.y * T + 1, () => { const u = n.x * T + 5, v = n.y * T - 13 + bob(0, 1.5); g.fillStyle = '#17131f'; g.fillRect(u - 1, v - 1, 7, 12); g.fillStyle = '#ffcf4a'; g.fillRect(u + 1, v + 1, 3, 5); g.fillRect(u + 1, v + 7, 3, 2); }]);
      });
      const f = walking ? 1 + Math.floor(now / 130) % 2 : 0;
      put(Sprites.canvas(`hero-${face}${f}`), hx, hy, 1, 0, face === 'side' && left);
      list.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
      if (way.length) { const e = way[way.length - 1]; g.strokeStyle = '#fff'; g.strokeRect(e.x * T + 2.5, e.y * T + 2.5, 11, 11); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      drawAir(g, cv.width, cv.height, tour ? Math.floor(now / 6000) % 10 : region(pos.x, pos.y), now / 1000);
      requestAnimationFrame(frame);
    }
    function goTo(p, enter) { const w = path(pos, p); if (!w) return false; way = w; want = enter || null; return true; }
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), c = cv.cam || { x: 0, y: 0 };
      const x = Math.floor(((e.clientX - r.left) * cv.width / r.width + c.x) / T), y = Math.floor(((e.clientY - r.top) * cv.height / r.height + c.y) / T);
      const i = SITES.findIndex(s => Math.abs(x - s.x) <= 1 && y <= s.y && y >= s.y - 3);
      if (i >= 0) return goTo(front(i), true);
      const n = NPCS.find(n => Math.abs(x - n.x) <= 1 && y <= n.y && y >= n.y - 1);
      if (n) return goTo({ x: n.x, y: n.y - 1 }, true);
      const b = BUGS.flat().find(b => Math.max(Math.abs(x - b.x), Math.abs(y - b.y)) <= 1);
      goTo(b || { x, y }, !!b);
    });
    tell(); requestAnimationFrame(frame);
    return { hold: d => { held = d; }, goTo, get pos() { return pos; } };
  }

  // Sân đấu: trùm ở xa bên phải, bạn ở gần bên trái và quay lưng lại.
  function arena(cv, { i, fx, text, dead }) {
    const b = BIOMES[i], t0 = performance.now(), foe = Sprites.canvas('p' + (i + 1)), me = Sprites.canvas('hero-up0');
    let done = false;
    (function frame(now) {
      if (!cv.isConnected || done) return;
      const still = calm(), g = fit(cv, Math.max(2, Math.min(6, Math.round(Math.min(cv.clientWidth / 200, cv.clientHeight / 165))))), w = cv.width, h = cv.height, t = still ? 9 : Math.max(0, (now - t0) / 1000), hor = Math.round(h * .5);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (fx === 'hero-hit' && t < .45 && t > .2) g.translate(Math.round(Math.sin(now / 18) * 3), 0);
      const box = (c, x, y, u, v) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(u), Math.round(v)); };
      box(b.sky[0], -4, 0, w + 8, hor); box(b.sky[1], -4, hor * .55, w + 8, hor * .45); for (let x = -4; x < w + 4; x += 4) box(b.sky[1], x, hor * .55 - 2, 2, 2);
      for (let x = -4; x < w + 4; x += 6) { const q = 8 + Math.round(6 * Math.sin(x / 23) + 5 * Math.sin(x / 9 + i)); box(b.hill, x, hor - q, 6, q); }
      box(b.a, -4, hor, w + 8, h - hor); for (let k = 0; k < 90; k++) box(b.b, rnd(k, i, 1) * w, hor + 3 + rnd(k, i, 2) * (h - hor), 4, 1);
      const disc = (x, y, r) => { for (let k = -5; k <= 5; k++) { const q = Math.sqrt(1 - (k / 5.5) ** 2) * r; box(k === 5 ? '#0003' : b.road, x - q, y + k, q * 2, 1); } };
      const fxx = Math.round(w * .74), fy = hor + 12, mx = Math.round(w * .24), my = h - 5;
      disc(fxx, fy, 34); disc(mx, my - 2, 40);
      const bob = still ? 0 : Math.round(Math.sin(now / 300) * 1.5), push = (a, z) => t > a && t < z ? Math.sin((t - a) / (z - a) * Math.PI) : 0;
      const hit = fx === 'boss-hit', lunge = hit ? push(0, .35) * 26 : 0, bite = fx === 'hero-hit' ? push(0, .35) * 26 : 0;
      const sink = dead ? Math.min(1, Math.max(0, (t - .5) / .6)) : 0, flash = hit && t > .18 && t < .5 && Math.floor(t * 20) % 2;
      const fh = Math.round(foe.height * 3 * (1 - sink));
      if (fh > 0) g.drawImage(flash ? Sprites.canvas('p' + (i + 1), 'flash') : foe, 0, 0, foe.width, foe.height * (1 - sink), Math.round(fxx - foe.width * 1.5 - bite + (flash ? 2 : 0)), Math.round(fy + 2 - fh + bob * (dead ? 0 : 1)), foe.width * 3, fh);
      const hurt = fx === 'hero-hit' && t > .2 && t < .5 && Math.floor(t * 20) % 2;
      g.drawImage(hurt ? Sprites.canvas('hero-up0', 'flash') : me, Math.round(mx - me.width * 2 + lunge), Math.round(my - me.height * 4 + 6 - lunge * .4), me.width * 4, me.height * 4);
      if (hit && t > .15 && t < .45) { const q = (t - .15) / .3; for (let k = 0; k < 12; k++) if (k / 12 < q) box(k % 3 ? '#fff' : '#ffcf4a', fxx - 22 + k * 4, fy - 44 + k * 4, 5, 3); }
      if (fx === 'heal' && t < 1) for (let k = 0; k < 6; k++) { const x = mx - 20 + k * 8, y = my - 20 - t * 30 - (k % 3) * 6; box('#7dff9b', x, y, 5, 1); box('#7dff9b', x + 2, y - 2, 1, 5); }
      if (text && (t < 1.3 || still)) {
        g.font = '24px VT323, monospace'; g.textAlign = 'center'; const x = hit ? fxx : mx + 34, y = (hit ? fy - 42 : my - 54) - (still ? 0 : Math.min(1, t * 2) * 8);
        g.fillStyle = '#17131f'; for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(text, x + u, y + v);
        g.fillStyle = hit ? '#ffcf4a' : fx === 'heal' ? '#7dff9b' : '#ff7b7b'; g.fillText(text, x, y);
      }
      if (still) { done = true; return; }
      requestAnimationFrame(frame);
    })(t0);
  }
  return { W, H, SITES, BUGS, NPCS, BIOMES, mini, solid, thing, region, path, walk, free, near, front, mount, arena };
})();

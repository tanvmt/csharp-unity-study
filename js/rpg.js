// Chế độ phiêu lưu: nhân vật, bản đồ, đấu trùm, săn bug.
// Mọi thứ của nhân vật được tính từ tiến độ học, nên không có dữ liệu riêng nào có thể lệch.
globalThis.Rpg = app => {
  const { $, esc, rich, paint, shuffle } = app;
  const BOSS = {
    p1: { n: 'Slime Bản Sao', say: 'Đánh ta à? Ngươi chỉ đánh trúng bản sao thôi!', loot: 'Kính Tham Chiếu', place: 'Đồng cỏ Dữ Liệu' },
    p2: { n: 'Hồn Ma Chưa Gỡ', say: 'Ngươi đã destroy ta, nhưng quên unsubscribe...', loot: 'Chuông Sự Kiện', place: 'Nghĩa địa Vòng Đời' },
    p3: { n: 'Nhện Bất Đồng Bộ', say: 'Cứ await đi, ta sẽ giăng tơ trong lúc ngươi chờ.', loot: 'Đồng Hồ Cát Await', place: 'Hang Coroutine' },
    p4: { n: 'Golem Save Hỏng', say: 'Tiến độ của ngươi... version mấy ấy nhỉ?', loot: 'Bia Đá Serialize', place: 'Thư viện Đá' },
    p5: { n: 'Thùng Rác Khổng Lồ', say: 'Mỗi frame cho ta một ít chuỗi nhé, ngon lắm!', loot: 'Chổi Thần GC', place: 'Bãi phế liệu Heap' },
    p6: { n: 'Xạ Thủ Xuyên Tường', say: 'Tường ư? Đạn của ta bay nhanh hơn physics.', loot: 'Cung Continuous', place: 'Thao trường Vector' },
    p7: { n: 'Rồng Lặp Vô Hạn', say: 'while (true) { ta sẽ thiêu ngươi; }', loot: 'Vảy Rồng Breakpoint', place: 'Mê cung Thuật Toán' },
    p8: { n: 'Kỵ Sĩ Tai Thỏ', say: 'Nút Back của ngươi nằm sau tai ta rồi!', loot: 'Mũ Safe Area', place: 'Cảng Phát Hành' },
    p9: { n: 'Pháp Sư Mì Ý', say: 'Mọi class của ta đều gọi lẫn nhau. Đẹp không?', loot: 'Bản Vẽ Kiến Trúc', place: 'Tháp Thiết Kế' },
    p10: { n: 'Gương Ảo Giác', say: 'Code của ta trông rất đúng. Tin ta đi.', loot: 'Kính Lúp Review', place: 'Điện Gương AI' }
  };
  const STATS = [
    { id: 'power', n: 'Sức mạnh', from: 'Nền tảng C#', use: 'tăng sát thương', t: ['ref', 'clo', 'evt', 'oop', 'lin'] },
    { id: 'guard', n: 'Phòng thủ', from: 'Hiệu năng, debug, mobile', use: 'giảm sát thương nhận', t: ['gc', 'perf', 'dbg', 'mob', 'rev'] },
    { id: 'life', n: 'Thể lực', from: 'Unity', use: 'tăng máu', t: ['life', 'async', 'data', 'phys', 'math'] },
    { id: 'mind', n: 'Trí tuệ', from: 'Thiết kế, thuật toán', use: 'thêm lượt Soi', t: ['arch', 'pat', 'sys', 'algo'] }
  ];
  const TITLES = [[1, 'Tân binh'], [3, 'Thợ săn bug'], [5, 'Chiến binh Script'], [8, 'Hiệp sĩ Prefab'], [12, 'Pháp sư Async'], [16, 'Đại kiến trúc sư'], [20, 'Huyền thoại Build xanh']];
  const NEED = 0.6, B_KEY = 'csu-study-battle';
  const topicQs = ids => QS.filter(q => ids.includes(q.t));
  // Mức nhớ 0-100 của một nhóm câu, đủ 3 mức là tối đa.
  const recall = qs => Math.round(qs.reduce((a, q) => a + Math.min(app.S.q[q.id]?.b || 0, Core.SOLID), 0) / (qs.length * Core.SOLID) * 100);
  const wins = () => new Set(Object.values(app.S.rpg).filter(x => BOSS[x.k] && x.ok).map(x => x.k));
  const hunted = id => app.S.rpg['hunt-' + id];
  const huntsOf = w => HUNT.filter(h => w.topics.includes(h.t));
  const level = () => Core.level(Core.xp(app.S));
  const title = lv => TITLES.filter(([n]) => lv >= n).pop()[1];
  function hero() {
    const v = Object.fromEntries(STATS.map(s => [s.id, recall(topicQs(s.t))])), loot = wins().size;
    return { v, loot, max: 100 + loot * 5 + Math.floor(v.life / 2), dmg: 12 + Math.floor(v.power / 10), guard: Math.floor(v.guard / 10), scan: 1 + Math.floor(v.mind / 34) };
  }
  const meter = (v, max, cls = '') => `<span class="hp ${cls}"><i style="width:${Math.max(0, v / max * 100)}%"></i></span>`;
  const stars = n => `<span class="stars" aria-label="${n} trên 3 sao">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;

  let battle = null, hunt = null, end = null;
  const keep = () => { try { battle ? sessionStorage.setItem(B_KEY, JSON.stringify(battle)) : sessionStorage.removeItem(B_KEY); } catch {} };
  try { const b = JSON.parse(sessionStorage.getItem(B_KEY)); if (b && BOSS[b.k] && [b.cur.id, ...b.deck, ...b.bad].every(id => QS.some(q => q.id === id))) battle = b; } catch {}
  const q = id => QS.find(x => x.id === id);
  // Ghi kết quả và báo nếu vừa lên cấp.
  function earn(change) {
    const a = Core.xp(app.S), lv = Core.level(a).lv;
    change(); app.save();
    const b = Core.xp(app.S), now = Core.level(b).lv;
    return { xp: b - a, up: now > lv ? now : 0 };
  }
  const gained = g => `${g.xp ? `<p><strong>+${g.xp} XP</strong></p>` : ''}${g.up ? `<p class="levelup">Lên cấp ${g.up}: ${title(g.up)}</p>` : ''}`;

  // ---- Thế giới ----
  const POS = 'csu-study-pos';
  let ctl = null, nearNow = null;
  const gateOf = i => { const w = PLAN[i], c = app.count(app.weekQs(w)); return wins().has(app.weekKey(w)) ? 'won' : c.seen >= c.n * NEED ? 'open' : 'locked'; };
  function prompt(n) {
    if (!n) return '<p>Bấm vào bản đồ để đi, hoặc dùng phím mũi tên, WASD. Enter để chọn.</p>';
    if (n.type === 'npc') {
      const left = Core.session(app.S, QS, app.today()).length, lab = LAB.find(l => !app.S.rpg['lab-' + l.id]), [who, say, btn] = {
        sage: ['Sư phụ Null', left ? `Hôm nay có ${left} câu chờ con. Mỗi lượt trả lời được 5 XP, đủ 10 lượt thưởng thêm 20.` : 'Hôm nay con đã ôn xong. Đi săn bug hoặc đấu trùm đi!', left ? '<button class="main" data-run="today">Bắt đầu học</button>' : '<button data-run="mix">20 câu ngẫu nhiên</button>'],
        smith: ['Thợ rèn Prefab', lab ? `Đọc nhiều rồi, giờ cầm búa lên! Lò rèn của ta đặt trong Unity 6. Bài tiếp theo: ${lab.name}. Rèn xong được 60 XP.` : 'Cả 10 món đều đã rèn xong. Tay nghề khá lắm!', '<a class="btn main" href="#thuc-hanh">Vào lò rèn</a>'],
        libr: ['Thủ thư Heap', 'Suỵt! Đọc lý thuyết và ví dụ trước rồi hãy làm câu hỏi. Cần tìm chủ đề nào?', '<a class="btn main" href="#chu-de">Mở kho sách</a><a class="btn" href="#lo-trinh">Xem lộ trình</a>'],
        exam: ['Giám khảo Assert', 'Đúng 80% trở lên thì qua. Có tính giờ, không có gợi ý. Dám thử không?', '<a class="btn main" href="#kiem-tra">Vào phòng thi</a>']
      }[n.id];
      return `${Sprites.draw(n.id, '')}<div><h3>${who}</h3>${type(say)}<div class="row">${btn}</div></div>`;
    }
    const w = PLAN[n.i], k = app.weekKey(w), b = BOSS[k];
    if (n.type === 'bug') {
      const h = huntsOf(w)[n.j], old = hunted(h.id);
      return `${Sprites.draw('bug', '')}<div><h3>${old ? 'Bug đã bắt' : 'Một con bug!'} ${old ? stars(old.ok) : ''}</h3>${type(`"${h.q}"`)}<div class="row"><button class="main" data-hunt="${h.id}">${old ? 'Săn lại' : 'Săn bug này'}</button></div></div>`;
    }
    const st = gateOf(n.i), c = app.count(app.weekQs(w));
    return `${Sprites.draw(k, '', st === 'locked' ? 'shadow' : '')}<div><h3>${st === 'locked' ? b.place : b.n}, tuần ${n.i + 1}</h3>${type(st === 'won' ? `Bạn đã hạ ${b.n} và nhận ${b.loot}.` : st === 'open' ? `"${b.say}"` : `Cổng còn khoá. Học thêm ${Math.ceil(c.n * NEED) - c.seen} câu của tuần này để gặp trùm.`)}
      <div class="row">${st === 'locked' ? '' : `<button class="${st === 'open' ? 'main' : ''}" data-boss="${k}">${st === 'won' ? 'Đấu lại' : 'Đấu trùm'}</button>`}<button class="${st === 'locked' ? 'main' : ''}" data-run="week" data-i="${n.i}">Học ở đây</button>${w.topics.map(t => `<a class="btn" href="#chu-de-${t}">Đọc: ${esc(app.topicOf(t).n)}</a>`).join('')}</div></div>`;
  }
  // Chữ hiện dần từng ký tự. Nội dung có đủ ngay từ đầu nên không ảnh hưởng trình đọc màn hình.
  const type = s => `<p class="type">${[...s].map((c, i) => `<span style="animation-delay:${i * 14}ms">${esc(c)}</span>`).join('')}</p>`;
  let gates = [], bugs = [], shown = '';
  function showPrompt() {
    if (!ctl) return;
    const html = prompt(nearNow);
    if (html === shown) return;
    shown = html; const p = $('prompt'); p.className = nearNow ? '' : 'tip'; p.innerHTML = html;
    p.style.animation = 'none'; p.offsetWidth; p.style.animation = '';
  }
  // Tính lại cổng, bug, nhiệm vụ sau khi tiến độ đổi.
  function refresh() {
    if (!ctl) return;
    gates = PLAN.map((w, i) => gateOf(i)); bugs = PLAN.map(w => huntsOf(w).slice(0, 2).map(h => hunted(h.id)?.ok ?? null));
    $('quest').innerHTML = `<h2>Nhiệm vụ hôm nay</h2><ul>${daily().map(([ok, x]) => `<li class="${ok ? 'ok' : ''}">${x}</li>`).join('')}</ul>`;
    World.mini($('mini'), ctl.pos, gates); showPrompt();
  }
  function mount() {
    let start = null;
    try { start = JSON.parse(sessionStorage.getItem(POS)); } catch {}
    if (!start || !Number.isInteger(start.x) || !Number.isInteger(start.y)) { const i = PLAN.findIndex((w, i) => gateOf(i) !== 'won'); start = i > 0 ? World.front(i) : { x: 8, y: 11 }; }
    gates = PLAN.map((w, i) => gateOf(i));
    ctl = World.mount($('world'), { start, scene: () => document.body.dataset.scene, cover: () => $('prompt').offsetHeight + 100, gate: i => gates[i], bug: (i, j) => bugs[i]?.[j],
      mark: id => id === 'sage' && daily().some(([ok]) => !ok),
      onNear: n => { nearNow = n; showPrompt(); if (n) Sfx.play('pick'); },
      onStep: p => { try { sessionStorage.setItem(POS, JSON.stringify(p)); } catch {} $('place').textContent = BOSS['p' + (World.region(p.x, p.y) + 1)].place; World.mini($('mini'), p, gates); },
      onEnter: () => $('prompt').querySelector('.main')?.focus({ preventScroll: true }) });
    $('mini').addEventListener('pointerdown', e => { const b = $('mini').getBoundingClientRect(); ctl.goTo({ x: Math.floor((e.clientX - b.left) / b.width * World.W), y: Math.floor((e.clientY - b.top) / b.height * World.H) }); });
    refresh();
  }
  const DIRS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  let down = []; // các phím hướng đang giữ, phím bấm sau cùng nằm cuối
  // Mỗi trục nghe theo phím bấm sau cùng, thả phím đó thì quay về phím còn đang giữ.
  const steer = () => { const axis = i => down.map(k => DIRS[k][i]).filter(Boolean).pop() || 0, v = [axis(0), axis(1)]; ctl.hold(v[0] || v[1] ? v : null); };
  // Trả về true nếu phím đã được dùng để đi lại trong thế giới.
  function key(e) {
    if (document.body.dataset.scene !== 'world' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return false;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = DIRS[k];
    if (d) { e.preventDefault(); if (!down.includes(k)) { down.push(k); steer(); } return true; }
    if (e.key === 'Enter' && !e.repeat && !e.target.closest('button,a,summary')) { const b = $('prompt').querySelector('.main'); if (b) { e.preventDefault(); b.click(); } return true; }
    return false;
  }
  function keyup(e) {
    if (!ctl || !down.length) return;
    const k = e && (e.key.length === 1 ? e.key.toLowerCase() : e.key);
    down = e ? down.filter(x => x !== k) : []; steer();
  }
  const hud = () => { const l = level(); return `${Sprites.draw('hero', '')}<div><b>Cấp ${l.lv}</b> ${title(l.lv)}${meter(l.into, l.need, 'xp')}<span>${l.into}/${l.need} XP</span><span>Chuỗi ${Core.streak(app.S, app.today())} ngày</span></div>`; };

  function daily() {
    const day = app.today(), n = Core.total(app.S.days[day]), left = Core.due(app.S, QS, day).length;
    return [[n >= 10, `Trả lời 10 lượt (${Math.min(n, 10)}/10), +20 XP`], [Object.values(app.S.rpg).some(x => x.k === 'hunt' && x.d === day), 'Săn được 1 bug mới'], [!left && n > 0, left ? `Ôn hết câu tới hạn, còn ${left}` : 'Ôn hết câu tới hạn']];
  }
  function viewMap() { app.setScene('world'); $('view').innerHTML = ''; }
  function viewHero() {
    const h = hero(), lv = level(), won = wins();
    $('view').innerHTML = `<section class="hero">${Sprites.draw('hero', 'Nhân vật của bạn')}<div class="who"><h2>Cấp ${lv.lv}: ${title(lv.lv)}</h2>
      ${meter(lv.into, lv.need, 'xp')}<p>${lv.into}/${lv.need} XP tới cấp ${lv.lv + 1}</p><p>Máu ${h.max}, sát thương ${h.dmg}, lượt Soi ${h.scan}</p></div></section>
    <div class="stats">${STATS.map(s => `<div><b>${s.n} ${h.v[s.id]}</b>${meter(h.v[s.id], 100, 'xp')}<small>${s.from}, ${s.use}</small></div>`).join('')}</div>
    <h3>Nhiệm vụ hôm nay</h3><ul class="daily">${daily().map(([ok, x]) => `<li class="${ok ? 'ok' : ''}">${ok ? 'Xong: ' : ''}${x}</li>`).join('')}</ul>
    <div class="row"><button class="main" data-run="today">Đi học (+5 XP mỗi lượt trả lời)</button></div>
    <p>Học 60% câu của một vùng để mở cổng gặp trùm. Săn bug thì lúc nào cũng được. Đã hạ ${won.size}/${PLAN.length} trùm.</p>
    <h3>Danh sách 10 vùng</h3><div class="map">${PLAN.map((w, i) => {
      const k = app.weekKey(w), b = BOSS[k], c = app.count(app.weekQs(w)), open = c.seen >= c.n * NEED, hs = huntsOf(w), done = won.has(k);
      return `<article class="${done ? 'won' : open ? '' : 'locked'}"><div class="scene">${Sprites.draw(k, open ? b.n : 'Trùm chưa lộ diện', open ? '' : 'shadow')}</div><div><h4>${b.place}</h4>
        <p>${done ? `Đã hạ ${b.n}, nhận ${b.loot} (+5 máu)` : open ? `${b.n} đang chờ bạn` : `Cổng đóng, cần học thêm ${Math.ceil(c.n * NEED) - c.seen} câu của tuần ${i + 1}`}</p>
        <div class="row">${open ? `<button class="${done ? '' : 'main'}" data-boss="${k}">${done ? 'Đấu lại' : 'Đấu trùm'}</button>` : `<button data-run="week" data-i="${i}">Học để mở cổng</button>`}
        ${hs.map((x, j) => `<button data-hunt="${x.id}">Săn bug ${j + 1} ${hunted(x.id) ? stars(hunted(x.id).ok) : ''}</button>`).join('')}</div></div></article>`;
    }).join('')}</div>`;
  }

  // ---- Đấu trùm ----
  const cardOf = id => ({ id, order: q(id).a ? shuffle([0, 1, 2, 3]) : null, hide: [], v: null, ok: null });
  function startBattle(k) {
    if (battle) return app.go('phieu-luu');
    const i = PLAN.findIndex(w => app.weekKey(w) === k), qs = app.weekQs(PLAN[i]), h = hero();
    if (app.count(qs).seen < qs.length * NEED) return app.go('phieu-luu');
    const deck = shuffle(qs.map(x => x.id)), hp = 100 + i * 10;
    battle = { k, hp: h.max, max: h.max, bhp: hp, bmax: hp, dmg: h.dmg, hit: Math.max(20, 34 + i - h.guard), scan: h.scan, potion: 1, combo: 0, turn: 1, deck, bad: [], xp0: Core.xp(app.S), cur: cardOf(deck.shift()), log: `"${BOSS[k].say}"`, fx: '' };
    end = hunt = null; keep(); app.go('phieu-luu'); $('view').scrollTop = 0;
  }
  function strike(v) {
    const b = battle, x = q(b.cur.id);
    if (b.cur.ok !== null) return;
    const ok = v !== null && (x.a ? v === 0 : Core.norm(v, x.strict) === Core.norm(x.o, x.strict));
    b.cur.v = v; b.cur.ok = ok;
    if (ok) {
      const big = ++b.combo % 3 === 0, d = b.dmg * (big ? 2 : 1);
      b.bhp = Math.max(0, b.bhp - d);
      b.log = `${big ? `Chuỗi ${b.combo}, đòn chí mạng! ` : 'Trúng đòn! '}${BOSS[b.k].n} mất ${d} máu.`; b.fx = 'boss-hit'; b.num = '-' + d; Sfx.play(big ? 'crit' : 'hit');
      b.deck.push(b.cur.id);
    } else {
      b.combo = 0; b.hp = Math.max(0, b.hp - b.hit);
      b.log = `${BOSS[b.k].n} phản đòn, bạn mất ${b.hit} máu.`; b.fx = 'hero-hit'; b.num = '-' + b.hit; Sfx.play('hurt');
      b.deck.splice(Math.min(3, b.deck.length), 0, b.cur.id); // câu sai quay lại sớm
      if (!b.bad.includes(b.cur.id)) b.bad.push(b.cur.id);
    }
    Core.answer(app.S, b.cur.id, ok, new Date(), app.device);
    keep(); app.save(); viewBattle(); b.fx = ''; keep();
    $('bt-next').focus({ preventScroll: true });
    $('bt-res').scrollIntoView({ block: 'nearest' });
  }
  function nextTurn() {
    const b = battle;
    if (b.bhp <= 0 || b.hp <= 0) {
      const win = b.bhp <= 0, first = win && !wins().has(b.k), now = new Date();
      const g = earn(() => { app.S.rpg[now.getTime() + '-' + app.device] = { d: Core.iso(now), k: b.k, ok: win ? 1 : 0, t: now.getTime() }; });
      // Tính cả XP kiếm được từ các câu trả lời trong trận.
      const before = Core.level(b.xp0).lv, lv = level().lv;
      end = { k: b.k, win, first, bad: b.bad, turn: b.turn, g: { xp: Core.xp(app.S) - b.xp0, up: lv > before ? lv : g.up } };
      Sfx.play(end.g.up ? 'level' : win ? 'win' : 'lose');
      battle = null; keep(); view(); $('view').scrollTop = 0;
      return;
    }
    b.turn++; b.cur = cardOf(b.deck.shift()); b.log = `Lượt ${b.turn}. ${b.combo ? `Chuỗi đúng: ${b.combo}.` : 'Tới lượt bạn.'}`;
    keep(); viewBattle(); $('bt-ans')?.focus({ preventScroll: true });
  }
  function viewBattle() {
    const b = battle, x = q(b.cur.id), over = b.cur.ok !== null, B = BOSS[b.k];
    app.setScene('battle');
    $('view').innerHTML = `<div class="duel"><div class="stage"><section class="arena"><canvas id="arena" aria-hidden="true"></canvas><div class="plate foe"><strong>${B.n}</strong>${meter(b.bhp, b.bmax)}<span>${b.bhp}/${b.bmax}</span></div>
      <div class="plate me"><strong>Bạn${b.combo > 1 ? `, chuỗi ${b.combo}` : ''}</strong>${meter(b.hp, b.max, 'me')}<span>${b.hp}/${b.max}</span></div></section><p class="dialog say" role="status">${esc(b.log)}</p></div><div class="quiz">
    <div class="talk">${Sprites.draw(b.k, '')}<div><p class="meta">${esc(app.topicOf(x.t).n)}</p><h2>${esc(x.q)}</h2></div></div>${x.c ? `<pre tabindex="0">${paint(x.c)}</pre>` : ''}`
    + (x.a ? `<div class="opts">${b.cur.order.filter(i => !b.cur.hide.includes(i)).map(i => `<button data-hit="${i}" ${over ? 'disabled' : ''} class="${over && i === 0 ? 'good' : over && i === b.cur.v ? 'wrong' : ''}">${esc(x.a[i])}</button>`).join('')}</div>`
           : `<div class="ask"><input id="bt-ans" aria-label="Câu trả lời" placeholder="Gõ câu trả lời" autocomplete="off" autocapitalize="off" spellcheck="false" ${over ? 'readonly' : ''} value="${esc(b.cur.v || '')}"><button class="main" id="bt-hit" ${over ? 'disabled' : ''}>Ra đòn</button></div><p id="hint" role="alert"></p>`)
    + (over ? `<div class="res" id="bt-res"><strong class="${b.cur.ok ? 'y' : 'n'}">${b.cur.ok ? 'Đúng' : 'Chưa đúng'}</strong>${x.o ? `, đáp án là <code>${esc(x.o)}</code>` : ''}<p>${rich(x.e)}</p></div>
        <div class="row"><button class="main" id="bt-next">${b.bhp <= 0 || b.hp <= 0 ? 'Xem kết quả' : 'Lượt tiếp'}</button></div>`
      : `<div class="row">${x.a ? `<button id="bt-scan" ${b.scan && !b.cur.hide.length ? '' : 'disabled'}>Soi: bỏ 2 đáp án sai (${b.scan})</button>` : ''}<button id="bt-potion" ${b.potion && b.hp < b.max ? '' : 'disabled'}>Bình máu +40 (${b.potion})</button><button id="bt-pass">Không biết, chịu đòn</button><button id="bt-run">Rút lui</button></div>`) + '</div></div>';
    World.arena($('arena'), { i: PLAN.findIndex(w => app.weekKey(w) === b.k), fx: b.fx, text: b.fx ? b.num : '', dead: b.bhp <= 0 });
  }
  function viewEnd() {
    const e = end, B = BOSS[e.k];
    app.setScene('panel', e.win ? 'Chiến thắng' : 'Thất bại');
    $('view').innerHTML = `<section class="hero ending">${Sprites.draw(e.win ? 'hero' : e.k, e.win ? 'Bạn' : B.n)}<div class="who"><h2>${e.win ? `Đã hạ ${B.n}!` : `${B.n} đã thắng trận này`}</h2>
      <p>${e.win ? (e.first ? `Nhận chiến lợi phẩm: ${B.loot}, tăng 5 máu tối đa.` : 'Trùm này bạn đã hạ trước đó, thưởng ít hơn.') : 'Bạn vẫn giữ XP từ các câu đã trả lời. Ôn các câu sai rồi quay lại.'}</p>${gained(e.g)}</div></section>
    ${e.bad.length ? `<h3>Câu bạn trả lời sai trong trận</h3><ul class="theory">${e.bad.map(id => `<li>${esc(q(id).q)} <br><small>${rich(q(id).e)}</small></li>`).join('')}</ul>` : '<p>Không sai câu nào.</p>'}
    <div class="row">${e.bad.length ? '<button class="main" id="bt-review">Ôn các câu này</button>' : ''}${e.win ? '' : `<button data-boss="${e.k}">Đấu lại</button>`}<button id="to-map">Về bản đồ</button></div>`;
  }

  // ---- Săn bug ----
  const parse = c => c.split('\n').map(l => ({ x: l.replace(/\s*\/\/!$/, ''), bug: /\/\/!$/.test(l) }));
  function viewHunt() {
    app.setScene('panel', 'Săn bug');
    const h = HUNT.find(x => x.id === hunt.id), lines = parse(h.c), over = hunt.done;
    $('view').innerHTML = `<p class="meta">Săn bug, ${esc(app.topicOf(h.t).n)}</p><h2>${esc(h.q)}</h2><p>${over ? '' : `Bấm vào dòng gây ra lỗi. ${stars(hunt.left)}`}</p>
    <div class="code" role="group" aria-label="Các dòng code">${lines.map((l, i) => l.x.trim() ? `<button data-line="${i}" ${over || hunt.miss.includes(i) ? 'disabled' : ''} class="${over && l.bug ? 'good' : hunt.miss.includes(i) ? 'wrong' : ''}"><span>${i + 1}</span><code>${paint(l.x)}</code></button>` : `<div><span>${i + 1}</span></div>`).join('')}</div>
    <div aria-live="polite">${over ? `<div class="res"><strong class="${hunt.found ? 'y' : 'n'}">${hunt.found ? 'Bắt được bug!' : 'Bug nằm ở dòng được tô xanh'}</strong> ${hunt.found ? stars(hunt.left) : ''}<p>${rich(h.e)}</p>${hunt.g ? gained(hunt.g) : ''}</div><p class="meta">Cách sửa</p><pre tabindex="0">${paint(h.fix)}</pre>`
      : hunt.miss.length ? '<p><strong>Dòng này ổn.</strong> Đọc lại triệu chứng, rồi lần theo dữ liệu từ trên xuống.</p>' : ''}</div>
    <div class="row">${over ? '<button class="main" id="hunt-next">Bug tiếp theo</button>' : '<button id="hunt-give">Xem đáp án</button>'}<button id="to-map">Về bản đồ</button></div>`;
  }
  function startHunt(id) { hunt = { id, left: 3, miss: [], done: false, found: false, g: null }; end = null; app.go('phieu-luu'); $('view').scrollTop = 0; }
  function pickLine(i) {
    const h = HUNT.find(x => x.id === hunt.id);
    if (hunt.done) return;
    if (!parse(h.c)[i].bug) { hunt.miss.push(i); hunt.left = Math.max(1, hunt.left - 1); Sfx.play('wrong'); return viewHunt(); }
    hunt.done = hunt.found = true;
    const old = hunted(h.id);
    if (!old || old.ok < hunt.left) hunt.g = earn(() => { app.S.rpg['hunt-' + h.id] = { d: old ? old.d : app.today(), k: 'hunt', ok: hunt.left, t: Date.now() }; });
    Sfx.play(hunt.g?.up ? 'level' : 'win');
    viewHunt(); $('hunt-next').focus({ preventScroll: true });
  }

  function view() { battle ? viewBattle() : hunt ? viewHunt() : end ? viewEnd() : viewMap(); }
  const viewFocus = () => document.querySelector('.opts button, #bt-ans')?.focus({ preventScroll: true });
  const toMap = () => { hunt = end = null; view(); $('view').scrollTop = 0; };
  const CLICKS = {
    'bt-hit': () => { const v = $('bt-ans').value; if (v.trim()) strike(v); else { $('hint').textContent = 'Bạn chưa gõ câu trả lời.'; $('bt-ans').focus(); } },
    'bt-pass': () => strike(null), 'bt-next': nextTurn,
    'bt-scan': () => { const b = battle; if (!b.scan || b.cur.hide.length || b.cur.ok !== null) return; b.scan--; b.cur.hide = shuffle([1, 2, 3]).slice(0, 2); b.log = 'Bạn soi ra hai đáp án sai.'; Sfx.play('scan'); keep(); viewBattle(); },
    'bt-potion': () => { const b = battle; if (!b.potion || b.hp >= b.max || b.cur.ok !== null) return; b.potion--; b.hp = Math.min(b.max, b.hp + 40); b.log = 'Bạn uống bình máu.'; b.fx = 'heal'; b.num = '+40'; Sfx.play('heal'); viewBattle(); b.fx = ''; keep(); viewFocus(); },
    'bt-run': b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để rút lui'; return; } battle = null; keep(); toMap(); },
    'bt-review': () => { const qs = end.bad.map(q); end = null; app.startRun(qs, 'phieu-luu'); },
    'hunt-give': () => { hunt.done = true; Sfx.play('wrong'); viewHunt(); },
    'hunt-next': () => { const i = HUNT.findIndex(h => h.id === hunt.id), order = [...HUNT.slice(i + 1), ...HUNT.slice(0, i)]; startHunt((order.find(h => !hunted(h.id)) || order[0]).id); },
    'to-map': toMap
  };
  // Trả về true nếu nút thuộc phần phiêu lưu.
  function click(b) {
    const d = b.dataset;
    if (d.boss) startBattle(d.boss);
    else if (d.hunt) startHunt(d.hunt);
    else if (d.hit) strike(+d.hit);
    else if (d.line) pickLine(+d.line);
    else if (CLICKS[b.id]) CLICKS[b.id](b);
    else return false;
    return true;
  }
  return { earn, gained, view, viewHero, mount, refresh, toMap, click, key, keyup, hud, enter: () => CLICKS['bt-hit'](), level, title, bossName: k => BOSS[k]?.n, huntCount: () => HUNT.filter(h => hunted(h.id)).length };
};

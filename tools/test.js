// Test luật học và gộp dữ liệu: node --test tools/test.js
const test = require('node:test'), eq = require('node:assert/strict').deepEqual, throws = require('node:assert/strict').throws;
require('../js/core.js');
const C = Core, at = (d, h = 9) => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x, h); };

test('đúng theo lịch thì giãn ra 1, 3, 7, 14, 30 ngày', () => {
  const s = C.empty(); let d = '2026-12-24'; const gaps = [];
  for (let i = 0; i < 6; i++) { C.answer(s, 'a', true, at(d), 'x'); const n = s.q.a.d; gaps.push(Math.round((at(n) - at(d)) / 864e5)); d = n; }
  eq(gaps, [1, 3, 7, 14, 30, 30]);
});
test('làm lại sớm không tăng mức, sai thì về 0 và cần ôn ngay', () => {
  const s = C.empty();
  C.answer(s, 'a', true, at('2026-12-24'), 'x'); C.answer(s, 'a', true, at('2026-12-24', 10), 'x');
  eq([s.q.a.b, s.q.a.d], [1, '2026-12-25']);
  C.answer(s, 'a', false, at('2026-12-24', 11), 'x');
  eq([s.q.a.b, s.q.a.d, s.q.a.ok], [0, '2026-12-24', 0]);
});
test('buổi học lấy câu tới hạn trước, rồi câu mới', () => {
  const s = C.empty(), qs = ['a', 'b', 'c', 'd'].map(id => ({ id }));
  C.answer(s, 'c', false, at('2026-12-24'), 'x'); C.answer(s, 'a', true, at('2026-12-24'), 'x');
  eq(C.session(s, qs, '2026-12-24', 20, 1).map(q => q.id), ['c', 'b']);
});
test('chuỗi ngày học qua năm mới, chưa học hôm nay vẫn tính tới hôm qua', () => {
  const s = C.empty();
  for (const d of ['2026-12-30', '2026-12-31', '2027-01-01']) C.answer(s, 'a', true, at(d), 'x');
  eq([C.streak(s, '2027-01-01'), C.streak(s, '2027-01-02'), C.streak(s, '2027-01-03')], [3, 3, 0]);
});
test('gộp hai máy: lấy bản mới hơn, không mất câu nào, thứ tự nào cũng như nhau', () => {
  const a = C.empty(), b = C.empty();
  C.answer(a, 'q1', true, at('2026-12-24', 9), 'm1'); C.answer(b, 'q1', false, at('2026-12-24', 10), 'm2'); C.answer(b, 'q2', true, at('2026-12-24', 8), 'm2');
  a.log.x = { d: '2026-12-24', x: 'cũ', t: 1 }; b.log.x = { d: '2026-12-24', x: '', t: 2 };
  const m = C.merge(a, b);
  eq(JSON.stringify(m), JSON.stringify(C.merge(b, a))); eq(JSON.stringify(m), JSON.stringify(C.merge(m, b)));
  eq([m.q.q1.ok, m.q.q2.ok, C.total(m.days['2026-12-24']), m.log.x.x], [0, 1, 3, '']);
});
test('chuyển tiến độ bản cũ', () => {
  const s = C.migrate({ a: 1, b: 0 }, [{ id: 'a' }, { id: 'b' }, { id: 'c' }], '2026-12-24');
  eq([s.q.a.ok, s.q.a.d, s.q.b.d, s.q.c], [1, '2026-12-25', '2026-12-24', undefined]);
});
test('dữ liệu lạ bị từ chối hoặc lọc bỏ', () => {
  for (const x of [null, [], 'x', {}, { v: 1 }]) throws(() => C.clean(x));
  eq(C.clean({ v: 2, q: { a: { b: 1, d: '<img>', t: 1 }, 'x"y': { b: 1, d: '2026-01-01', t: 1 } }, notes: 5 }), C.empty());
});
test('lịch lộ trình: đúng tuần, đúng ngày, qua tháng và hết lộ trình', () => {
  const p = { w: 1, d: '2026-12-28', t: 1 };
  eq(['2026-12-27', '2026-12-28', '2027-01-03', '2027-01-04', '2027-01-11'].map(d => C.planDay(p, 3, d)), [null, { w: 1, i: 0 }, { w: 1, i: 6 }, { w: 2, i: 0 }, null]);
  eq(C.planDay(undefined, 3, '2026-12-28'), null);
});
test('chia câu của tuần ra 3 buổi: đủ câu, đúng thứ tự, vừa sức, ưu tiên cắt ở chỗ hết chủ đề', () => {
  const mk = (...n) => n.flatMap((k, t) => Array.from({ length: k }, (_, i) => ({ id: t + '-' + i, t })));
  for (const n of [[17, 12], [14, 14], [11, 11, 12], [9, 7], [8], [12]]) {
    const qs = mk(...n), out = C.split(qs, 3);
    eq(out.flat(), qs); eq([out.length, out.every(x => x.length >= 2 && x.length <= 12)], [3, true]);
  }
  eq(C.split(mk(11, 11, 12), 3).map(x => x.length), [11, 11, 12]);
});
test('điểm kiểm tra và lịch được gộp, dữ liệu sai bị lọc', () => {
  const a = C.empty(), b = C.empty();
  a.tests.x = { d: '2026-12-25', k: 'p1', ok: 8, n: 10, s: 60, t: 5 }; a.cfg.plan = { w: 0, d: '2026-12-25', t: 1 }; b.cfg.plan = { w: 2, d: '2026-12-26', t: 2 };
  const m = C.merge(a, b);
  eq([m.tests.x.ok, m.cfg.plan.w], [8, 2]); eq(C.clean(JSON.parse(JSON.stringify(m))), m);
  eq(C.clean({ v: 2, tests: { x: { d: '2026-12-25', k: '<b>', ok: 1, n: 2, t: 1 }, y: { d: '2026-12-25', k: 'p1', ok: 9, n: 2, t: 1 } }, cfg: { plan: { w: -1, d: '2026-12-25', t: 1 } } }), C.empty());
});
test('XP: thưởng lớn chỉ lần đầu, không giảm khi trả lời sai, gộp không cộng trùng', () => {
  const s = C.empty();
  for (let i = 0; i < 10; i++) C.answer(s, 'a', i % 2 === 0, at('2026-12-24'), 'x');
  eq(C.xp(s), 70);
  s.rpg.a = { d: '2026-12-24', k: 'p1', ok: 1, t: 1 }; s.rpg.b = { d: '2026-12-24', k: 'p1', ok: 1, t: 2 }; s.rpg.c = { d: '2026-12-24', k: 'p2', ok: 0, t: 3 };
  s.rpg['hunt-x'] = { d: '2026-12-24', k: 'hunt', ok: 3, t: 4 };
  s.rpg['lab-bai01'] = { d: '2026-12-24', k: 'lab', ok: 1, t: 5 };
  eq(C.xp(s), 280); eq(C.xp(C.merge(s, C.clean(JSON.parse(JSON.stringify(s))))), 280);
  eq([0, 99, 100, 300].map(x => C.level(x).lv), [1, 1, 2, 3]);
});
test('bản đồ: đi tới được mọi cổng trùm và mọi con bug', () => {
  require('../js/world.js');
  for (let i = 0; i < 10; i++) for (const p of [World.front(i), ...World.BUGS[i], ...World.NPCS.map(n => ({ x: n.x, y: n.y - 1 }))]) {
    if (World.solid(p.x, p.y) || !(i === 0 && p.x === World.front(0).x && p.y === World.front(0).y) && !World.path(World.front(0), p)) throw new Error('không tới được vùng ' + (i + 1) + ' ô ' + JSON.stringify(p));
  }
  eq(World.near(World.front(3)), { type: 'site', i: 3 }); eq(World.near(World.BUGS[2][1]), { type: 'bug', i: 2, j: 1 });
  eq(World.BIOMES.every((b, i) => World.region(World.SITES[i].x, World.SITES[i].y) === i), true);
});
test('hình pixel: đủ cột và đủ màu', () => {
  require('../js/sprites.js');
  for (const id of ['hero', 'hero-up1', 'hero-side1', 'sage', 'smith', 'libr', 'exam', ...Object.keys(Sprites.ART), ...Object.keys(Sprites.THINGS)]) {
    const rows = Sprites.rowsOf(id), col = Sprites.colors(id);
    eq([id, new Set(rows.map(r => r.length)).size, [...new Set(rows.join(''))].filter(c => c !== '.' && !col[c])], [id, 1, []]);
  }
});
test('nhạc: đủ nốt theo số ô nhịp, hợp âm và nốt đều hợp lệ', () => {
  require('../js/audio.js');
  for (const [k, t] of Object.entries(Sfx.TRACKS)) eq([k, t.notes.length, t.chords.filter(c => !Sfx.CHORDS[c]), t.notes.filter(n => !/^[-.]$/.test(n) && !(Sfx.noteHz(n) > 200 && Sfx.noteHz(n) < 1100))], [k, t.chords.length * 8, [], []]);
});
test('di chuyển: đổi hướng ngay giữa ô, không xuyên vật cản dù máy khựng, lọt được khe một ô', () => {
  const p = World.walk({ x: 8.4, y: 10 }, 0, 1, .2);
  eq([p.x, Math.round(p.y * 10) / 10], [8.4, 10.2]);
  const d = World.walk({ x: 10, y: 10 }, 1, 1, .5);
  eq(Math.abs(Math.hypot(d.x - 10, d.y - 10) - .5) < 1e-6, true); // đi chéo không nhanh hơn
  for (let i = 0; i < 4000; i++) {
    const a = i * 2.4, s = World.SITES[i % 10], q = World.walk({ x: s.x, y: s.y + 2 }, Math.round(Math.cos(a)), Math.round(Math.sin(a)), 1 + i % 9);
    if (!World.free(q.x, q.y)) throw new Error('kẹt trong vật cản ' + JSON.stringify(q));
  }
  const f = World.front(0), g = World.walk({ x: f.x + .45, y: f.y + 1 }, 0, -1, 1.5); // hơi lệch vẫn vào được lối lên cổng
  eq(World.free(g.x, g.y) && g.y < f.y + .5, true);
});
test('bài Unity: mã trên web trùng với mã Unity hiện ra', () => {
  require('../data/lab.js');
  eq([labCode('bai01'), labCode('bai04'), labCode('bai10')], ['1C9ZC4I', '0S51CF1', '146X6QW']); // chép từ kết quả chấm trong Unity
  eq(new Set(LAB.map(l => labCode(l.id))).size, LAB.length);
});

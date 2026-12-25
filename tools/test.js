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

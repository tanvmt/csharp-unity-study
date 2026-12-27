// Kiểm tra dữ liệu câu hỏi: node tools/check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(f => f === 'js/core.js' || f.startsWith('data/'));
for (const f of files) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
const err = [], seen = new Set(), tasks = PLAN.flatMap(w => [w.doing, w.ask]);
for (const f of fs.readdirSync(path.join(root, 'data'))) if (!files.includes('data/' + f)) err.push(`data/${f} chưa được thêm vào index.html`);
for (const x of [...QS, ...tasks, ...HUNT]) { if (!/^[\w-]{1,64}$/.test(x.id) || seen.has(x.id)) err.push(`${x.id}: id trùng hoặc không hợp lệ`); seen.add(x.id); }
for (const q of QS) {
  if (!q.q || !q.e) err.push(`${q.id}: thiếu câu hỏi (q) hoặc giải thích (e)`);
  if (!q.o === !q.a) err.push(`${q.id}: phải có đúng một trong hai: o (gõ đáp án) hoặc a (trắc nghiệm)`);
  if (q.a && (q.a.length !== 4 || new Set(q.a).size !== 4)) err.push(`${q.id}: cần 4 lựa chọn khác nhau`);
}
for (const q of QS) if (q.a) {
  const max = Math.max(...q.a.slice(1).map(x => x.length));
  if (q.a[0].length > max * 1.25 && q.a[0].length - max > 5) err.push(`${q.id}: đáp án đúng dài hơn hẳn các đáp án khác, dễ đoán mò`);
}
if (html !== require('./stamp.js').stamp(html)) err.push('index.html: mã phiên bản đã cũ, hãy chạy node tools/stamp.js');
const { format } = require('./format.js');
for (const x of [...QS, ...HUNT, ...TOPICS.flatMap(t => t.ex || [])]) for (const k of ['c', 'bad', 'good', 'fix']) if (x[k] && format(x[k]) !== x[k]) err.push(`${x.id || x.n}: code dồn nhiều lệnh trên một dòng, hãy chạy node tools/format.js`);
for (const h of HUNT) {
  if (!h.q || !h.fix || !h.e || !TOPICS.some(t => t.id === h.t)) err.push(`${h.id}: bài săn bug thiếu q, fix, e hoặc sai chủ đề`);
  if (!/\/\/!$/m.test(h.c)) err.push(`${h.id}: chưa đánh dấu dòng lỗi bằng //!`);
}
for (const x of [...QS, ...HUNT]) if (x.e && (x.e.split('`').length % 2 === 0 || x.e.split('**').length % 2 === 0 || /\n\s*\n/.test(x.e))) err.push(`${x.id}: giải thích có dấu \` hoặc ** chưa đóng, hoặc có dòng trống`);
for (const t of TOPICS) for (const x of t.ex || []) if (!x.n || !x.good || !x.e) err.push(`${t.id}: ví dụ thiếu n, good hoặc e`);
for (const t of TOPICS) {
  const y = THEORY[t.id];
  if (!y?.s || !(y.th?.length >= 5)) { err.push(`theory.js: chủ đề ${t.id} thiếu phần mở đầu hoặc có dưới 5 ý`); continue; }
  for (const [h, x, c] of y.th) {
    if (!h || !x || h.length > 70) err.push(`theory.js ${t.id}: "${h}" thiếu nội dung hoặc tiêu đề quá dài`);
    if ([h, x].some(z => z.split('`').length % 2 === 0 || z.split('**').length % 2 === 0)) err.push(`theory.js ${t.id}: "${h}" có dấu \` hoặc ** chưa đóng`);
    if (c && c.split('\n').some(l => l.length > 90)) err.push(`theory.js ${t.id}: "${h}" có dòng code quá dài`);
  }
}
for (const { doing: d } of PLAN) {
  if (!d.g || !d.c || !d.how?.length || !d.hints?.length) { err.push(`${d.id}: bài tự làm thiếu g, how, hints hoặc c`); continue; }
  if ([d.g, d.c, ...d.how, ...d.hints].some(z => z.split('`').length % 2 === 0 || z.split('**').length % 2 === 0)) err.push(`${d.id}: có dấu \` hoặc ** chưa đóng`);
}
for (const w of PLAN) for (const t of w.topics) if (!TOPICS.some(x => x.id === t)) err.push(`plan.js: không có chủ đề ${t}`);
for (const t of TOPICS) if (!PLAN.some(w => w.topics.includes(t.id))) err.push(`plan.js: chủ đề ${t.id} chưa nằm trong tuần nào`);
const lab = require('./lab.js'), at = f => path.join(root, 'unity', f);
for (const l of LAB) {
  if (!l.name || !l.see.length || !l.hints.length || !l.why.length || !PLAN[l.w - 1]) err.push(`${l.id}: bài Unity thiếu nội dung hoặc sai tuần`);
  for (const d of ['De/Bai/', 'DapAn/']) if (!fs.existsSync(at(d + l.file + '.cs'))) err.push(`${l.id}: thiếu unity/${d}${l.file}.cs`);
}
if (fs.readFileSync(lab.out, 'utf8').replace(/\r/g, '') !== lab.make()) err.push('unity/De/bai.json đã cũ, hãy chạy node tools/lab.js');
console.log(err.length ? err.join('\n') : `OK: ${TOPICS.length} chủ đề, ${QS.length} câu, ${tasks.length} mốc lộ trình, ${HUNT.length} bài săn bug, ${LAB.length} bài Unity`);
process.exitCode = err.length ? 1 : 0;

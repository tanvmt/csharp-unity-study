{
const KEY = 'csu-study-v2', OLD_KEY = 'on-tap-csharp-unity', DEV_KEY = 'csu-study-device';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const KW = 'var|new|class|struct|public|void|int|float|string|object|for|foreach|in|if|ref|null|event|async|await|interface|enum|static|readonly|private|return|virtual|override|yield|bool|while|try|finally|where|as|out';
const paint = s => s.split(new RegExp(`(//.*|"[^"\\n]*"|\\b(?:${KW})\\b)`)).map((x, i) => i % 2 ? `<span class="${x[0] === '/' ? 'c' : x[0] === '"' ? 's' : 'k'}">${esc(x)}</span>` : esc(x)).join('');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => Core.iso(new Date());
const showDay = d => d.split('-').reverse().join('/');
const topicOf = id => TOPICS.find(t => t.id === id);

// ---- Lưu trữ ----
let S = Core.empty(), device = 'may', storageOk = true;
const load = () => { const raw = localStorage.getItem(KEY); return raw ? Core.clean(JSON.parse(raw)) : null; };
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch { storageOk = false; } };
try {
  device = localStorage.getItem(DEV_KEY) || 'd' + Math.random().toString(36).slice(2, 10);
  localStorage.setItem(DEV_KEY, device);
  let cur = null;
  try { cur = load(); } catch { localStorage.setItem(KEY + '-hong', localStorage.getItem(KEY)); }
  if (!cur) { let old = {}; try { old = JSON.parse(localStorage.getItem(OLD_KEY)) || {}; } catch {} cur = Core.migrate(old, QS, today()); }
  S = cur; write();
} catch { storageOk = false; }

// Tab khác có thể vừa lưu, nên gộp trước khi ghi.
const pull = () => { try { const o = load(); if (o) S = Core.merge(S, o); } catch {} };
const save = () => { pull(); write(); syncSoon(); status(); };

// ---- Đồng bộ ----
let timer = 0, busy = false, again = false, syncErr = '';
const syncSoon = () => { if (Sync.on) { clearTimeout(timer); timer = setTimeout(syncNow, 8000); } };
async function syncNow() {
  clearTimeout(timer);
  if (!Sync.on) return;
  if (busy) { again = true; return; }
  busy = true; status();
  try {
    await Sync.run(() => { pull(); return S; }, s => { S = s; write(); });
    syncErr = '';
  } catch (e) { syncErr = e.message; }
  busy = false; status();
  // Đang làm bài hoặc đang gõ thì không vẽ lại, tránh mất thứ đang gõ.
  if (!['lam-bai', 'so-tay', 'dong-bo'].includes(route())) render();
  if (again) { again = false; syncSoon(); }
}
function status() {
  $('sync-state').textContent = !storageOk ? 'Trình duyệt không cho lưu, tiến độ sẽ mất khi đóng trang'
    : !Sync.on ? 'Chỉ lưu trên máy này'
    : busy ? 'Đang đồng bộ...'
    : syncErr ? 'Chưa đồng bộ được: ' + syncErr
    : Sync.last ? 'Đã đồng bộ lúc ' + new Date(Sync.last).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
}

// ---- Điều hướng ----
const MENU = [['hom-nay', 'Hôm nay'], ['chu-de', 'Chủ đề'], ['lo-trinh', 'Lộ trình'], ['so-tay', 'Sổ tay'], ['dong-bo', 'Đồng bộ']];
const route = () => location.hash.slice(1) || 'hom-nay';
const VIEWS = { 'hom-nay': viewToday, 'chu-de': viewTopics, 'lo-trinh': viewPlan, 'so-tay': viewNotes, 'dong-bo': viewSync, 'lam-bai': viewQuiz };
function render() {
  const r = route(), t = r.startsWith('chu-de-') && topicOf(r.slice(7));
  const here = r === 'lam-bai' ? run.from : t ? 'chu-de' : r;
  $('menu').innerHTML = MENU.map(([id, n]) => `<a href="#${id}" ${here === id ? 'aria-current="page"' : ''}>${n}</a>`).join('');
  t ? viewTopic(t) : (VIEWS[r] || viewToday)();
}
const go = r => { if (route() === r) render(); else location.hash = r; };

// ---- Các trang ----
const count = qs => ({ n: qs.length, seen: qs.filter(q => S.q[q.id]).length, solid: qs.filter(q => S.q[q.id]?.b >= Core.SOLID).length });
const bar = c => `<span class="bar"><i style="width:${c.solid / c.n * 100}%"></i><em style="width:${(c.seen - c.solid) / c.n * 100}%"></em></span>`;
const wrongs = () => QS.filter(q => S.q[q.id] && !S.q[q.id].ok);

function viewToday() {
  const day = today(), c = count(QS), due = Core.due(S, QS, day), list = Core.session(S, QS, day);
  const old = Math.min(due.length, 20), fresh = list.length - old, wk = PLAN.findIndex(nextStep);
  $('view').innerHTML = `<h2>${list.length ? `Hôm nay có ${old} câu cần ôn và ${fresh} câu mới` : 'Hôm nay bạn đã ôn xong'}</h2>
  <div class="row">${list.length ? '<button class="main" data-run="today">Bắt đầu học</button>' : ''}
  ${wrongs().length ? `<button data-run="wrong">Ôn lại ${wrongs().length} câu sai</button>` : ''}
  <button data-run="mix">20 câu ngẫu nhiên</button></div>
  <div class="figs"><div><b>${Core.streak(S, day)}</b><span>ngày học liên tiếp</span></div>
  <div><b>${Core.total(S.days[day])}</b><span>lượt trả lời hôm nay</span></div>
  <div><b>${c.seen}/${c.n}</b><span>câu đã học</span></div>
  <div><b>${c.solid}</b><span>câu nhớ chắc</span></div></div>
  <h3>Bạn đang ở đâu</h3><p>${wk < 0 ? 'Bạn đã đi hết lộ trình. Giữ thói quen ôn các câu tới hạn.' : `Tuần ${wk + 1}, ${esc(PLAN[wk].n)}. Tiếp theo: ${nextStep(PLAN[wk])}.`} <a href="#lo-trinh">Xem lộ trình</a></p>
  <h3>Lịch ôn hoạt động thế nào</h3>
  <p>Trả lời đúng thì câu đó quay lại sau 1, 3, 7, 14 rồi 30 ngày. Trả lời sai thì phải ôn lại ngay. Đúng ba lần theo lịch được tính là nhớ chắc.</p>`;
}

function viewTopics() {
  $('view').innerHTML = `<h2>Chủ đề</h2><label for="find">Tìm trong câu hỏi, code và giải thích</label>
  <div class="ask"><input id="find" type="search" placeholder="Ví dụ: Dictionary" autocomplete="off"></div><div id="found"></div>`;
  found('');
}
function found(text) {
  const k = text.trim().toLowerCase();
  if (!k) { $('found').innerHTML = `<div class="grid">${TOPICS.map(t => { const c = count(t.qs); return `<button class="card" data-topic="${t.id}">${esc(t.n)}<small>đã học ${c.seen}/${c.n}, nhớ chắc ${c.solid}</small>${bar(c)}</button>`; }).join('')}</div>`; return; }
  const hit = QS.filter(q => [q.q, q.c, q.e, ...(q.a || [])].join(' ').toLowerCase().includes(k));
  $('found').innerHTML = hit.length ? `<p class="meta">${hit.length} câu</p><div class="grid">${hit.map(q => `<button class="card" data-one="${q.id}">${esc(q.q)}<small>${esc(topicOf(q.t).n)}</small></button>`).join('')}</div>` : '<p>Không tìm thấy câu nào.</p>';
}
function viewTopic(t) {
  const c = count(t.qs);
  $('view').innerHTML = `<p class="meta"><a href="#chu-de">Chủ đề</a>, đã học ${c.seen}/${c.n}, nhớ chắc ${c.solid}</p><h2>${esc(t.n)}</h2>
  <div class="row"><button class="main" data-run="topic" data-id="${t.id}">Làm ${c.n} câu</button></div>
  <div class="theory"><ul>${t.th.map(x => `<li>${rich(x)}</li>`).join('')}</ul></div>
  ${(t.ex || []).map(x => `<h3>${esc(x.n)}</h3>${x.bad ? `<p class="meta">Dễ sai</p><pre tabindex="0">${paint(x.bad)}</pre>` : ''}<p class="meta">Nên viết</p><pre tabindex="0">${paint(x.good)}</pre><p>${rich(x.e)}</p>`).join('')}`;
}

const ticked = id => !!S.tasks[id]?.on;
const weekQs = w => QS.filter(q => w.topics.includes(q.t));
// Bước tiếp theo của một tuần, null nếu tuần đã xong.
function nextStep(w) {
  const c = count(weekQs(w));
  if (c.seen < c.n) return `đọc lý thuyết và làm câu hỏi, còn ${c.n - c.seen} câu mới`;
  if (!ticked(w.doing.id)) return 'làm bài thực hành';
  if (!ticked(w.ask.id)) return 'tự giải thích lại';
  return null;
}
const weekState = w => nextStep(w) ? (count(weekQs(w)).seen || ticked(w.doing.id) ? 'Đang học, tiếp theo: ' : 'Tiếp theo: ') + nextStep(w) : 'Đã xong';
function viewPlan() {
  const now = PLAN.findIndex(nextStep);
  const box = (id, text) => `<label class="task"><input type="checkbox" id="task-${id}" data-task="${id}" ${ticked(id) ? 'checked' : ''}><span>${text}</span></label>`;
  $('view').innerHTML = `<h2>Lộ trình ${PLAN.length} tuần</h2>
  <p>Mỗi tuần khoảng 30 phút mỗi ngày. "Tuần" chỉ là gợi ý: xong đủ 4 bước thì đi tiếp, chưa xong thì học thêm vài ngày.</p>
  <details class="how"><summary>Cách học một tuần</summary><ul class="rhythm">
  <li><b>Ngày 1 tới 3</b>Mở trang Hôm nay, ôn câu tới hạn trước, đọc lý thuyết rồi làm câu mới.</li>
  <li><b>Ngày 4 và 5</b>Làm bài thực hành trong một project Unity trống. Bài nhỏ, không cần đẹp.</li>
  <li><b>Ngày 6</b>Đóng hết tài liệu, tự trả lời các câu ở bước 4 bằng lời của mình.</li>
  <li><b>Ngày 7</b>Nghỉ, chỉ ôn câu tới hạn.</li></ul>
  <p>Học xong một tuần, bạn sẽ tự nhận ra chủ đề đó khi đọc code hằng ngày hoặc khi làm game riêng. Không cần đặt thành bài tập riêng.</p></details>`
  + PLAN.map((w, i) => {
    const c = count(weekQs(w));
    return `<details class="week" ${i === now ? 'open' : ''}><summary><b>Tuần ${i + 1}: ${esc(w.n)}</b><small id="wk-${i}">${weekState(w)}</small></summary>
    <p><strong>Mục tiêu:</strong> ${esc(w.goal)}</p>
    <ol class="steps"><li><h3>Đọc lý thuyết</h3><p>${w.topics.map(id => `<a href="#chu-de-${id}">${esc(topicOf(id).n)}</a>`).join(', ')}. Với mỗi ví dụ "Dễ sai", tự tìm lỗi trước khi xem "Nên viết".</p></li>
    <li><h3>Làm câu hỏi</h3><p>Đã học ${c.seen}/${c.n} câu, nhớ chắc ${c.solid}.</p><div class="row"><button data-run="week" data-i="${i}">${c.seen < c.n ? `Làm ${Math.min(10, c.n - c.seen)} câu mới` : 'Làm lại các câu của tuần'}</button></div></li>
    <li><h3>Thực hành: ${esc(w.doing.x)}</h3><ul>${w.doing.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${box(w.doing.id, 'Tôi đã làm xong<small>Xong khi: ' + esc(w.doing.c) + '</small>')}</li>
    <li><h3>Tự giải thích, không nhìn tài liệu</h3><ul>${w.ask.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${box(w.ask.id, 'Tôi giải thích được cả ' + w.ask.list.length + ' câu<small>Câu nào ấp úng thì đọc lại lý thuyết, mai thử lại.</small>')}</li></ol></details>`;
  }).join('');
}

function viewNotes() {
  const log = Object.entries(S.log).filter(([, e]) => e.x).sort((a, b) => a[0] < b[0] ? 1 : -1);
  const notes = QS.filter(q => S.notes[q.id]?.x);
  let draft = ''; try { draft = sessionStorage.getItem('draft') || ''; } catch {}
  $('view').innerHTML = `<h2>Sổ tay</h2><label for="entry">Hôm nay bạn hiểu thêm điều gì, hoặc gặp bug gì và nguyên nhân là gì?</label>
  <textarea id="entry">${esc(draft)}</textarea><div class="row" style="margin-top:10px"><button class="main" id="add">Lưu vào sổ</button></div>
  <p class="warn">Đừng ghi code hay thông tin nội bộ của công ty. Khi bật đồng bộ, sổ tay được lưu lên GitHub Gist.</p>
  <h3>Nhật ký</h3>${log.map(([id, e]) => `<div class="entry"><p class="meta">${showDay(e.d)}</p><p>${esc(e.x)}</p><button data-del="${id}">Xoá</button></div>`).join('') || '<p>Chưa có ghi chép nào.</p>'}
  <h3>Ghi chú theo câu hỏi</h3>${notes.map(q => `<div class="entry"><p class="meta">${esc(q.q)}</p><p>${esc(S.notes[q.id].x)}</p><button data-one="${q.id}">Mở câu này</button></div>`).join('') || '<p>Sau khi trả lời một câu, bạn có thể ghi chú ngay bên dưới.</p>'}`;
}

function viewSync() {
  $('view').innerHTML = `<h2>Đồng bộ giữa nhiều máy</h2>` + (Sync.on
    ? `<p>Máy này đã kết nối. Tiến độ tự đồng bộ khi mở trang và sau khi trả lời.</p><div class="row"><button class="main" id="now">Đồng bộ ngay</button><button id="off">Ngắt kết nối máy này</button></div>`
    : `<ol class="theory"><li>Mở <a href="https://github.com/settings/tokens/new?scopes=gist&description=On%20tap%20CSharp%20Unity" target="_blank" rel="noopener">trang tạo token của GitHub</a>, chỉ chọn quyền <code>gist</code>, đặt ngày hết hạn.</li><li>Dán token vào đây. Làm lại ở mỗi máy với cùng tài khoản GitHub.</li></ol>
      <label for="token">Token GitHub</label><div class="ask"><input id="token" type="password" autocomplete="off" spellcheck="false"><button class="main" id="connect">Kết nối</button></div>
      <p class="warn">Token được lưu trong trình duyệt này, ai dùng chung trình duyệt đều có thể lấy được. Chỉ kết nối trên máy của bạn, và không đưa token vào repo. Tiến độ nằm trong một Gist ẩn: không ai tìm thấy, nhưng ai có link thì đọc được.</p>`)
    + `<p id="msg" role="status"></p><h3>Không dùng GitHub: chuyển bằng file</h3><p>Nhập file sẽ gộp với tiến độ hiện có, không ghi đè.</p>
      <div class="row"><button id="export">Xuất file tiến độ</button><button id="import">Nhập file tiến độ</button><input id="file" type="file" accept=".json,application/json" hidden></div>`;
}

// ---- Làm bài ----
let run = { list: [], pos: 0, from: 'hom-nay', done: {} }, answered = false;
function startRun(list, from) { run = { list, pos: 0, from, done: {} }; go('lam-bai'); }
function viewQuiz() {
  answered = false;
  const { list, pos } = run;
  if (!list.length) return viewToday();
  if (pos >= list.length) {
    const ids = Object.keys(run.done), ok = ids.filter(i => run.done[i]).length;
    $('view').innerHTML = `<h2>Xong: đúng ${ok}/${ids.length} câu đã trả lời</h2><p>${ok < ids.length ? 'Các câu sai đã được đưa vào danh sách cần ôn.' : 'Các câu này sẽ quay lại theo lịch ôn.'}</p>
    <div class="row"><a href="#${run.from}">Quay lại</a></div>${wrongs().length ? '<div class="row"><button class="main" data-run="wrong">Ôn lại câu sai</button></div>' : ''}`;
    return;
  }
  const q = list[pos], p = S.q[q.id];
  $('view').innerHTML = `<p class="meta">${esc(topicOf(q.t).n)}, câu ${pos + 1}/${list.length}${p ? (p.ok ? ', lần trước đúng' : ', lần trước sai') : ', câu mới'}</p><h2>${esc(q.q)}</h2>`
    + (q.c ? `<pre tabindex="0">${paint(q.c)}</pre>` : '')
    + (q.a ? `<div class="opts">${shuffle(q.a.map((x, i) => [x, i])).map(([x, i]) => `<button data-a="${i}">${esc(x)}</button>`).join('')}</div>`
           : `<div class="ask"><input id="ans" aria-label="Câu trả lời" placeholder="Gõ câu trả lời" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="main" id="check">Kiểm tra</button></div><p id="hint" role="alert"></p>`)
    + `<div id="res" aria-live="polite"></div><div class="row"><button id="prev" ${pos ? '' : 'disabled'}>Câu trước</button><button id="idk">Không biết, xem đáp án</button><button id="next">Bỏ qua</button></div><div id="note-box"></div>`;
  if (q.o) $('ans').focus({ preventScroll: true });
}
function grade(ok, chosen) {
  if (answered) return;
  answered = true;
  const q = run.list[run.pos];
  Core.answer(S, q.id, ok, new Date(), device);
  run.done[q.id] = ok;
  save();
  document.querySelectorAll('.opts button').forEach(b => {
    b.disabled = true;
    if (b.dataset.a === '0') b.classList.add('good'); else if (b.dataset.a === chosen) b.classList.add('wrong');
  });
  if (q.o) { $('ans').readOnly = true; $('check').disabled = true; $('hint').textContent = ''; }
  const p = S.q[q.id];
  $('res').innerHTML = `<div class="res"><strong class="${ok ? 'y' : 'n'}">${ok ? 'Đúng' : 'Chưa đúng'}</strong>${q.o ? `, đáp án là <code>${esc(q.o)}</code>` : ''}<p>${rich(q.e)}</p><p class="meta">${ok ? 'Ôn lại vào ' + showDay(p.d) : 'Đã đưa vào danh sách cần ôn'}</p></div>`;
  $('note-box').innerHTML = `<label for="note">Ghi chú của bạn cho câu này (tự lưu)</label><textarea id="note" data-note="${q.id}">${esc(S.notes[q.id]?.x || '')}</textarea>`;
  $('idk').hidden = true;
  $('next').textContent = run.pos + 1 < run.list.length ? 'Câu tiếp' : 'Xem kết quả';
  $('next').className = 'main';
  $('next').focus({ preventScroll: true });
  $('res').scrollIntoView({ block: 'nearest' });
}
function check() {
  const q = run.list[run.pos], v = $('ans').value;
  if (v.trim()) return grade(Core.norm(v, q.strict) === Core.norm(q.o, q.strict));
  $('hint').textContent = 'Bạn chưa gõ câu trả lời. Gõ vào ô trên, hoặc bấm "Không biết, xem đáp án".';
  $('ans').focus();
}

// ---- Sự kiện ----
const RUNS = {
  today: () => startRun(Core.session(S, QS, today()), 'hom-nay'),
  wrong: () => startRun(wrongs(), 'hom-nay'),
  mix: () => startRun(shuffle(QS).slice(0, 20), 'hom-nay'),
  week: b => {
    const qs = weekQs(PLAN[b.dataset.i]), fresh = qs.filter(q => !S.q[q.id]);
    startRun(fresh.length ? fresh.slice(0, 10) : shuffle(qs), 'lo-trinh');
  },
  topic: b => startRun([...topicOf(b.dataset.id).qs], 'chu-de')
};
const CLICKS = {
  check, idk: () => grade(false),
  next: () => { run.pos++; viewQuiz(); }, prev: () => { run.pos--; viewQuiz(); },
  add: () => {
    const x = $('entry').value.trim();
    if (!x) return $('entry').focus();
    S.log[Date.now() + '-' + device] = { d: today(), x, t: Date.now() };
    try { sessionStorage.removeItem('draft'); } catch {}
    save(); viewNotes();
  },
  now: async () => { await syncNow(); if ($('msg')) $('msg').textContent = syncErr || 'Đã đồng bộ xong.'; },
  off: () => { clearTimeout(timer); Sync.disconnect(); syncErr = ''; status(); viewSync(); $('msg').textContent = 'Đã ngắt. Tiến độ vẫn còn trên máy này và trên Gist.'; },
  connect: async () => {
    const token = $('token').value.trim();
    if (!token) return $('token').focus();
    $('msg').textContent = 'Đang kết nối...';
    try { Sync.connect(token); } catch { $('msg').textContent = 'Trình duyệt không cho lưu token.'; return; }
    await syncNow();
    const err = syncErr;
    if (err) { Sync.disconnect(); syncErr = ''; status(); }
    if (route() !== 'dong-bo') return;
    if (!err) viewSync();
    $('msg').textContent = err || 'Đã kết nối và đồng bộ xong.';
  },
  export: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `tien-do-csharp-unity-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  },
  import: () => $('file').click()
};
$('view').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.a) grade(d.a === '0', d.a);
  else if (d.run) RUNS[d.run](b);
  else if (d.topic) go('chu-de-' + d.topic);
  else if (d.one) startRun(QS.filter(q => q.id === d.one), route());
  else if (d.del) {
    if (!d.sure) { d.sure = 1; b.textContent = 'Bấm lần nữa để xoá'; return; }
    S.log[d.del] = { ...S.log[d.del], x: '', t: Date.now() }; save(); viewNotes(); // giữ mốc xoá để máy khác cũng xoá theo
  }
  else CLICKS[b.id]?.();
});
$('view').addEventListener('input', e => {
  const x = e.target;
  if (x.dataset.note) { S.notes[x.dataset.note] = { x: x.value, t: Date.now() }; save(); }
  else if (x.id === 'find') found(x.value);
  else if (x.id === 'entry') { try { sessionStorage.setItem('draft', x.value); } catch {} }
});
$('view').addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.task) { S.tasks[x.dataset.task] = { on: x.checked ? 1 : 0, t: Date.now() }; save(); PLAN.forEach((w, i) => { $('wk-' + i).textContent = weekState(w); }); }
  else if (x.id === 'file' && x.files[0]) {
    let msg = 'Đã nhập và gộp xong.';
    try { S = Core.merge(S, Core.clean(JSON.parse(await x.files[0].text()))); save(); }
    catch { msg = 'File này không đọc được. Tiến độ hiện tại không thay đổi.'; }
    x.value = '';
    if ($('msg')) $('msg').textContent = msg;
  }
});
document.addEventListener('keydown', e => {
  if (route() !== 'lam-bai' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); if (!e.repeat) check(); }
  else if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) document.querySelectorAll('.opts button')[e.key - 1]?.click();
});
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (Sync.on && (document.hidden ? timer : Date.now() - (Sync.last || 0) > 60000)) syncNow(); });
addEventListener('online', () => { if (Sync.on) syncNow(); });

if (route() === 'lam-bai') history.replaceState(null, '', '#hom-nay');
status(); render(); syncNow();
}

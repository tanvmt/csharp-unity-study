{
const KEY = 'csu-study-v2', OLD_KEY = 'on-tap-csharp-unity', DEV_KEY = 'csu-study-device';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const tell = s => s.split('\n').map(x => `<p>${rich(x)}</p>`).join(''); // mỗi dòng của lời giải thích là một đoạn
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
  if (!['lam-bai', 'so-tay', 'dong-bo', 'kiem-tra', 'phieu-luu', 'nhan-vat'].includes(route())) render();
  if (again) { again = false; syncSoon(); }
}
function status() {
  $('hud').innerHTML = rpg.hud(); rpg.refresh();
  $('sync-state').textContent = !storageOk ? 'Trình duyệt không cho lưu, tiến độ sẽ mất khi đóng trang'
    : !Sync.on ? 'Chỉ lưu trên máy này'
    : busy ? 'Đang đồng bộ...'
    : syncErr ? 'Chưa đồng bộ được: ' + syncErr
    : Sync.last ? 'Đã đồng bộ lúc ' + new Date(Sync.last).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
}

// ---- Điều hướng ----
const MENU = [['nhan-vat', 'Hồ sơ', 'hero'], ['hom-nay', 'Hôm nay', 'i-sun'], ['lich', 'Lịch', 'i-cal'], ['chu-de', 'Chủ đề', 'i-book'], ['lo-trinh', 'Lộ trình', 'i-map'], ['thuc-hanh', 'Unity', 'i-lab'], ['kiem-tra', 'Kiểm tra', 'i-sword'], ['so-tay', 'Sổ tay', 'i-note'], ['dong-bo', 'Đồng bộ', 'i-disk']];
// Cảnh đang hiện: title, world (bản đồ), battle, panel (cửa sổ đè lên bản đồ).
const scene = () => document.body.dataset.scene;
function setScene(s, title = '') {
  const old = scene();
  if ((s === 'battle' || old === 'battle' || old === 'title') && s !== old) { const i = $('iris'); i.classList.remove('go'); i.offsetWidth; i.classList.add('go'); }
  document.body.dataset.scene = s; $('wintitle').textContent = title;
  if (s === 'world') rpg.refresh(); else rpg.keyup();
}
const closePanel = () => { if (route() === 'phieu-luu') rpg.toMap(); else location.hash = 'phieu-luu'; $('world').focus({ preventScroll: true }); };
const route = () => location.hash.slice(1) || 'phieu-luu';
const VIEWS = { 'hom-nay': viewToday, 'chu-de': viewTopics, 'lo-trinh': viewPlan, 'so-tay': viewNotes, 'dong-bo': viewSync, 'lam-bai': viewQuiz, 'lich': viewCalendar, 'kiem-tra': viewExam, 'thuc-hanh': viewLab, 'phieu-luu': () => rpg.view(), 'nhan-vat': () => rpg.viewHero() };
function render() {
  const r = route(), t = r.startsWith('chu-de-') && topicOf(r.slice(7));
  const here = r === 'lam-bai' ? run.from : t ? 'chu-de' : r;
  $('menu').innerHTML = MENU.map(([id, n, icon], i) => `<a href="#${id}" ${here === id ? 'aria-current="page"' : ''}><kbd>${i + 1}</kbd>${Sprites.draw(icon, '')}${n}</a>`).join('');
  if (r !== 'phieu-luu') setScene('panel', r === 'lam-bai' ? 'Học' : t ? t.n : MENU.find(m => m[0] === r)?.[1] || 'Hôm nay');
  t ? viewTopic(t) : (VIEWS[r] || viewToday)();
}
const go = r => { if (route() === r) render(); else location.hash = r; };

// ---- Các trang ----
const count = qs => ({ n: qs.length, seen: qs.filter(q => S.q[q.id]).length, solid: qs.filter(q => S.q[q.id]?.b >= Core.SOLID).length });
const bar = c => `<span class="bar"><i style="width:${c.solid / c.n * 100}%"></i><em style="width:${(c.seen - c.solid) / c.n * 100}%"></em></span>`;
const wrongs = () => QS.filter(q => S.q[q.id] && !S.q[q.id].ok);

function viewToday() {
  const day = today(), c = count(QS), due = Core.due(S, QS, day), list = todayList(), p = planOf(day);
  const old = Math.min(due.length, 20), fresh = list.length - old, wk = PLAN.findIndex(nextStep);
  const now = p && p.i < LEARN ? weekSplit(p.w)[p.i] : [], late = p ? list.slice(old).filter(q => !now.includes(q)).length : 0;
  $('view').innerHTML = `<h2>${list.length ? `Hôm nay có ${old} câu cần ôn và ${fresh} câu mới` : 'Hôm nay bạn đã ôn xong'}</h2>
  <div class="row">${list.length ? '<button class="main" data-run="today">Bắt đầu học</button>' : ''}
  ${wrongs().length ? `<button data-run="wrong">Ôn lại ${wrongs().length} câu sai</button>` : ''}
  <button data-run="mix">20 câu ngẫu nhiên</button></div>
  ${p ? `<h3>Theo lịch: tuần ${p.w + 1}, ngày ${p.i + 1}</h3>${late ? `<p>Trong ${fresh} câu mới có ${late} câu của những ngày trước bạn chưa học.</p>` : ''}${dayWork(p.w, p.i)}` : wk < 0 ? '' : '<p>Muốn biết mỗi ngày học gì, hãy <a href="#lich">đặt lịch cho lộ trình</a>.</p>'}
  <div class="figs"><div><b>${Core.streak(S, day)}</b><span>ngày học liên tiếp</span></div>
  <div><b>${Core.total(S.days[day])}</b><span>lượt trả lời hôm nay</span></div>
  <div><b>${c.seen}/${c.n}</b><span>câu đã học</span></div>
  <div><b>${c.solid}</b><span>câu nhớ chắc</span></div></div>
  <h3>Bạn đang ở đâu</h3><p>${(l => `Nhân vật cấp ${l.lv}, ${rpg.title(l.lv)}, còn ${l.need - l.into} XP tới cấp sau. <a href="#phieu-luu">Ra thế giới</a></p><p>`)(rpg.level())}${wk < 0 ? 'Bạn đã đi hết lộ trình. Giữ thói quen ôn các câu tới hạn.' : `Tuần ${wk + 1}, ${esc(PLAN[wk].n)}. Tiếp theo: ${nextStep(PLAN[wk])}.`} <a href="#lo-trinh">Xem lộ trình</a>, <a href="#lich">xem lịch</a></p>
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
  <p class="idea">${rich(THEORY[t.id].s)}</p>
  <ol class="points">${THEORY[t.id].th.map(([h, x, c]) => `<li><h3>${rich(h)}</h3><p>${rich(x)}</p>${c ? `<pre tabindex="0">${paint(c)}</pre>` : ''}</li>`).join('')}</ol>
  <h2>Ví dụ sửa code</h2>${(t.ex || []).map(x => `<h3>${esc(x.n)}</h3>${x.bad ? `<p class="meta">Dễ sai</p><pre tabindex="0">${paint(x.bad)}</pre>` : ''}<p class="meta">Nên viết</p><pre tabindex="0">${paint(x.good)}</pre><p>${rich(x.e)}</p>`).join('')}`;
}

const labDone = l => S.rpg['lab-' + l.id]?.ok;
const labOf = w => LAB.filter(l => PLAN[l.w - 1] === w);
const ticked = id => !!S.tasks[id]?.on;
const weekQs = w => QS.filter(q => w.topics.includes(q.t));
// Bước tiếp theo của một tuần, null nếu tuần đã xong.
function nextStep(w) {
  const c = count(weekQs(w));
  if (c.seen < c.n) return `đọc lý thuyết và làm câu hỏi, còn ${c.n - c.seen} câu mới`;
  if (!ticked(w.doing.id) && !labOf(w).some(labDone)) return 'làm bài thực hành';
  if (!ticked(w.ask.id)) return 'tự giải thích lại';
  if (!passed(w)) return 'hạ trùm hoặc đạt bài kiểm tra tuần';
  return null;
}
const weekState = w => nextStep(w) ? (count(weekQs(w)).seen || ticked(w.doing.id) ? 'Đang học, tiếp theo: ' : 'Tiếp theo: ') + nextStep(w) : 'Đã xong';
const box = (id, text) => `<label class="task"><input type="checkbox" id="task-${id}" data-task="${id}" ${ticked(id) ? 'checked' : ''}><span>${text}</span></label>`;
// Đề bài tự làm, dùng chung cho trang Lộ trình và Lịch.
const doingWork = d => `<p>${rich(d.g)}</p><ol>${d.how.map(x => `<li>${rich(x)}</li>`).join('')}</ol>
  ${d.hints.map((h, i) => `<details class="how"><summary>Gợi ý ${i + 1}</summary><p>${rich(h)}</p></details>`).join('')}
  ${box(d.id, 'Tôi đã làm xong<small>Xong khi: ' + rich(d.c) + '</small>')}`;
function viewPlan() {
  const now = PLAN.findIndex(nextStep);
  $('view').innerHTML = `<h2>Lộ trình ${PLAN.length} tuần</h2>
  <p>Mỗi tuần khoảng 30 phút mỗi ngày. "Tuần" chỉ là gợi ý: xong đủ 5 bước thì đi tiếp, chưa xong thì học thêm vài ngày.</p>
  <details class="how"><summary>Cách học một tuần</summary><ul class="rhythm">
  <li><b>Ngày 1 tới 3</b>Mở trang Hôm nay, ôn câu tới hạn trước, đọc lý thuyết rồi làm câu mới.</li>
  <li><b>Ngày 4 và 5</b>Làm bài Unity của tuần (có chấm tự động), hoặc tự làm bài gợi ý trong một project trống.</li>
  <li><b>Ngày 6</b>Đóng hết tài liệu, tự trả lời các câu ở bước 4 bằng lời của mình, rồi đấu trùm hoặc làm bài kiểm tra tuần.</li>
  <li><b>Ngày 7</b>Nghỉ, chỉ ôn câu tới hạn.</li></ul>
  <p>Học xong một tuần, bạn sẽ tự nhận ra chủ đề đó khi đọc code hằng ngày hoặc khi làm game riêng. Không cần đặt thành bài tập riêng.</p></details>`
  + PLAN.map((w, i) => {
    const c = count(weekQs(w));
    return `<details class="week" ${i === now ? 'open' : ''}><summary><b>Tuần ${i + 1}: ${esc(w.n)}</b><small id="wk-${i}">${weekState(w)}</small></summary>
    <p><strong>Mục tiêu:</strong> ${esc(w.goal)}</p>
    <h3>Chia theo ngày</h3>${weekDays(i)}
    <ol class="steps"><li><h3>Đọc lý thuyết</h3><p>${w.topics.map(id => `<a href="#chu-de-${id}">${esc(topicOf(id).n)}</a>`).join(', ')}. Với mỗi ví dụ "Dễ sai", tự tìm lỗi trước khi xem "Nên viết".</p></li>
    <li><h3>Làm câu hỏi</h3><p>Đã học ${c.seen}/${c.n} câu, nhớ chắc ${c.solid}.</p><div class="row"><button data-run="week" data-i="${i}">${c.seen < c.n ? `Làm ${Math.min(10, c.n - c.seen)} câu mới` : 'Làm lại các câu của tuần'}</button></div></li>
    <li><h3>Thực hành</h3>${labOf(w).map(l => `<p>${labDone(l) ? 'Đã xong bài' : 'Bài'} sửa lỗi trong Unity 6, có chấm tự động: <a href="#thuc-hanh">${esc(l.name)}</a></p>`).join('')}<p>${labOf(w).length ? 'Hoặc tự làm từ đầu: ' : ''}<strong>${esc(w.doing.x)}</strong></p>${doingWork(w.doing)}</li>
    <li><h3>Tự giải thích, không nhìn tài liệu</h3><ul>${w.ask.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${box(w.ask.id, 'Tôi giải thích được cả ' + w.ask.list.length + ' câu<small>Câu nào ấp úng thì đọc lại lý thuyết, mai thử lại.</small>')}</li>
    <li><h3>Thử thách cuối tuần</h3><p>${passed(w) ? 'Đã vượt qua.' : 'Chọn một: hạ trùm của vùng, hoặc đạt 80% bài kiểm tra tính giờ.'}</p><div class="row"><button data-boss="${weekKey(w)}">Đấu trùm</button><button data-exam="${weekKey(w)}">Làm bài kiểm tra tuần ${i + 1}</button></div></li></ol></details>`;
  }).join('');
}

// ---- Thực hành trong Unity ----
const REPO = 'https://github.com/tanvmt/csharp-unity-study';
function viewLab() {
  const n = LAB.filter(labDone).length, next = LAB.find(l => !labDone(l));
  $('view').innerHTML = `<h2>Thực hành trong Unity 6</h2>
  <p>10 bài, mỗi bài là một đoạn code game đang có bug. Bạn sửa trong Unity, Unity tự chấm. Đã xong ${n}/${LAB.length} bài.</p>
  <details class="how" ${n ? '' : 'open'}><summary>Làm ở đâu, chấm thế nào</summary><ol>
  <li><a href="${REPO}/archive/refs/heads/main.zip">Tải project về</a> rồi giải nén. Nếu bạn dùng git thì clone <a href="${REPO}" target="_blank" rel="noopener">repo này</a>.</li>
  <li>Mở Unity Hub, chọn <b>Add</b>, trỏ vào thư mục <code>unity</code> bên trong. Mở bằng Unity 6 (project dùng bản 6000.3.27f2).</li>
  <li>Bảng bài tập tự hiện ra. Nếu lỡ đóng, mở lại ở menu <b>Phòng tập</b>.</li>
  <li>Bấm <b>Chơi thử</b> để thấy lỗi, <b>Mở code</b> để sửa, rồi <b>Chấm bài</b>.</li>
  <li>Đạt hết thì Unity hiện một mã 7 ký tự. Nhập mã vào ô bên dưới để nhận 60 XP.</li></ol>
  <p>Chấm theo kết quả chạy, nên sửa cách nào cũng được, miễn là đúng.</p></details>
  <div class="ask"><input id="lab-code" aria-label="Mã hoàn thành" placeholder="Mã hoàn thành từ Unity" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button class="main" id="lab-send">Nhận XP</button></div>
  <div id="lab-msg" role="status"></div>
  ${LAB.map((l, i) => `<details class="week" id="lab-${l.id}" ${l === next ? 'open' : ''}><summary><b>Bài ${i + 1}: ${esc(l.name)}</b><small>${labDone(l) ? 'Đã xong' : `Tuần ${l.w}, ${esc(PLAN[l.w - 1].n)}`}</small></summary>
    <p><strong>Người chơi báo:</strong></p><ul>${l.see.map(x => `<li>${rich(x)}</li>`).join('')}</ul>
    <p>File cần sửa: <code>Assets/BaiTap/Bai/${l.file}.cs</code></p>
    ${l.hints.map((h, j) => `<details class="how"><summary>Gợi ý ${j + 1}</summary><p>${rich(h)}</p></details>`).join('')}
    <details class="how"><summary>Giải thích và đáp án, xem sau khi đã tự thử</summary><ul>${l.why.map(x => `<li>${rich(x)}</li>`).join('')}</ul><p><a href="${REPO}/blob/main/unity/DapAn/${l.file}.cs" target="_blank" rel="noopener">Xem code đã sửa</a></p></details></details>`).join('')}`;
}
function sendLab() {
  const v = $('lab-code').value.trim().toUpperCase(), l = LAB.find(x => labCode(x.id) === v), say = x => { $('lab-msg').innerHTML = x; };
  if (!v) return $('lab-code').focus();
  if (!l) { Sfx.play('wrong'); return say('<p><strong>Mã này không khớp bài nào.</strong> Hãy chép lại đúng 7 ký tự trong bảng bài tập của Unity.</p>'); }
  if (labDone(l)) return say(`<p>Bài "${esc(l.name)}" đã được tính trước đó rồi.</p>`);
  const g = rpg.earn(() => { S.rpg['lab-' + l.id] = { d: today(), k: 'lab', ok: 1, t: Date.now() }; });
  viewLab(); Sfx.play(g.up ? 'level' : 'win');
  say(`<div class="res"><strong class="y">Xong bài: ${esc(l.name)}</strong>${rpg.gained(g)}</div>`);
}

// ---- Lịch ----
// Mỗi tuần 7 ngày: 3 ngày học câu mới, 1 ngày bài Unity, 1 ngày tự làm, 1 ngày giải thích và đấu trùm, 1 ngày nghỉ.
const LEARN = 3, MAX_NEW = 12;
const planOf = day => Core.planDay(S.cfg.plan, PLAN.length, day);
const weekSplit = w => Core.split(PLAN[w].topics.flatMap(t => topicOf(t).qs), LEARN);
const topicsIn = qs => [...new Set(qs.map(q => q.t))].map(topicOf);
// Tên việc và tình trạng của ngày i (0-6) trong tuần w.
function dayInfo(w, i) {
  const W = PLAN[w], lab = labOf(W)[0];
  if (i < LEARN) {
    const qs = weekSplit(w)[i], c = count(qs);
    return { name: topicsIn(qs).map(t => t.n).join(' + '), more: `${c.n} câu${c.seen && c.seen < c.n ? `, đã học ${c.seen}` : ''}`, done: c.seen === c.n };
  }
  if (i === 3) return { name: 'Bài Unity: ' + lab.name, more: '', done: !!labDone(lab) };
  if (i === 4) return { name: 'Tự làm: ' + W.doing.x, more: labDone(lab) ? 'tự chọn' : '', done: ticked(W.doing.id) };
  if (i === 5) return { name: 'Tự giải thích và đấu trùm', more: '', done: ticked(W.ask.id) && passed(W) };
  return { name: 'Nghỉ, chỉ ôn câu cũ', more: '', done: false };
}
// Hướng dẫn đầy đủ cho một ngày.
function dayWork(w, i) {
  const W = PLAN[w], lab = labOf(W)[0], done = dayInfo(w, i).done ? '<p><strong class="y">Đã xong phần của ngày này.</strong></p>' : '';
  if (i < LEARN) {
    const all = weekSplit(w), qs = all[i], c = count(qs), before = new Set(all.slice(0, i).flat().map(q => q.t));
    return `${done}<ol>${topicsIn(qs).map(t => `<li>${before.has(t.id) ? 'Xem lại' : 'Đọc'} lý thuyết <a href="#chu-de-${t.id}">${esc(t.n)}</a>, rồi làm ${qs.filter(q => q.t === t.id).length} câu.</li>`).join('')}</ol>
    <div class="row"><button data-run="day" data-w="${w}" data-i="${i}">${c.seen < c.n ? `Làm ${c.n - c.seen} câu của ngày này` : 'Làm lại các câu của ngày này'}</button></div>`;
  }
  if (i === 3) return `${done}<ol><li>Mở <a href="#thuc-hanh">${esc(lab.name)}</a> trong Unity, bấm Chơi thử để thấy bug.</li><li>Tự tìm nguyên nhân và sửa. Bí thì mở từng gợi ý.</li><li>Bấm Chấm bài, đạt hết thì nhập mã để nhận XP.</li></ol>`;
  if (i === 4) return `${done}<p>${labDone(lab) ? 'Bạn đã xong bài Unity, nên phần này là tự chọn.' : 'Nếu bài Unity chưa đạt thì làm nốt. Xong rồi mới tới phần này.'}</p><p><strong>${esc(W.doing.x)}</strong></p>${doingWork(W.doing)}`;
  if (i === 5) return `${done}<p>Đóng tài liệu, trả lời bằng lời của mình:</p><ul>${W.ask.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${box(W.ask.id, 'Tôi giải thích được cả ' + W.ask.list.length + ' câu')}
    <p>${passed(W) ? 'Bạn đã vượt qua thử thách cuối tuần.' : 'Sau đó chọn một: hạ trùm của vùng, hoặc đạt 80% bài kiểm tra.'}</p><div class="row"><button data-boss="${weekKey(W)}">Đấu trùm</button><button data-exam="${weekKey(W)}">Làm bài kiểm tra tuần ${w + 1}</button></div>`;
  return '<p>Chỉ ôn các câu tới hạn. Tuần này còn việc nào chưa xong thì làm nốt.</p>';
}
// Bảng 7 ngày của một tuần, có ngày tháng nếu tuần đó đã được đặt lịch.
function weekDays(w, sel) {
  const plan = S.cfg.plan, start = plan && w >= plan.w && Core.addDays(plan.d, (w - plan.w) * 7);
  return `<ol class="days">${Array.from({ length: 7 }, (_, i) => {
    const x = dayInfo(w, i), d = start && Core.addDays(start, i);
    return `<li class="${x.done ? 'done' : ''}${d === today() ? ' now' : ''}" ${d && d === sel ? 'aria-current="date"' : ''}><b>Ngày ${i + 1}${d ? `<small>${showDay(d)}${d === today() ? ', hôm nay' : ''}</small>` : ''}</b><span>${esc(x.name)}${x.more ? `<small>${x.more}</small>` : ''}</span><em>${x.done ? 'Đã xong' : ''}</em></li>`;
  }).join('')}</ol>`;
}
// Buổi học hôm nay: câu tới hạn, rồi câu mới theo lịch, kể cả câu của những ngày đã lỡ. Chưa đặt lịch thì lấy câu mới lần lượt.
function todayList() {
  const day = today(), p = planOf(day);
  if (!p) return Core.session(S, QS, day);
  const fresh = [];
  for (let w = S.cfg.plan.w; w <= p.w; w++) weekSplit(w).forEach((qs, i) => { if (w < p.w || i <= p.i) fresh.push(...qs.filter(q => !S.q[q.id])); });
  return Core.session(S, QS, day, 20, 0).concat(fresh.slice(0, MAX_NEW));
}
let calMonth = '', calDay = '';
function viewCalendar() {
  const now = today();
  calDay ||= now; calMonth ||= now.slice(0, 7);
  const [y, m] = calMonth.split('-').map(Number), first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate();
  const due = {};
  for (const q of QS) { const p = S.q[q.id]; if (p) { const d = p.d < now ? now : p.d; due[d] = (due[d] || 0) + 1; } }
  const cells = Array.from({ length: n }, (_, i) => {
    const d = `${calMonth}-${String(i + 1).padStart(2, '0')}`, done = Core.total(S.days[d]), wait = due[d] || 0, p = planOf(d), x = p && dayInfo(p.w, p.i);
    const say = [showDay(d), d === now && 'hôm nay', done && `đã trả lời ${done} lượt`, wait && `${wait} câu cần ôn`, p && `tuần ${p.w + 1} ngày ${p.i + 1}: ${x.name}`].filter(Boolean).join(', ');
    return `<button data-day="${d}" class="h${done ? Math.min(4, Math.ceil(done / 10)) : 0}${d === now ? ' now' : ''}" aria-pressed="${d === calDay}" aria-label="${esc(say)}"><b>${i + 1}</b>${done ? `<span>${done}<em> lượt</em></span>` : ''}${wait ? `<span class="due">ôn ${wait}</span>` : ''}${p && d >= now ? `<span class="kind">${esc(x.name)}</span>` : ''}</button>`;
  }).join('');
  const plan = S.cfg.plan, wk = PLAN.findIndex(nextStep);
  $('view').innerHTML = `<h2>Lịch học</h2>
  <div class="calbar"><button data-month="-1" aria-label="Tháng trước">Trước</button><strong>Tháng ${m}/${y}</strong><button data-month="1" aria-label="Tháng sau">Sau</button><button data-month="0">Hôm nay</button></div>
  <div class="cal head" aria-hidden="true">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span>${x}</span>`).join('')}</div>
  <div class="cal">${'<i></i>'.repeat((first.getDay() + 6) % 7)}${cells}</div>
  <div id="day">${dayDetail(calDay, due[calDay] || 0)}</div>
  <h3>${plan ? 'Dời lịch lộ trình' : 'Đặt lịch cho lộ trình'}</h3>
  ${wk < 0 ? '<p>Bạn đã xong lộ trình. Lịch chỉ còn các câu tới hạn ôn.</p>' : `<p>${plan ? `Lịch hiện tại: tuần ${plan.w + 1} bắt đầu ngày ${showDay(plan.d)}. Nếu bị trễ hoặc học nhanh hơn, hãy đặt lại.` : 'Chọn ngày bắt đầu, lịch sẽ ghi việc nên làm cho từng ngày.'} Bạn đang ở tuần ${wk + 1}.</p>
  <label for="plan-day">Tuần ${wk + 1} bắt đầu từ ngày</label><div class="ask"><input id="plan-day" type="date" value="${now}"><button class="main" id="setplan">${plan ? 'Dời lịch' : 'Đặt lịch'}</button></div>`}`;
}
function dayDetail(d, wait) {
  const done = Core.total(S.days[d]), p = planOf(d), now = today();
  const tests = Object.values(S.tests).filter(x => x.d === d), log = Object.values(S.log).filter(x => x.d === d && x.x);
  const rows = [done ? `Đã trả lời ${done} lượt.` : d < now ? 'Không học ngày này.' : '', wait ? `${wait} câu cần ôn.` : d > now ? 'Chưa có câu nào tới hạn ôn.' : '',
    ...Object.values(S.rpg).filter(x => x.d === d && x.ok).map(x => x.k === 'hunt' ? 'Săn được một bug.' : `Đã hạ ${rpg.bossName(x.k)}.`), ...tests.map(x => `${testName(x.k)}: đúng ${x.ok}/${x.n}.`), ...log.map(x => `Nhật ký: ${x.x}`)].filter(Boolean);
  return `<h3>${showDay(d)}${d === now ? ' (hôm nay)' : ''}${p ? `: tuần ${p.w + 1}, ngày ${p.i + 1}` : ''}</h3>${p ? dayWork(p.w, p.i) : ''}${rows.map(x => `<p class="note">${esc(x)}</p>`).join('') || (p ? '' : '<p>Chưa có gì.</p>')}
  ${p ? `<h3>Cả tuần ${p.w + 1}: ${esc(PLAN[p.w].n)}</h3>${weekDays(p.w, d)}` : ''}`;
}

// ---- Bài kiểm tra ----
const PASS = Core.PASS, SECS = 60, EXAM_KEY = 'csu-study-exam';
const weekKey = w => w.doing.id.split('-')[0];
const passed = w => Object.values(S.tests).some(x => x.k === weekKey(w) && x.ok >= x.n * PASS) || Object.values(S.rpg).some(x => x.k === weekKey(w) && x.ok);
const testName = k => { const i = PLAN.findIndex(w => weekKey(w) === k); return i >= 0 ? `Kiểm tra tuần ${i + 1}` : k === 'hoc' ? 'Kiểm tra phần đã học' : 'Kiểm tra toàn bộ'; };
let exam = null, result = null;
const keepExam = () => { try { exam ? sessionStorage.setItem(EXAM_KEY, JSON.stringify(exam)) : sessionStorage.removeItem(EXAM_KEY); } catch {} };
try {
  const x = JSON.parse(sessionStorage.getItem(EXAM_KEY));
  if (x && x.list.length && x.list.every(l => QS.some(q => q.id === l.id))) exam = x;
} catch {}
const byId = id => QS.find(q => q.id === id);
const has = v => typeof v === 'number' || !!(v && v.trim());
const left = () => Math.max(0, Math.ceil((exam.end - Date.now()) / 1000));
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function startExam(k) {
  const w = PLAN.find(w => weekKey(w) === k);
  const qs = w ? shuffle(weekQs(w)).slice(0, 15)
    : k === 'hoc' ? shuffle(QS.filter(q => S.q[q.id])).slice(0, 30)
    : shuffle(TOPICS.flatMap(t => shuffle(t.qs).slice(0, 2)));
  if (!qs.length) return;
  const now = Date.now();
  exam = { k, pos: 0, start: now, end: now + qs.length * SECS * 1000, list: qs.map(q => ({ id: q.id, order: q.a ? shuffle([0, 1, 2, 3]) : null, v: null })) };
  result = null; keepExam(); go('kiem-tra'); $('view').scrollTop = 0;
}
function submitExam() {
  if (!exam) return;
  const now = new Date(), x = exam;
  const rows = x.list.map(l => { const q = byId(l.id), done = has(l.v); return { q, l, done, ok: done && (q.a ? l.v === 0 : Core.norm(l.v, q.strict) === Core.norm(q.o, q.strict)) }; });
  for (const r of rows) if (r.done) Core.answer(S, r.q.id, r.ok, now, device);
  const rec = { d: Core.iso(now), k: x.k, ok: rows.filter(r => r.ok).length, n: rows.length, s: Math.round((Math.min(now, x.end) - x.start) / 1000), t: now.getTime() };
  S.tests[now.getTime() + '-' + device] = rec;
  exam = null; keepExam(); result = { rec, rows };
  Sfx.play(rec.ok >= rec.n * Core.PASS ? 'win' : 'lose');
  save();
  if (route() === 'kiem-tra') { viewExam(); $('view').scrollTop = 0; }
}
setInterval(() => {
  if (!exam) return;
  if (Date.now() >= exam.end) return submitExam();
  if ($('clock')) $('clock').textContent = clock(left());
}, 500);

function viewExam() { exam ? viewExamQuestion() : result ? viewResult() : viewExamHome(); }
function viewExamHome() {
  const wk = PLAN.findIndex(nextStep), seen = QS.filter(q => S.q[q.id]).length, old = Object.values(S.tests).sort((a, b) => b.t - a.t).slice(0, 20);
  const card = (k, name, n, note, off) => `<button class="card" data-exam="${k}" ${off ? 'disabled' : ''}>${esc(name)}<small>${n} câu, ${n} phút</small><small>${esc(note)}</small></button>`;
  $('view').innerHTML = `<h2>Bài kiểm tra</h2><p>Mỗi câu có 1 phút. Nộp bài xong mới xem đáp án. Đúng từ 80% là đạt. Kết quả được tính vào lịch ôn.</p>
  <h3>Tổng hợp</h3><div class="grid">${card('hoc', 'Phần đã học', Math.min(30, seen), seen < 10 ? 'Cần học ít nhất 10 câu trước' : 'Lấy ngẫu nhiên từ các câu bạn đã làm', seen < 10)}
  ${card('het', 'Toàn bộ', TOPICS.length * 2, 'Mỗi chủ đề 2 câu, hợp để biết mình yếu phần nào')}</div>
  <h3>Theo tuần</h3><div class="grid">${PLAN.map((w, i) => { const best = Math.max(-1, ...Object.values(S.tests).filter(x => x.k === weekKey(w)).map(x => Math.round(x.ok / x.n * 100)));
    return card(weekKey(w), `Tuần ${i + 1}: ${w.n}`, Math.min(15, weekQs(w).length), best < 0 ? (i === wk ? 'Tuần bạn đang học' : 'Chưa làm') : `Cao nhất ${best}%, ${passed(w) ? 'đã đạt' : 'chưa đạt'}`); }).join('')}</div>
  <h3>Kết quả gần đây</h3>${old.map(x => `<div class="score"><span>${showDay(x.d)}</span><span>${testName(x.k)}</span><span class="bar"><i style="width:${x.ok / x.n * 100}%"></i></span><b>${x.ok}/${x.n}</b></div>`).join('') || '<p>Chưa có bài nào.</p>'}`;
}
function viewExamQuestion() {
  const l = exam.list[exam.pos], q = byId(l.id), n = exam.list.length;
  $('view').innerHTML = `<div class="examtop"><span>${testName(exam.k)}, câu ${exam.pos + 1}/${n}</span><strong>Còn <span id="clock">${clock(left())}</span></strong></div>
  <h2>${esc(q.q)}</h2>${q.c ? `<pre tabindex="0">${paint(q.c)}</pre>` : ''}`
  + (q.a ? `<div class="opts">${l.order.map(i => `<button data-pick="${i}" aria-pressed="${l.v === i}">${esc(q.a[i])}</button>`).join('')}</div>`
         : `<div class="ask"><input id="exam-ans" aria-label="Câu trả lời" placeholder="Gõ câu trả lời" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(l.v || '')}"></div>`)
  + `<div class="row"><button data-goto="${exam.pos - 1}" ${exam.pos ? '' : 'disabled'}>Câu trước</button><button data-goto="${exam.pos + 1}" class="${exam.pos < n - 1 ? 'main' : ''}" ${exam.pos < n - 1 ? '' : 'disabled'}>Câu tiếp</button></div>
  <div class="pal" aria-label="Danh sách câu">${exam.list.map((x, i) => `<button data-goto="${i}" class="${has(x.v) ? 'has' : ''}" ${i === exam.pos ? 'aria-current="true"' : ''} aria-label="Câu ${i + 1}, ${has(x.v) ? 'đã trả lời' : 'chưa trả lời'}">${i + 1}</button>`).join('')}</div>
  <div class="row"><button id="submit" class="${exam.pos === n - 1 ? 'main' : ''}">Nộp bài</button><button id="quit">Bỏ bài này</button></div>`;
}
function viewResult() {
  const { rec, rows } = result, pct = Math.round(rec.ok / rec.n * 100), ok = rec.ok >= rec.n * PASS, bad = rows.filter(r => !r.ok);
  const tops = TOPICS.map(t => { const r = rows.filter(r => r.q.t === t.id); return { t, n: r.length, ok: r.filter(r => r.ok).length }; }).filter(x => x.n).sort((a, b) => a.ok / a.n - b.ok / b.n);
  const say = r => !r.done ? 'Bỏ trống' : r.q.a ? r.q.a[r.l.v] : r.l.v;
  $('view').innerHTML = `<h2>${ok ? 'Đạt' : 'Chưa đạt'}: đúng ${rec.ok}/${rec.n} câu (${pct}%)</h2><p>${testName(rec.k)}, làm trong ${clock(rec.s)}. ${ok ? 'Bạn có thể đi tiếp.' : 'Cần 80% để đạt. Xem lại các câu sai rồi thử lại, tốt nhất là vào ngày mai.'}</p>
  <div class="row">${bad.length ? '<button class="main" id="redo">Ôn các câu chưa đúng</button>' : ''}<button id="examhome">Về trang kiểm tra</button></div>
  <h3>Theo chủ đề</h3>${tops.map(x => `<div class="score"><span><a href="#chu-de-${x.t.id}">${esc(x.t.n)}</a></span><span class="bar"><i style="width:${x.ok / x.n * 100}%"></i></span><b>${x.ok}/${x.n}</b></div>`).join('')}
  ${bad.length ? '<h3>Các câu chưa đúng</h3>' + bad.map(r => `<details><summary>${esc(r.q.q)}</summary>${r.q.c ? `<pre tabindex="0">${paint(r.q.c)}</pre>` : ''}<p>Bạn trả lời: ${esc(say(r))}</p><p><strong>Đáp án: ${esc(r.q.o || r.q.a[0])}</strong></p>${tell(r.q.e)}</details>`).join('') : ''}`;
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
    : `<ol class="theory"><li>Mở <a href="https://github.com/settings/tokens/new?scopes=gist&description=${encodeURIComponent("On tap CSharp Unity " + new Date().toLocaleString("sv"))}" target="_blank" rel="noopener">trang tạo token của GitHub</a>, chỉ chọn quyền <code>gist</code>, đặt ngày hết hạn. Mỗi máy một token, tên không được trùng nhau.</li><li>Dán token vào đây. Làm lại ở mỗi máy với cùng tài khoản GitHub.</li></ol>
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
  $('view').innerHTML = `<div class="talk">${Sprites.draw('sage', '')}<div><p class="meta">${esc(topicOf(q.t).n)}, câu ${pos + 1}/${list.length}${p ? (p.ok ? ', lần trước đúng' : ', lần trước sai') : ', câu mới'}</p><h2>${esc(q.q)}</h2></div></div>`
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
  Sfx.play(ok ? 'right' : 'wrong');
  save();
  document.querySelectorAll('.opts button').forEach(b => {
    b.disabled = true;
    if (b.dataset.a === '0') b.classList.add('good'); else if (b.dataset.a === chosen) b.classList.add('wrong');
  });
  if (q.o) { $('ans').readOnly = true; $('check').disabled = true; $('hint').textContent = ''; }
  const p = S.q[q.id];
  $('res').innerHTML = `<div class="res"><strong class="${ok ? 'y' : 'n'}">${ok ? 'Đúng' : 'Chưa đúng'}</strong>${q.o ? `, đáp án là <code>${esc(q.o)}</code>` : ''}${tell(q.e)}<p class="meta">${ok ? 'Ôn lại vào ' + showDay(p.d) : 'Đã đưa vào danh sách cần ôn'}</p></div>`;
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

// ---- Phiêu lưu ----
const rpg = Rpg({ tell, todayList, $, esc, rich, paint, shuffle, today, topicOf, count, weekQs, weekKey, startRun, go, save, setScene, device, get S() { return S; } });

// ---- Sự kiện ----
const RUNS = {
  today: () => startRun(todayList(), 'hom-nay'),
  day: b => {
    const qs = weekSplit(+b.dataset.w)[b.dataset.i], fresh = qs.filter(q => !S.q[q.id]);
    startRun(fresh.length ? fresh : shuffle(qs), route());
  },
  wrong: () => startRun(wrongs(), 'hom-nay'),
  mix: () => startRun(shuffle(QS).slice(0, 20), 'hom-nay'),
  week: b => {
    const qs = weekQs(PLAN[b.dataset.i]), fresh = qs.filter(q => !S.q[q.id]);
    startRun(fresh.length ? fresh.slice(0, 10) : shuffle(qs), 'lo-trinh');
  },
  topic: b => startRun([...topicOf(b.dataset.id).qs], 'chu-de')
};
const CLICKS = {
  close: closePanel, play: () => startGame(), 'play-sound': () => { const on = !audioOn(); Sfx.set('music', on); Sfx.set('sfx', on); startGame(); },
  'lab-send': sendLab, check, idk: () => grade(false),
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
  import: () => $('file').click(),
  setplan: () => {
    const d = $('plan-day').value;
    if (!/^\d{4}-\d\d-\d\d$/.test(d)) return $('plan-day').focus();
    S.cfg.plan = { w: PLAN.findIndex(nextStep), d, t: Date.now() };
    calMonth = d.slice(0, 7); calDay = d; save(); viewCalendar();
  },
  submit: b => {
    const n = exam.list.filter(l => !has(l.v)).length;
    if (n && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = `Còn ${n} câu trống, bấm lần nữa để nộp`; return; }
    submitExam();
  },
  quit: b => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để bỏ, bài sẽ không được tính'; return; }
    exam = null; keepExam(); viewExam();
  },
  redo: () => startRun(result.rows.filter(r => !r.ok).map(r => r.q), 'kiem-tra'),
  examhome: () => { result = null; viewExam(); }
};
$('game').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (rpg.click(b)) return;
  if (d.a) grade(d.a === '0', d.a);
  else if (d.run) RUNS[d.run](b);
  else if (d.topic) go('chu-de-' + d.topic);
  else if (d.exam) { if (exam) go('kiem-tra'); else startExam(d.exam); }
  else if (d.goto) { exam.pos = +d.goto; keepExam(); viewExam(); }
  else if (d.pick) { exam.list[exam.pos].v = +d.pick; keepExam(); viewExam(); document.querySelector(`[data-pick="${d.pick}"]`).focus({ preventScroll: true }); }
  else if (d.day) { calDay = d.day; viewCalendar(); document.querySelector(`[data-day="${calDay}"]`).focus({ preventScroll: true }); }
  else if (d.month) {
    const [y, m] = (calMonth || today()).split('-').map(Number);
    calMonth = +d.month ? Core.iso(new Date(y, m - 1 + +d.month, 1)).slice(0, 7) : today().slice(0, 7);
    if (!+d.month) calDay = today();
    viewCalendar(); document.querySelector(`[data-month="${d.month}"]`).focus({ preventScroll: true });
  }
  else if (d.one) startRun(QS.filter(q => q.id === d.one), route());
  else if (d.del) {
    if (!d.sure) { d.sure = 1; b.textContent = 'Bấm lần nữa để xoá'; return; }
    S.log[d.del] = { ...S.log[d.del], x: '', t: Date.now() }; save(); viewNotes(); // giữ mốc xoá để máy khác cũng xoá theo
  }
  else CLICKS[b.id]?.(b);
});
$('view').addEventListener('input', e => {
  const x = e.target;
  if (x.dataset.note) { S.notes[x.dataset.note] = { x: x.value, t: Date.now() }; save(); }
  else if (x.id === 'exam-ans') { exam.list[exam.pos].v = x.value; keepExam(); document.querySelector('.pal [aria-current]').classList.toggle('has', has(x.value)); }
  else if (x.id === 'find') found(x.value);
  else if (x.id === 'entry') { try { sessionStorage.setItem('draft', x.value); } catch {} }
});
$('view').addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.task) { S.tasks[x.dataset.task] = { on: x.checked ? 1 : 0, t: Date.now() }; save(); if (route() === 'lo-trinh') PLAN.forEach((w, i) => { $('wk-' + i).textContent = weekState(w); }); else { render(); $(x.id)?.focus({ preventScroll: true }); } }
  else if (x.id === 'file' && x.files[0]) {
    let msg = 'Đã nhập và gộp xong.';
    try { S = Core.merge(S, Core.clean(JSON.parse(await x.files[0].text()))); save(); }
    catch { msg = 'File này không đọc được. Tiến độ hiện tại không thay đổi.'; }
    x.value = '';
    if ($('msg')) $('msg').textContent = msg;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'exam-ans' && !e.isComposing && !e.repeat) { e.preventDefault(); if (exam.pos < exam.list.length - 1) { exam.pos++; keepExam(); viewExam(); $('exam-ans')?.focus({ preventScroll: true }); } return; }
  if (e.key === 'Enter' && e.target.id === 'lab-code' && !e.isComposing && !e.repeat) { e.preventDefault(); sendLab(); return; }
  if (e.key === 'Escape' && scene() === 'panel' && !e.isComposing) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) e.target.blur(); else closePanel(); return; }
  if (scene() === 'world' && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && e.target.tagName !== 'INPUT') { location.hash = MENU[e.key - 1][0]; return; }
  if (!['lam-bai', 'phieu-luu'].includes(route()) || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (route() === 'phieu-luu' && rpg.key(e)) return;
  if (e.key === 'Enter' && e.target.id === 'bt-ans') { e.preventDefault(); if (!e.repeat) rpg.enter(); }
  else if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); if (!e.repeat) check(); }
  else if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) document.querySelectorAll('.opts button')[e.key - 1]?.click();
});
document.addEventListener('keyup', e => rpg.keyup(e));
addEventListener('blur', () => rpg.keyup());
addEventListener('hashchange', () => { render(); $('view').scrollTop = 0; });
document.addEventListener('visibilitychange', () => { if (Sync.on && (document.hidden ? timer : Date.now() - (Sync.last || 0) > 60000)) syncNow(); });
addEventListener('online', () => { if (Sync.on) syncNow(); });

if (route() === 'lam-bai') history.replaceState(null, '', '#phieu-luu');
rpg.mount(); status(); render(); syncNow();
// Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm, nên khi bật âm thanh thì lần mở nào cũng qua màn hình tiêu đề.
// Tắt âm thanh thì mỗi tab chỉ hiện một lần.
function audioOn() { return Sfx.state.music || Sfx.state.sfx; }
function startGame() { try { sessionStorage.setItem('csu-study-started', '1'); } catch {} rpg.view(); $('world').focus({ preventScroll: true }); }
let started = true; try { started = !!sessionStorage.getItem('csu-study-started'); } catch {}
if ((!started || audioOn()) && scene() === 'world') {
  const l = rpg.level(), n = count(QS).seen;
  $('play').textContent = n ? 'Chơi tiếp' : 'Bắt đầu';
  $('title-info').textContent = n ? `Cấp ${l.lv}, ${rpg.title(l.lv)}, đã học ${n}/${QS.length} câu` : 'Hạ 10 con trùm bằng kiến thức của bạn';
  $('play-sound').textContent = audioOn() ? 'Chơi không có tiếng' : 'Vào game và bật nhạc';
  setScene('title'); $('play').focus({ preventScroll: true });
}

// GitHub Pages cho trình duyệt giữ trang cũ tới 10 phút, nên tự hỏi xem có bản mới không.
const versionOf = html => (html.match(/\?v=\w+/g) || []).join();
let lastCheck = 0;
async function checkUpdate() {
  if (!location.protocol.startsWith('http') || document.hidden || !$('update').hidden || Date.now() - lastCheck < 6e4) return;
  const first = !lastCheck;
  lastCheck = Date.now();
  try {
    const r = await fetch(location.pathname, { cache: 'reload' }), v = r.ok ? versionOf(await r.text()) : '';
    if (!v || v === versionOf([...document.querySelectorAll('script[src],link[href]')].map(x => x.getAttribute('src') || x.getAttribute('href')).join())) return;
    // Lần hỏi đầu, chưa bấm gì: tải lại luôn, mỗi bản chỉ thử một lần để không lặp vô hạn.
    if (first && !navigator.userActivation?.hasBeenActive && sessionStorage.getItem('csu-study-reload') !== v) { sessionStorage.setItem('csu-study-reload', v); return location.reload(); }
    $('update').hidden = false;
  } catch {}
}
$('update').onclick = () => location.reload();
document.addEventListener('visibilitychange', checkUpdate);
addEventListener('focus', checkUpdate);
setInterval(checkUpdate, 12e4); // trang mở sẵn cạnh cửa sổ khác thì không có hai sự kiện trên
checkUpdate();
}

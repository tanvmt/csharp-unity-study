// Dữ liệu và luật học, không đụng tới giao diện nên test được bằng Node (tools/test.js).
globalThis.R = String.raw;
globalThis.TOPICS = [];
globalThis.QS = [];
globalThis.TOPIC = t => {
  TOPICS.push(t);
  for (const q of t.qs) QS.push(Object.assign(q, { t: t.id }));
};

globalThis.Core = (() => {
  // Số ngày chờ ôn lại theo mức nhớ (box). Sai thì về mức 0.
  const DAYS = [0, 1, 3, 7, 14, 30];
  const SOLID = 3;
  const DATE = /^\d{4}-\d\d-\d\d$/;

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
  const empty = () => ({ v: 2, q: {}, days: {}, notes: {}, tasks: {}, log: {}, tests: {}, cfg: {}, rpg: {} });

  // Mỗi mục có t = thời điểm sửa cuối, để gộp dữ liệu từ nhiều máy.
  function answer(s, id, ok, now, device) {
    const day = iso(now), p = s.q[id];
    let b = p ? p.b : 0, d = day;
    if (!ok) b = 0;
    else if (p && p.ok && p.d > day) d = p.d; // làm lại sớm hơn lịch: không tăng mức
    else { b = Math.min(b + 1, DAYS.length - 1); d = addDays(day, DAYS[b]); }
    s.q[id] = { b, d, ok: ok ? 1 : 0, t: now.getTime() };
    const c = s.days[day] ||= {};
    c[device] = (c[device] || 0) + 1;
  }

  const due = (s, qs, day) => qs.filter(q => s.q[q.id] && s.q[q.id].d <= day)
    .sort((a, b) => s.q[a.id].b - s.q[b.id].b || (s.q[a.id].d < s.q[b.id].d ? -1 : 1));

  const session = (s, qs, day, maxDue = 20, maxNew = 10) => {
    const old = due(s, qs, day).slice(0, maxDue);
    return old.concat(qs.filter(q => !s.q[q.id]).slice(0, maxNew));
  };

  const total = c => Object.values(c || {}).reduce((a, n) => a + n, 0);

  function streak(s, day) {
    let n = 0, d = total(s.days[day]) ? day : addDays(day, -1);
    while (total(s.days[d])) { n++; d = addDays(d, -1); }
    return n;
  }

  // Chỉ nhận đúng dạng dữ liệu của mình: file nhập vào hoặc Gist có thể bị sửa tay.
  function clean(x) {
    if (!x || typeof x !== 'object' || x.v !== 2) throw new Error('Đây không phải dữ liệu tiến độ của tool này.');
    const out = empty(), num = n => Number.isFinite(n) && n >= 0;
    const each = (o, f) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (/^[\w-]{1,64}$/.test(k) && k !== '__proto__' && v && typeof v === 'object') f(k, v); };
    each(x.q, (k, v) => { if (num(v.b) && num(v.t) && DATE.test(v.d)) out.q[k] = { b: Math.min(Math.floor(v.b), DAYS.length - 1), d: v.d, ok: v.ok ? 1 : 0, t: v.t }; });
    each(x.days, (k, v) => { if (DATE.test(k)) { out.days[k] = {}; for (const [dev, n] of Object.entries(v)) if (num(n) && /^\w{1,32}$/.test(dev) && dev !== '__proto__') out.days[k][dev] = n; } });
    each(x.notes, (k, v) => { if (num(v.t) && typeof v.x === 'string') out.notes[k] = { x: v.x, t: v.t }; });
    each(x.tasks, (k, v) => { if (num(v.t)) out.tasks[k] = { on: v.on ? 1 : 0, t: v.t }; });
    each(x.log, (k, v) => { if (num(v.t) && typeof v.x === 'string' && DATE.test(v.d)) out.log[k] = { d: v.d, x: v.x, t: v.t }; });
    each(x.tests, (k, v) => { if (num(v.t) && num(v.ok) && num(v.n) && v.n > 0 && v.ok <= v.n && DATE.test(v.d) && /^\w{1,16}$/.test(v.k)) out.tests[k] = { d: v.d, k: v.k, ok: v.ok, n: v.n, s: num(v.s) ? v.s : 0, t: v.t }; });
    each(x.cfg, (k, v) => { if (k === 'plan' && num(v.t) && Number.isInteger(v.w) && v.w >= 0 && DATE.test(v.d)) out.cfg.plan = { w: v.w, d: v.d, t: v.t }; });
    each(x.rpg, (k, v) => { if (num(v.t) && DATE.test(v.d) && /^\w{1,16}$/.test(v.k) && Number.isInteger(v.ok) && v.ok >= 0 && v.ok <= 3) out.rpg[k] = { d: v.d, k: v.k, ok: v.ok, t: v.t }; });
    return out;
  }

  // XP chỉ tính từ những thứ không bao giờ giảm, nên quên bài không bị tụt cấp.
  const PASS = 0.8;
  function xp(s) {
    let x = 0;
    for (const c of Object.values(s.days)) { const n = total(c); x += n * 5 + (n >= 10 ? 20 : 0); }
    const seen = new Set();
    for (const r of Object.values(s.rpg)) {
      if (r.k === 'hunt') x += r.ok * 10;
      else if (r.k === 'lab') x += r.ok ? 60 : 0;
      else if (r.ok) { x += seen.has(r.k) ? 20 : 100; seen.add(r.k); }
    }
    return x + 50 * new Set(Object.values(s.tests).filter(r => r.ok >= r.n * PASS).map(r => r.k)).size;
  }
  // Lên cấp n cần thêm n x 100 XP.
  function level(x) {
    let lv = 1;
    while (x >= lv * 100) { x -= lv * 100; lv++; }
    return { lv, into: x, need: lv * 100 };
  }

  // Tuần plan.w của lộ trình bắt đầu ngày plan.d. Trả về tuần và thứ tự ngày trong tuần (0-6) của một ngày.
  function planDay(plan, weeks, day) {
    if (!plan) return null;
    const utc = x => { const [y, m, d] = x.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
    const n = utc(day) - utc(plan.d), w = plan.w + Math.floor(n / 7);
    return n >= 0 && w < weeks ? { w, i: n % 7 } : null;
  }

  // Chia câu của một tuần ra n buổi gần bằng nhau, theo thứ tự chủ đề. Lệch tối đa 2 câu thì cắt đúng chỗ hết chủ đề.
  function split(qs, n) {
    const cut = [0];
    for (let i = 1; i < n; i++) {
      const at = Math.round(qs.length * i / n);
      cut.push([0, 1, -1, 2, -2].map(d => at + d).find(x => x > cut[i - 1] && x < qs.length && qs[x].t !== qs[x - 1].t) ?? at);
    }
    return cut.map((x, i) => qs.slice(x, cut[i + 1]));
  }

  // Mục nào mới hơn thì giữ. Gộp theo thứ tự nào cũng ra cùng kết quả.
  function merge(a, b) {
    const out = empty();
    const newer = (x, y) => !x ? y : !y ? x : x.t !== y.t ? (x.t > y.t ? x : y) : (JSON.stringify(x) >= JSON.stringify(y) ? x : y);
    const keys = (x, y) => [...new Set([...Object.keys(x), ...Object.keys(y)])].sort();
    for (const part of ['q', 'notes', 'tasks', 'log', 'tests', 'cfg', 'rpg'])
      for (const k of keys(a[part], b[part])) out[part][k] = newer(a[part][k], b[part][k]);
    for (const day of keys(a.days, b.days)) {
      const x = a.days[day] || {}, y = b.days[day] || {};
      out.days[day] = {};
      for (const dev of keys(x, y)) out.days[day][dev] = Math.max(x[dev] || 0, y[dev] || 0);
    }
    return out;
  }

  // Bản HTML một file trước đây lưu { idCau: 1 đúng | 0 sai }.
  function migrate(old, qs, day) {
    const s = empty();
    let i = 0;
    for (const q of qs) {
      if (old[q.id] === 0) s.q[q.id] = { b: 0, d: day, ok: 0, t: 1 };
      else if (old[q.id] === 1) s.q[q.id] = { b: 1, d: addDays(day, 1 + i++ % 5), ok: 1, t: 1 }; // rải ra 5 ngày
    }
    return s;
  }

  const norm = (s, strict) => { s = s.trim().split(/[\s,;]+/).join(' '); return strict ? s : s.toLowerCase(); };

  return { DAYS, SOLID, PASS, xp, level, iso, addDays, empty, answer, due, session, total, streak, planDay, split, clean, merge, migrate, norm };
})();

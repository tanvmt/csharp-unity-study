// Đồng bộ tiến độ qua một Gist riêng của người dùng. Token chỉ nằm trong trình duyệt này.
globalThis.Sync = (() => {
  const API = 'https://api.github.com', FILE = 'csharp-unity-study.json', KEY = 'csu-study-sync';
  let cfg = {};
  try { cfg = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const keep = () => localStorage.setItem(KEY, JSON.stringify(cfg));

  async function call(path, method = 'GET', body) {
    let r;
    try {
      r = await fetch(API + path, { method, cache: 'no-store', signal: AbortSignal.timeout(20000), body: body && JSON.stringify(body),
        headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' } });
    } catch { throw new Error('Không kết nối được GitHub. Tiến độ vẫn được lưu trên máy này.'); }
    if (r.status === 401) throw new Error('Token sai hoặc đã hết hạn. Hãy tạo token mới.');
    if (r.status === 403 || r.status === 429) throw new Error('GitHub từ chối: token thiếu quyền Gists, hoặc gọi quá nhiều lần.');
    if (r.status === 404) throw Object.assign(new Error('Không thấy Gist, hoặc token thiếu quyền Gists.'), { missing: true });
    if (!r.ok) throw new Error('GitHub báo lỗi ' + r.status + '.');
    return r.json();
  }

  async function find() {
    for (let page = 1; ; page++) {
      const list = await call(`/gists?per_page=100&page=${page}`);
      // Lấy Gist cũ nhất để các máy luôn chọn cùng một cái.
      const hit = list.filter(g => g.files[FILE]).sort((a, b) => a.created_at < b.created_at ? -1 : 1);
      if (hit.length) return hit[0].id;
      if (list.length < 100) return null;
    }
  }

  // get() đọc state mới nhất, set(s) lưu state đã gộp.
  async function run(get, set) {
    if (!cfg.gist) { cfg.gist = await find(); if (cfg.gist) keep(); }
    if (!cfg.gist) {
      const g = await call('/gists', 'POST', { description: 'Tiến độ ôn tập C# và Unity', public: false, files: { [FILE]: { content: JSON.stringify(get()) } } });
      cfg.gist = g.id;
    } else {
      let g;
      try { g = await call('/gists/' + encodeURIComponent(cfg.gist)); }
      catch (e) { if (e.missing) { delete cfg.gist; keep(); } throw e; }
      const f = g.files[FILE];
      if (!f || f.truncated) throw new Error('File tiến độ trên Gist bị thiếu hoặc quá lớn. Chưa ghi đè gì.');
      let remote;
      try { remote = Core.clean(JSON.parse(f.content)); }
      catch { throw new Error('File tiến độ trên Gist bị hỏng. Chưa ghi đè gì.'); }
      const all = Core.merge(get(), remote);
      set(all);
      const same = JSON.stringify(Core.merge(remote, Core.empty())) === JSON.stringify(all);
      if (!same) await call('/gists/' + encodeURIComponent(cfg.gist), 'PATCH', { files: { [FILE]: { content: JSON.stringify(all) } } });
    }
    cfg.last = Date.now();
    keep();
  }

  return { run, get on() { return !!cfg.token; }, get last() { return cfg.last; },
    connect(token) { cfg = { token }; keep(); }, disconnect() { cfg = {}; localStorage.removeItem(KEY); } };
})();

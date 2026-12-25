// Định dạng code C# trong dữ liệu: ngoặc nhọn nằm dòng riêng, mỗi dòng một lệnh. Chạy: node tools/format.js
const fs = require('fs'), path = require('path');
const TOKEN = /\/\/.*|\$?@?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+'|\s+|\w+|=>|./g;
function closeOf(t, i) { const pair = { '{': '}', '(': ')' }, a = t[i], b = pair[a]; let d = 0; for (; i < t.length; i++) { if (t[i] === a) d++; else if (t[i] === b && !--d) return i; } return -1; }
// Giữ trên một dòng: { }, { get; set; }, và khối không có lệnh như new Enemy { Hp = 10 }.
const inline = s => !s.includes(';') || /^\s*((private|protected|internal)\s+)?(get|set|init);(\s*((private|protected|internal)\s+)?(get|set|init);)*\s*$/.test(s);
function formatLine(line) {
  const base = /^ */.exec(line)[0], t = line.trim().match(TOKEN) || [];
  let note = '';
  if (t.length > 1 && t[t.length - 1].startsWith('//')) note = t.pop();
  const out = []; let cur = '', depth = 0, sub = 0;
  const flush = () => { if (cur.trim()) out.push(base + '    '.repeat(depth + sub) + cur.trim()); cur = ''; };
  const end = () => { flush(); sub = 0; };
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (/^(if|for|foreach|while|using|lock|else)$/.test(x) && !cur.trim()) {
      cur = x;
      if (x === 'else') { let j = i + 1; while (/^\s+$/.test(t[j] || '')) j++; if (t[j] === 'if') { cur += ' if'; i = j; } }
      let j = i + 1; while (/^\s+$/.test(t[j] || '')) j++;
      if (t[j] === '(' && cur !== 'else') { const c = closeOf(t, j); if (c < 0) continue; cur += ' ' + t.slice(j, c + 1).join(''); i = c; j = c + 1; while (/^\s+$/.test(t[j] || '')) j++; }
      else if (cur !== 'else') continue;
      if (j < t.length && t[j] !== ';' && t[j] !== '{') { flush(); sub++; i = j - 1; }
    } else if (x === '(') {
      const c = closeOf(t, i), s = c < 0 ? '' : t.slice(i, c + 1).join('');
      if (c >= 0 && !(s.includes('{') && s.includes(';'))) { cur += s; i = c; } else cur += x;
    } else if (x === '{') {
      const c = closeOf(t, i);
      if (c >= 0 && inline(t.slice(i + 1, c).join(''))) { cur += t.slice(i, c + 1).join(''); i = c; let j = i + 1; while (/^\s+$/.test(t[j] || '')) j++; if (t[j] && !/^[=;,.)\]}?:]/.test(t[j]) && t[j] !== '=>') end(); }
      else { flush(); cur = '{'; flush(); depth++; }
    } else if (x === '}') {
      end(); depth = Math.max(0, depth - 1); cur = '}';
      let j = i + 1; while (/^\s+$/.test(t[j] || '')) j++;
      if (t[j] && !/^[);,.]/.test(t[j])) end();
    } else if (x === ';') { cur += x; end(); }
    else cur += /^\s+$/.test(x) ? ' ' : x;
  }
  end();
  if (note) {
    let k = out.length - 1;
    while (k > 0 && /^\s*[{}]?[);]*$/.test(out[k])) k--;
    out.splice(k, 1, (out[k] || base) + (out[k] ? ' ' : '') + note);
  }
  return out;
}
function format(code) {
  const out = []; let split = false; // split: khối ngay phía trên vừa được tách dòng
  for (const line of code.split('\n')) {
    if (!line.trim()) { out.push(''); split = false; continue; }
    if (line.trim().startsWith('//')) { if (split) out.push(''); out.push(line); split = false; continue; }
    const r = formatLine(line), prev = out[out.length - 1];
    // Khối vừa tách ra nhiều dòng thì cách khối trước một dòng trống nếu hai khối cùng cấp.
    if ((r.length > 2 || split) && prev && /^\s*\}$/.test(prev) && /^ */.exec(prev)[0] === /^ */.exec(r[0])[0] && !/^\s*(else|catch|finally|while)\b/.test(r[0])) out.push('');
    out.push(...r); split = r.length > 2 && /^\s*\}$/.test(r[r.length - 1]);
  }
  return out.join('\n');
}
module.exports = { format };
if (require.main === module) {
  const dir = path.join(__dirname, '../data'); let n = 0;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f), a = fs.readFileSync(p, 'utf8');
    const b = a.replace(/\b(c|bad|good|fix):(\s*)R`([^`]*)`/g, (m, k, s, code) => { const r = format(code.replace(/\r/g, '')); if (r !== code) n++; return `${k}:${s}R\`${r}\``; });
    if (a !== b) fs.writeFileSync(p, b);
  }
  console.log(`Đã định dạng ${n} đoạn code`);
}

// Gắn mã phiên bản vào link css/js trong index.html, để trình duyệt không trộn file cũ với file mới.
// Chạy trước khi commit: node tools/stamp.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const stamp = html => html.replace(/((?:src|href)=")((?:css|js|data)\/[\w.-]+)(?:\?v=\w+)?"/g, (m, a, f) => `${a}${f}?v=${hash(f)}"`);
module.exports = { stamp };
if (require.main === module) {
  const f = path.join(root, 'index.html');
  fs.writeFileSync(f, stamp(fs.readFileSync(f, 'utf8')));
}

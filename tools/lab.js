// Chép tên bài và triệu chứng từ data/lab.js sang unity/De/bai.json: node tools/lab.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), out = path.join(root, 'unity/De/bai.json');
const make = () => {
  const box = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/lab.js'), 'utf8'), box);
  return JSON.stringify({ list: box.LAB.map(({ id, file, name, see }) => ({ id, file, name, see: see.map(x => x.replace(/`/g, '')) })) }, null, 1) + '\n';
};
module.exports = { make, out };
if (require.main === module) { fs.writeFileSync(out, make()); console.log('Đã ghi unity/De/bai.json'); }

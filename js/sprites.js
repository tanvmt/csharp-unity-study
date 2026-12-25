// Hình pixel: mỗi hàng là nửa trái, nửa phải được lật đối xứng. Chữ cái là màu, dấu chấm là trong suốt.
globalThis.Sprites = (() => {
  const ART = {
    hero: ['...hhh', '..hhhh', '..hsss', '..skss', '..ssss', '...sss', '.aaaaa', 'saaaaa', 's.aaaa', '..bbbb', '..ppp.', '..ddd.'],
    p1: ['....aa', '..aaaa', '.aaaaa', '.awkaa', '.awkaa', 'aaaaaa', 'aaaddd', 'aaaaaa', 'daaaaa', '.ddddd'],
    p2: ['...aaa', '..aaaa', '.aaaaa', '.akkaa', '.akkaa', '.aaaaa', '.aaadd', 'aaaadd', 'aaaaaa', 'aaaaaa', 'a.aa.a'],
    p3: ['a.....', 'a..aaa', '.aaaaa', '..arra', 'aaaaaa', '..aara', 'aaaaaa', '.adddd', 'a.dddd', 'a..ddd', 'a.....'],
    p4: ['..aaaa', '..arra', '..aaaa', 'aaaaaa', 'aadddd', 'aaddrr', 'aaddrr', 'aadddd', 'a.aaaa', '.aaaa.', '.aaaa.', '.dddd.'],
    p5: ['....dd', 'dddddd', '.aaaaa', '.awkaa', '.aaaaa', '.adrrr', '.adada', '.adada', '.adada', '.adada', '..aaaa'],
    p6: ['...aaa', '..aaaa', '.aaddd', '.aadrd', '.aaddd', '..aaaa', 'waaaaa', 'w.aaaa', 'w.arrr', '.waaaa', '..aaaa', '..dd..'],
    p7: ['a.....', 'aa.aaa', '.aaaaa', '.arkaa', '.aaaaa', '.aaadk', 'daaaaa', 'ddaaww', 'dddaww', 'dd.aww', '..aaaa', '.aa.aa'],
    p8: ['.aa...', '.ar...', '.ar...', '.aaaaa', '.akaaa', '.aaaar', '..dddd', 'dddddd', 'd.dddd', 'a.wwww', '..dddd', '..dd..'],
    p9: ['.....a', '....aa', '...aaa', '...arr', '.aaaaa', '...sks', '...sss', '..wwww', '.aawww', '.aaaww', 'saaaaw', '.aaaaa'],
    p10: ['..dddd', '.dwwww', '.dwaaa', '.dwaka', '.dwaaa', '.dwarr', '.dwaaa', '.dwwww', '..dddd', '....dd', '...ddd', '..dddd']
  };
  const BASE = { k: '#14141f', w: '#f4f6ff', s: '#f0c39a', r: '#ff5a5f', h: '#6b3d1e', p: '#39436b', b: '#c98b2b', d: '#444a5e' };
  const COLOR = {
    hero: { a: '#2f6bff' }, p1: { a: '#56c271', d: '#2f8a4c' }, p2: { a: '#c9d3ff', d: '#6c78b8' }, p3: { a: '#8a5bd1', d: '#5b3696' }, p4: { a: '#a08a72', d: '#6d5a48' },
    p5: { a: '#8e9aa6', d: '#5a6570' }, p6: { a: '#4d7a4a', d: '#1d2b22' }, p7: { a: '#d8553f', d: '#8f2c22' }, p8: { a: '#f1e6ef', d: '#7486a8' }, p9: { a: '#7a3fb0' }, p10: { a: '#39c5d6', d: '#b0893e' }
  };
  function draw(id, label) {
    const c = { ...BASE, ...COLOR[id] };
    const px = ART[id].flatMap((row, y) => [...row, ...[...row].reverse()].map((ch, x) => ch === '.' ? '' : `<rect x="${x}" y="${y + 12 - ART[id].length}" width="1.02" height="1.02" fill="${c[ch]}"/>`)).join('');
    return `<svg class="sprite" viewBox="0 0 12 12" shape-rendering="crispEdges" role="img" aria-label="${label}">${px}</svg>`;
  }
  return { draw, ART, COLOR, BASE };
})();

// Hình pixel viết bằng chữ: mỗi chữ cái là một màu, dấu chấm là trong suốt.
// Hàng trong ART và THINGS là nửa trái, nửa phải được lật đối xứng. Viền tối và mảng sáng tối được thêm tự động.
globalThis.Sprites = (() => {
  const both = r => r + [...r].reverse().join('');
  const HEAD = ['...hhh', '..hhhh', '..hsss', '..skss', '..ssss', '...sss', '.aaaaa', 'saaaaa', 's.aaaa', '..bbbb'].map(both);
  const BACK = ['...hhh', '..hhhh', '..hhhh', '..hhhh', '..hhhh', '...hhh', '.aaaaa', 'saaaaa', 's.aaaa', '..bbbb'].map(both);
  const SIDE = ['...hhhhhh...', '..hhhhhhhh..', '..hhhhssss..', '..hhhsskss..', '..hhssssss..', '....sssss...', '...aaaaaa...', '...aasaaa...', '...aasaaa...', '...bbbbbb...'];
  const LEGS = [['..ppp..ppp..', '..ddd..ddd..'], ['..ppp..ddd..', '..ddd.......'], ['..ddd..ppp..', '.......ddd..']];
  const WALK = [['....pppp....', '....dddd....'], ['...pp..pp...', '..dd....dd..'], ['....pppp....', '....dddd....']];
  const ART = {
    p1: ['....aa', '..aaaa', '.aaaaa', '.awkaa', '.awkaa', 'aaaaaa', 'aaaddd', 'aaaaaa', 'daaaaa', '.ddddd'],
    p2: ['...aaa', '..aaaa', '.aaaaa', '.akkaa', '.akkaa', '.aaaaa', '.aaadd', 'aaaadd', 'aaaaaa', 'aaaaaa', 'a.aa.a'],
    p3: ['a.....', 'a..aaa', '.aaaaa', '..arra', 'aaaaaa', '..aara', 'aaaaaa', '.adddd', 'a.dddd', 'a..ddd', 'a.....'],
    p4: ['..aaaa', '..arra', '..aaaa', 'aaaaaa', 'aadddd', 'aaddrr', 'aaddrr', 'aadddd', 'a.aaaa', '.aaaa.', '.aaaa.', '.dddd.'],
    p5: ['....dd', 'dddddd', '.aaaaa', '.awkaa', '.aaaaa', '.adrrr', '.adada', '.adada', '.adada', '.adada', '..aaaa'],
    p6: ['...aaa', '..aaaa', '.aaddd', '.aadrd', '.aaddd', '..aaaa', 'waaaaa', 'w.aaaa', 'w.arrr', '.waaaa', '..aaaa', '..dd..'],
    p7: ['a.....', 'aa.aaa', '.aaaaa', '.arkaa', '.aaaaa', '.aaadk', 'daaaaa', 'ddaaww', 'dddaww', 'dd.aww', '..aaaa', '.aa.aa'],
    p8: ['.aa...', '.ar...', '.ar...', '.aaaaa', '.akaaa', '.aaaar', '..dddd', 'dddddd', 'd.dddd', 'a.wwww', '..dddd', '..dd..'],
    p9: ['.....a', '....aa', '...aaa', '...arr', '.aaaaa', '...sks', '...sss', '..wwww', '.aawww', '.aaaww', 'saaaaw', '.aaaaa'],
    p10: ['..dddd', '.dwwww', '.dwaaa', '.dwaka', '.dwaaa', '.dwarr', '.dwaaa', '.dwwww', '..dddd', '....dd', '...ddd', '..dddd'],
    bug: ['..k...', '...k.a', '.k.aaa', '..kaad', '.kkaaa', '..kada', '.k.aaa', '....aa']
  };
  const THINGS = {
    tree: ['.....ggg', '...ggggg', '..gglggg', '.ggllggg', '.glggggg', 'ggggggGG', 'gglgggGG', 'gggggGGG', '.gggGGGG', '..GGGGGG', '....GGtt', '......tt', '......tt', '.....ttt'],
    pine: ['.......g', '......gg', '......lg', '.....lgg', '....lggg', '......gg', '.....lgg', '....lggg', '...lgggg', '.....ggG', '....lggG', '...lgggG', '..lggggG', '......tt', '......tt'],
    grave: ['....ssss', '...sssss', '..sLssss', '..sLsssd', '..sLsddd', '..sLsssd', '..sLsssd', '..sLssss', '..ssssss', '.ddddddd'],
    dead: ['..t....t', '...t..tt', '.t..t.tt', '..tt.ttt', '....tttt', '......tt', '......tt', '......tt', '.....ttt', '....tttt'],
    rock: ['......ss', '.....sLs', '.....sLs', '....sLss', '....sLsd', '...sLssd', '..ssLssd', '..sLsssd', '.ssLsssd', '.sssssdd', 'dddddddd'],
    mush: ['....rrrr', '..rrrwwr', '.rrwwrrr', '.rrwwrrr', 'rrrrrrrw', '.....www', '.....www', '....wwww'],
    pillar: ['.sLLLLLL', '..ssssss', '...sLssd', '...sLssd', '...sLssd', '...sLssd', '...sLssd', '...sLssd', '...sLssd', '..ssssss', '.sLLLLLL', '.ddddddd'],
    books: ['tttttttt', 'trrbbwwg', 'trrbbwwg', 'tttttttt', 'tggrrbbw', 'tggrrbbw', 'tttttttt', 'twwggrrb', 'twwggrrb', 'tttttttt'],
    barrel: ['...ttttt', '..tTTTTT', '..tttttt', '..ssssss', '..tOtttt', '..tOtttt', '..ssssss', '..tttttt', '..TTTTTT', '...TTTTT'],
    crate: ['tttttttt', 'tTTTTTTT', 'tTOOtttt', 'tTOtOttt', 'tTOttOtt', 'tTOttttO', 'tTTTTTTT', 'tttttttt'],
    target: ['....wwww', '..wwrrrr', '.wwrrwww', '.wrrwwrr', '.wrrwwrr', '.wwrrwww', '..wwrrrr', '....wwww', '...t....', '..tt....', '..t.....'],
    crystal: ['.......c', '......cC', '......cC', '.....ccC', '..c..ccC', '..cC.ccC', '.ccC.ccC', '.ccC.ccC', '.ccCcccC', '.cccccCC', '..CCCCCC']
  };
  // Biểu tượng của thanh ô đồ
  Object.assign(THINGS, {
    'i-sun': ['.....y', '.y....', '..yyyy', '..yyyy', '.yyyyy', 'yyyyyy', '.yyyyy', '..yyyy', '..yyyy', '.y....', '.....y'],
    'i-cal': ['..s...', 'rrsrrr', 'rrsrrr', 'rrrrrr', 'wwwwww', 'wdwdwd', 'wwwwww', 'wdwdwd', 'wwwwww', 'wdwdwd', 'wwwwww'],
    'i-book': ['bbbbbb', 'bwwwwt', 'bwddwt', 'bwwwwt', 'bwddwt', 'bwwwwt', 'bwddwt', 'bwwwwt', 'bbbbbt'],
    'i-map': ['OOOOOO', 'wwwwww', 'wggwww', 'wggwwr', 'wwwwrr', 'wwwwwr', 'wwbwww', 'wbbbww', 'wwwwww', 'OOOOOO'],
    'i-sword': ['.....L', '....LL', '....LL', '....LL', '....LL', '....LL', '....LL', '..yyyy', '..yyyy', '....tt', '....tt', '....yy'],
    'i-lab': ['LLLLLL', 'sLLLLL', '.sLLLL', '..ssss', '....ss', '....dd', '....dd', '..dddd', '.ddddd', '.ddddd'],
    'i-note': ['tttttt', 'twwwww', 'twdddd', 'twwwww', 'twdddd', 'twwwww', 'twdddd', 'twwwww', 'tttttt'],
    'i-disk': ['bbbbbb', 'bbssss', 'bbssds', 'bbssss', 'bbbbbb', 'bwwwww', 'bwdddd', 'bwwwww', 'bwdddd', 'bbbbbb']
  });
  const BEARD = [...HEAD]; BEARD[4] = '..shhhhhhs..'; BEARD[5] = '...hhhhhh...'; BEARD[6] = '.aaahhhhaaa.';
  const NPC = { sage: BEARD, libr: HEAD, exam: HEAD, smith: BEARD };
  const BASE = { k: '#14141f', w: '#f4f6ff', s: '#f0c39a', r: '#e5484d', h: '#6b3d1e', p: '#39436b', b: '#c98b2b', d: '#444a5e' };
  const WOOD = { g: '#3f9b52', l: '#7ecb6a', G: '#2a6e43', t: '#8a5a35', T: '#5e3a22', O: '#b98250', s: '#8f98a8', L: '#c3cad6', d: '#5a6172', r: '#d1484c', w: '#f1ead6', b: '#3f6fc4', y: '#ffcf4a', c: '#7fe3f0', C: '#3a9fc0' };
  const COLOR = {
    hero: { a: '#2f6bff' }, sage: { a: '#6d3fb0', h: '#e9e9f2', p: '#4d2b80', d: '#4d2b80', b: '#ffcf4a' }, libr: { a: '#2f8a5a', h: '#c2562c', p: '#1f5c3c', d: '#5e3a22', b: '#f1ead6' }, exam: { a: '#b03038', h: '#23232f', p: '#5a5f73', d: '#23232f', b: '#ffcf4a' }, smith: { a: '#c9702b', h: '#8f3b1a', p: '#3b3f4f', d: '#23232f', b: '#8f98a8' }, p1: { a: '#56c271', d: '#2f8a4c' }, p2: { a: '#c9d3ff', d: '#6c78b8' }, p3: { a: '#8a5bd1', d: '#5b3696' }, p4: { a: '#a08a72', d: '#6d5a48' },
    p5: { a: '#8e9aa6', d: '#5a6570' }, p6: { a: '#4d7a4a', d: '#1d2b22' }, p7: { a: '#d8553f', d: '#8f2c22' }, p8: { a: '#f1e6ef', d: '#7486a8' }, p9: { a: '#7a3fb0' }, p10: { a: '#39c5d6', d: '#b0893e' }, bug: { a: '#e5484d', d: '#8f2430' }
  };
  const mix = (hex, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
  function rowsOf(id) {
    const m = /^hero(?:-(down|up|side)(\d))?$/.exec(id);
    if (m) { const f = +(m[2] || 0); return m[1] === 'side' ? [...SIDE, ...WALK[f]] : [...(m[1] === 'up' ? BACK : HEAD), ...LEGS[f]]; }
    if (NPC[id]) return [...NPC[id], ...LEGS[0]];
    return (ART[id] || THINGS[id]).map(both);
  }
  const cache = {};
  // look: '' bình thường, 'flash' trắng (trúng đòn), 'shadow' bóng đen (chưa mở)
  function canvas(id, look = '') {
    const key = id + look;
    if (cache[key]) return cache[key];
    const rows = rowsOf(id), w = rows[0].length, h = rows.length, c = document.createElement('canvas'), g = c.getContext('2d');
    const col = THINGS[id] ? WOOD : { ...BASE, ...COLOR[id.startsWith('hero') ? 'hero' : id] }, on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
    c.width = w + 2; c.height = h + 2;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (on(x, y)) {
        const hex = col[rows[y][x]];
        g.fillStyle = look === 'flash' ? '#fff' : look === 'shadow' ? ('kr'.includes(rows[y][x]) ? '#ffcf4a' : '#2a2648') : !on(x, y - 1) ? mix(hex, 255, .28) : !on(x, y + 1) || !on(x + 1, y) ? mix(hex, 0, .22) : hex;
      } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) g.fillStyle = look === 'shadow' ? '#8a7fc0' : '#17131f';
      else continue;
      g.fillRect(x + 1, y + 1, 1, 1);
    }
    return cache[key] = c;
  }
  const draw = (id, label, look) => `<img class="sprite" alt="${label}" src="${canvas(id, look).toDataURL()}">`;
  return { canvas, draw, ART, THINGS, rowsOf, colors: id => THINGS[id] ? WOOD : { ...BASE, ...COLOR[id.startsWith('hero') ? 'hero' : id] } };
})();

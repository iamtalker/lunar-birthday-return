// 1920~2150년 음력 달력을 짧은 글자로 적어 data.js를 만든다
const { build } = require('./astro.js');
const M = build(1920, 2151).filter(m => m.day >= Date.UTC(1919, 11, 1) / 864e5 && m.day < Date.UTC(2151, 2, 1) / 864e5);
const D = { first: M[0].day, num: M[0].num, big: M.map(m => m.len - 29).join(''), bis: M.map((m, i) => (m.bis ? i : -1)).filter(i => i >= 0),
  close: M.map((m, i) => (m.gap < 1 ? i : -1)).filter(i => i >= 0) }; // 합삭이 자정에서 1분 안쪽이라 하루 틀릴 수 있는 달
require('fs').writeFileSync(__dirname + '/data.js', '// make-data.js가 만든 파일\nconst LUNAR = ' + JSON.stringify(D) + ';\nif (typeof module === "object") module.exports = LUNAR;\n');
console.log(M.length, D.bis.length, D.close.map(i => new Date(M[i].day * 864e5).toISOString().slice(0, 10)));

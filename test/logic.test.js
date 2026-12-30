const test = require('node:test'), assert = require('node:assert'), L = require('../logic.js'), { stats } = require('../stats.js');
const lunar = (y, m, d) => { const r = L.toLunar(L.dayOf(y, m, d)); return `${r.bis ? '윤' : ''}${r.m}.${r.d}`; };
test('알려진 날: 설, 추석, 윤달, 자정 2분 전 합삭', () => {
  for (const [a, want] of [[[2026, 2, 17], '1.1'], [[2025, 1, 29], '1.1'], [[2025, 10, 6], '8.15'], [[2025, 7, 25], '윤6.1'], [[2023, 3, 22], '윤2.1'], [[2017, 2, 26], '2.1'], [[1988, 9, 25], '8.15']]) assert.strictEqual(lunar(...a), want);
});
test('data.js는 직접 계산한 달력과 같다', () => {
  const M = require('../astro.js').build(1920, 2151), by = new Map(M.map(m => [m.day, m]));
  for (const m of L.months) { const a = by.get(m.day); assert.ok(a && a.num === m.num && a.len === m.len && a.bis === m.bis); }
});
test('ICU 음력과는 이미 아는 달에서만 다르다', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', month: 'numeric', day: 'numeric' }), diff = [];
  for (const m of L.months) { if (m.day < L.dayOf(1920, 1, 1) || m.day >= L.dayOf(2101, 1, 1)) continue; const p = Object.fromEntries(f.formatToParts(m.day * 864e5).map(x => [x.type, x.value])); if (p.month !== m.num + (m.bis ? 'bis' : '') || p.day !== '1') diff.push(new Date(m.day * 864e5).toISOString().slice(0, 7)); }
  assert.ok(diff.length <= 4 && diff.every(d => ['2017-02', '2051-08', '2051-11', '2074-08'].includes(d)), diff.join());
});
test('겹치는 해를 찾은 결과가 날마다 음력을 읽은 것과 같다', () => {
  for (let day = L.dayOf(1920, 2, 20); day < L.dayOf(2050, 12, 31); day += 37) {
    const t = new Date(day * 864e5), y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate(), b = L.toLunar(day), want = [];
    for (let n = 1; n <= 100; n++) if (L.real(y + n, m, d)) { const v = L.toLunar(L.dayOf(y + n, m, d)); if (v.m === b.m && v.d === b.d && !v.bis) want.push(n); }
    assert.deepStrictEqual(L.find(y, m, d, 100).hits.map(x => x.n), want);
  }
});
test('페이지에 적은 비율', () => {
  const s = stats(), p = x => +(100 * x / s.n).toFixed(1), sum = (a, b) => Object.entries(s.first).filter(([k]) => +k >= a && +k <= b).reduce((t, [, v]) => t + v, 0);
  assert.deepStrictEqual([p(s.near19.same), p(s.near19.one), p(s.near19.far)], [57.7, 39.5, 2.8]);
  assert.deepStrictEqual([p(sum(11, 11)), p(sum(19, 19)), p(sum(30, 46)), p(sum(57, 95)), p(s.first[0])], [6.5, 57.7, 23.3, 9.8, 2.7]);
});

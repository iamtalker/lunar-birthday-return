// 1930~2000년의 모든 날에 태어난 사람을 100년 동안 따라간다. 윤달과 2월 29일은 뺀다.
const L = require('./logic.js');
const pos = new Map(); for (const x of L.months) if (!x.bis) for (let i = 0; i < x.len; i++) pos.set(x.day + i, x.num * 100 + i + 1);
function stats() {
  const s = { n: 0, at: {}, first: {}, count: {}, near19: { same: 0, one: 0, far: 0 } };
  for (let y = 1930; y <= 2000; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) {
    if (!L.real(y, m, d) || (m === 2 && d === 29)) continue;
    const v = pos.get(L.dayOf(y, m, d)); if (!v) continue; s.n++;
    const h = []; for (let k = 1; k <= 100; k++) if (pos.get(L.dayOf(y + k, m, d)) === v) h.push(k);
    h.forEach(k => s.at[k] = (s.at[k] || 0) + 1); s.first[h[0] || 0] = (s.first[h[0] || 0] || 0) + 1; s.count[h.length] = (s.count[h.length] || 0) + 1;
    const t = L.dayOf(y + 19, m, d); s.near19[pos.get(t) === v ? 'same' : pos.get(t - 1) === v || pos.get(t + 1) === v ? 'one' : 'far']++;
  }
  return s;
}
module.exports = { stats, pos };
if (require.main === module) { const s = stats(); console.log(s); const p = x => (100 * x / s.n).toFixed(1) + '%'; console.log('19년 뒤', p(s.near19.same), p(s.near19.one), p(s.near19.far), '| 0번', p(s.count[0]), '| 첫 만남', Object.entries(s.first).map(([k, v]) => k + ':' + p(v)).join(' '), '| 해마다', Object.entries(s.at).map(([k, v]) => k + ':' + p(v)).join(' ')); }

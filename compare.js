// 직접 계산한 달력과 ICU를 달마다 견준다
const { build } = require('./astro.js');
const f = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', month: 'numeric', day: 'numeric' });
const icu = d => { const p = Object.fromEntries(f.formatToParts(d * 864e5).map(x => [x.type, x.value])); return p.month + '|' + p.day; };
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
const M = build(1920, 2101).filter(m => iso(m.day) >= '1920' && iso(m.day) < '2101');
let bad = 0;
for (const m of M) { const want = m.num + (m.bis ? 'bis' : '') + '|1', got = icu(m.day);
  if (want !== got) { bad++; console.log(iso(m.day), '직접', want, 'ICU', got, '자정까지', m.gap.toFixed(1) + '분', '중기', m.near.toFixed(0) + '분'); } }
console.log('달', M.length, '다름', bad);
console.log('자정에 가까운 합삭', M.filter(m => m.gap < 5).map(m => iso(m.day) + ' ' + m.gap.toFixed(1)).join(', '));

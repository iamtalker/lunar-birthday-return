// 한국천문연구원 음양력 변환의 '특정 음력일 찾기'에 달마다 평달과 윤달을 한 번씩 물어 1920~2050년 초하루를 모두 견준다.
// 답은 work/에 두고 다시 묻지 않으며 레포에는 싣지 않는다.
const fs = require('fs'), { build } = require('./astro.js'), dir = __dirname + '/work';
fs.mkdirSync(dir, { recursive: true });
const get = async (mm, leap) => {
  const f = `${dir}/kasi-${mm}-${leap}.json`;
  if (!fs.existsSync(f)) {
    const r = await fetch('https://astro.kasi.re.kr/life/lunc/between?' + new URLSearchParams({ start_yyyy: 1920, end_yyyy: 2050, mm, dd: '01', isLeap: leap }));
    if (!r.ok) throw Error(mm + ' ' + r.status); const t = await r.text() || '[]'; JSON.parse(t); fs.writeFileSync(f, t);
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
};
(async () => {
  const rows = []; for (const leap of [0, 1]) for (let i = 1; i <= 12; i += 3) rows.push(...(await Promise.all([i, i + 1, i + 2].map(m => get(String(m).padStart(2, '0'), leap)))).flat());
  const mine = build(1918, 2053), by = new Map(mine.map(m => [m.day, m])), iso = d => new Date(d * 864e5).toISOString().slice(0, 10); let bad = 0; const seen = new Set();
  for (const r of rows) {
    const day = Date.UTC(r.SOLC_YYYY, r.SOLC_MM - 1, r.SOLC_DD) / 864e5, m = by.get(day), bis = r.LUNC_LEAP_MM === '윤'; seen.add(day);
    if (!m || m.num !== +r.LUNC_MM || m.bis !== bis || m.len !== +r.LUNC_EN_DD) { bad++; console.log('다름', iso(day), `천문연 ${bis ? '윤' : ''}${r.LUNC_MM}월 ${r.LUNC_EN_DD}일까지`, m ? `계산 ${m.bis ? '윤' : ''}${m.num}월 ${m.len}일까지, 자정까지 ${m.gap.toFixed(1)}분` : '계산에는 초하루가 아님'); }
  }
  const lo = Math.min(...seen), hi = Math.max(...seen), miss = mine.filter(m => m.day >= lo && m.day <= hi && !seen.has(m.day));
  console.log('천문연 달', rows.length, iso(lo), iso(hi), '다름', bad, '계산에만 있는 달', miss.map(m => iso(m.day)));
})();

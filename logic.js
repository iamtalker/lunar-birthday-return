/* 양력 생일과 음력 생일이 같은 날이 되는 해를 찾는다. 날은 1970-01-01부터 센 날수로 다룬다. */
(function (root, make) { if (typeof module === 'object') module.exports = make(require('./data.js')); else root.Lunar = make(LUNAR); })(this, D => {
  const months = []; const bis = new Set(D.bis), close = new Set(D.close);
  { let day = D.first, num = D.num; [...D.big].forEach((b, i) => { if (i && !bis.has(i)) num = num % 12 + 1; const len = 29 + +b; months.push({ day, len, num, bis: bis.has(i), close: close.has(i) || close.has(i + 1) }); day += len; }); }
  const dayOf = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
  const real = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
  function toLunar(day) {
    let a = 0, b = months.length - 1;
    while (a < b) { const c = (a + b + 1) >> 1; if (months[c].day <= day) a = c; else b = c - 1; }
    const m = months[a]; return { m: m.num, d: day - m.day + 1, bis: m.bis, close: m.close };
  }
  /* 해마다 음력 생일(윤달이면 같은 이름의 평달)이 양력 생일에서 며칠 떨어졌는지 센다. 떨어진 날이 0이면 겹친 해다. */
  function find(y, m, d, span) {
    const born = toLunar(dayOf(y, m, d)), years = [];
    for (let n = 1; n <= span; n++) {
      const has = real(y + n, m, d), sun = has ? dayOf(y + n, m, d) : dayOf(y + n, m, 28) + 1;
      let best = null;
      for (const x of months) {
        if (x.num !== born.m || x.bis || born.d > x.len) continue; // 작은달에는 30일이 없다
        const off = x.day + born.d - 1 - sun; if (best === null || Math.abs(off) < Math.abs(best.off)) best = { off, close: x.close };
      }
      const ok = best && Math.abs(best.off) <= 45; // 없는 해(30일)는 비워 둔다
      years.push({ n, year: y + n, off: ok ? best.off : null, hit: !!ok && has && best.off === 0, close: !!ok && best.close });
    }
    return { born, years, hits: years.filter(x => x.hit) };
  }
  return { months, toLunar, dayOf, real, find };
});

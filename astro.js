/* 해와 달의 위치로 한국 음력 달력을 만든다. ICU(브라우저 내장 음력)와 따로 짠 것이라 서로 견줄 수 있다.
 * 합삭: Meeus, Astronomical Algorithms 49장. 해의 황경: 같은 책 25장(오차 약 0.01도, 시각으로 15분 안팎). */
const rad = Math.PI / 180, sin = x => Math.sin(x * rad);
// 지구시와 세계시의 차이(초). Espenak·Meeus 다항식
function deltaT(y) {
  let t;
  if (y < 1941) { t = y - 1920; return 21.2 + .84493 * t - .0761 * t ** 2 + .0020936 * t ** 3; }
  if (y < 1961) { t = y - 1950; return 29.07 + .407 * t - t ** 2 / 233 + t ** 3 / 2547; }
  if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
  if (y < 2005) { t = y - 2000; return 63.86 + .3345 * t - .060374 * t ** 2 + .0017275 * t ** 3 + .000651814 * t ** 4 + .00002373599 * t ** 5; }
  return 69.2 + Math.max(0, y - 2026) * .3; // 앞날은 알 수 없어 천천히 늘어난다고 둔다
}
const yearOf = jd => 2000 + (jd - 2451545) / 365.25;
function newMoon(k) { // 세계시 율리우스일
  const T = k / 1236.85, E = 1 - .002516 * T - .0000074 * T * T;
  const J = 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .00000015 * T ** 3 + .00000000073 * T ** 4;
  const M = 2.5534 + 29.1053567 * k - .0000014 * T * T - .00000011 * T ** 3;
  const m = 201.5643 + 385.81693528 * k + .0107582 * T * T + .00001238 * T ** 3 - .000000058 * T ** 4;
  const F = 160.7108 + 390.67050284 * k - .0016118 * T * T - .00000227 * T ** 3 + .000000011 * T ** 4;
  const O = 124.7746 - 1.56375588 * k + .0020672 * T * T + .00000215 * T ** 3;
  let c = -.4072 * sin(m) + .17241 * E * sin(M) + .01608 * sin(2 * m) + .01039 * sin(2 * F) + .00739 * E * sin(m - M) - .00514 * E * sin(m + M)
    + .00208 * E * E * sin(2 * M) - .00111 * sin(m - 2 * F) - .00057 * sin(m + 2 * F) + .00056 * E * sin(2 * m + M) - .00042 * sin(3 * m)
    + .00042 * E * sin(M + 2 * F) + .00038 * E * sin(M - 2 * F) - .00024 * E * sin(2 * m - M) - .00017 * sin(O) - .00007 * sin(m + 2 * M)
    + .00004 * sin(2 * m - 2 * F) + .00004 * sin(3 * M) + .00003 * sin(m + M - 2 * F) + .00003 * sin(2 * m + 2 * F) - .00003 * sin(m + M + 2 * F)
    + .00003 * sin(m - M + 2 * F) - .00002 * sin(m - M - 2 * F) - .00002 * sin(3 * m + M) + .00002 * sin(4 * m);
  for (const [a, b, w] of [[299.77, .107408, 325], [251.88, .016321, 165], [251.83, 26.651886, 164], [349.42, 36.412478, 126], [84.66, 18.206239, 110], [141.74, 53.303771, 62],
    [207.14, 2.453732, 60], [154.84, 7.30686, 56], [34.52, 27.261239, 47], [207.19, .121824, 42], [291.34, 1.844379, 40], [161.72, 24.198154, 37], [239.56, 25.513099, 35], [331.55, 3.592518, 23]])
    c += w * 1e-6 * sin(a + b * k - (a === 299.77 ? .009173 * T * T : 0));
  return J + c - deltaT(yearOf(J)) / 86400;
}
function sunLon(jd) {
  const T = (jd + deltaT(yearOf(jd)) / 86400 - 2451545) / 36525, L = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = 357.52911 + 35999.05029 * T - .0001537 * T * T;
  const C = (1.914602 - .004817 * T - .000014 * T * T) * sin(M) + (.019993 - .000101 * T) * sin(2 * M) + .000289 * sin(3 * M);
  return (((L + C - .00569 - .00478 * sin(125.04 - 1934.136 * T)) % 360) + 360) % 360;
}
// 한국 표준시. 1954-03-21부터 1961-08-09까지는 8시간 30분
const zone = jd => (jd >= 2434822.5 && jd < 2437520.5 ? 8.5 : 9) / 24;
const dayNo = jd => Math.floor(jd + .5 + zone(jd)) - 2440588; // 1970-01-01부터 센 날수
const midnightGap = jd => { const f = (jd + .5 + zone(jd)) % 1; return Math.min(f, 1 - f) * 1440; }; // 자정까지 남은 분
const lonAt = day => { const j = day + 2440587.5; return sunLon(j - zone(j)); }; // 그날 0시의 황경

function build(y0, y1) {
  const moons = []; // 합삭 날
  for (let k = Math.floor((y0 - 2001) * 12.3685); k < (y1 - 1998) * 12.3685; k++) { const j = newMoon(k); moons.push({ day: dayNo(j), gap: midnightGap(j) }); }
  const M = moons.slice(0, -1).map((m, i) => {
    const a = lonAt(m.day), b = lonAt(moons[i + 1].day), qa = Math.floor(a / 30), qb = Math.floor(b / 30);
    // near: 중기가 달의 경계 자정에서 얼마나 떨어졌는지(분)
    const near = Math.min(...[a, b].map(x => { const r = ((x % 30) + 30) % 30; return Math.min(r, 30 - r) / 360 * 365.2422 * 1440; }));
    return { ...m, len: moons[i + 1].day - m.day, has: qa !== qb, solstice: qa !== qb && [...Array((qb - qa + 12) % 12)].some((_, n) => (qa + 1 + n) % 12 === 9), near };
  });
  const s = M.map((m, i) => (m.solstice ? i : -1)).filter(i => i >= 0);
  for (let n = 0; n + 1 < s.length; n++) {
    let num = 11, leap = s[n + 1] - s[n] === 13;
    for (let i = s[n]; i < s[n + 1]; i++) {
      if (i > s[n]) { if (leap && !M[i].has) { M[i].bis = true; leap = false; } else num = num % 12 + 1; }
      M[i].num = num; M[i].bis = !!M[i].bis;
    }
  }
  return M.filter(m => m.num);
}
module.exports = { build, newMoon, sunLon };

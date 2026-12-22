const { transform, principal, rosette } = require("./mechanics.js");
let failed = 0;
function check(name, got, want) {
  const ok = Math.abs(got - want) < 0.002;
  if (!ok) failed++;
  console.log(ok ? "PASS" : "FAIL", name, got.toFixed(3), "expected", want);
}
for (const [n, i, w] of [["S1", [80, 20, 40, 30], [100, 0, 26.565, 50, 99.641, -5.981]],
                         ["S2", [-40, 60, -30, 45], [68.31, -48.31, -74.518, 58.31, -20, 50]]]) {
  const p = principal(...i), t = transform(...i);
  [p.s1, p.s2, p.tp1, p.R, t.sn, t.tn].forEach((v, k) =>
    check(n + " " + ["s1", "s2", "tp", "tmax", "sn", "tn"][k], v, w[k]));
}
for (const [type, i, w] of [["rect", [600, 500, -200], [600, -200, 600, 700, -300, 18.435, 134.066, -19.78]],
                            ["delta", [500, 400, -300], [500, -100, 808.29, 703.322, -303.322, 26.707, 134.577, -20.291]]]) {
  const r = rosette(type, ...i, 200, 0.3);
  ["ex", "ey", "gxy", "e1", "e2", "tp1", "s1", "s2"].forEach((key, k) => check(type + " " + key, r[key], w[k]));
}
process.exit(failed ? 1 : 0);

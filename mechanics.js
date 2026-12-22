// Pure maths, no page code. Angles: degrees, anticlockwise from +x.
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;

// Normal and shear stress on the plane whose NORMAL is at theta.
function transform(sx, sy, txy, theta) {
  const avg = (sx + sy) / 2, half = (sx - sy) / 2;
  const c = Math.cos(rad(2 * theta)), s = Math.sin(rad(2 * theta));
  return { sn: avg + half * c + txy * s, tn: -half * s + txy * c };
}

// Mohr's circle: centre = avg, radius = R.
function principal(sx, sy, txy) {
  const avg = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, txy);
  const tp = deg(Math.atan2(txy, (sx - sy) / 2)) / 2; // direction of s1
  return { avg, R, s1: avg + R, s2: avg - R, tp1: tp, tp2: tp + 90,
           ts: tp - 45,                 // plane with shear = +R
           isotropic: R < 1e-9,         // every direction is principal
           absShear: Math.max(2 * R, Math.abs(avg + R), Math.abs(avg - R)) / 2 };
}

// Strains in microstrain, E in GPa, stresses in MPa.
function rosette(type, a, b, c, E, nu) {
  let ex, ey, gxy;
  if (type === "rect") {          // gauges at 0, 45, 90
    ex = a; ey = c; gxy = 2 * b - a - c;
  } else {                        // gauges at 0, 60, 120
    ex = a; ey = (2 * b + 2 * c - a) / 3; gxy = 2 * (b - c) / Math.sqrt(3);
  }
  const p = principal(ex, ey, gxy / 2);   // tensor shear = gamma / 2
  const k = E / (1 - nu * nu) * 1e-3;     // GPa x microstrain -> MPa
  const G = E / (2 * (1 + nu));
  return { ex, ey, gxy, e1: p.s1, e2: p.s2, tp1: p.tp1, isotropic: p.isotropic,
    e3: -nu / (1 - nu) * (ex + ey),       // out-of-plane strain
    s1: k * (p.s1 + nu * p.s2), s2: k * (p.s2 + nu * p.s1),
    sx: k * (ex + nu * ey), sy: k * (ey + nu * ex), txy: G * gxy * 1e-3 };
}
if (typeof module !== "undefined") module.exports = { transform, principal, rosette };

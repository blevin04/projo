const $ = id => document.getElementById(id);
const f = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3);
const num = id => $(id).value.trim() === "" ? NaN : Number($(id).value);
const table = rows => rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
const line = (x1, y1, x2, y2, cls, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" ${extra}/>`;
const text = (x, y, s, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

let view; // circle geometry, needed for dragging

function drawMohr(sx, sy, txy, th, p, t) {
  const span = Math.max(p.R, Math.abs(p.avg) * 0.1, 1);
  const k = 120 / span, cx = 180, cy = 170;
  const X = s => cx + (s - p.avg) * k, Y = tau => cy + tau * k; // +tau is DOWN
  view = { cx, cy, tp: p.tp1 };
  const dot = (s, tau, cls, label) =>
    `<circle cx="${X(s)}" cy="${Y(tau)}" r="5" class="${cls}"/>` + text(X(s), Y(tau) - 9, label);
  const zero = Math.max(10, Math.min(350, X(0)));
  $("mohr").innerHTML =
    line(5, cy, 355, cy, "axis") + line(zero, 15, zero, 325, "axis") +
    text(352, cy - 6, "σ (MPa)", "end") + text(zero + 4, 335, "+τ (MPa)", "start") +
    `<circle cx="${cx}" cy="${cy}" r="${p.R * k}" class="ring"/>` +
    line(X(sx), Y(txy), X(sy), Y(-txy), "ref") +
    line(cx, cy, X(t.sn), Y(t.tn), "sel") +
    dot(sx, txy, "ref", "X") + dot(sy, -txy, "ref", "Y") +
    dot(p.s1, 0, "pr", "σ1") + dot(p.s2, 0, "pr", "σ2") +
    dot(t.sn, t.tn, "selDot", `2θ = ${f(2 * th)}°`);
}

function drawElement(sx, sy, txy, th) {
  const c = 180, h = 65;
  // (u,v) in element axes -> rotate anticlockwise by a -> screen (y points down)
  const pt = (a, u, v) => {
    const r = a * Math.PI / 180;
    return [c + u * Math.cos(r) - v * Math.sin(r), c - (u * Math.sin(r) + v * Math.cos(r))];
  };
  const arrow = (a, u1, v1, u2, v2, cls) =>
    line(...pt(a, u1, v1), ...pt(a, u2, v2), cls, 'marker-end="url(#head)"');
  const corners = [[h, h], [-h, h], [-h, -h], [h, -h]].map(q => pt(th, ...q).join()).join(" ");
  let out = `<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6"
    markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
    <polygon points="${corners}" class="ring"/>` +
    line(20, c, 345, c, "axis") + text(350, c - 5, "x", "end") +
    line(...pt(th, 0, 0), ...pt(th, 150, 0), "ref") + text(...pt(th, 162, 0), "n");
  for (let i = 0; i < 4; i++) {            // same formula on all four faces
    const a = th + 90 * i, s = transform(sx, sy, txy, a);
    if (Math.abs(s.sn) > 1e-6) {
      const [from, to] = s.sn > 0 ? [h + 5, h + 55] : [h + 55, h + 5]; // tension points out
      out += arrow(a, from, 0, to, 0, "normal");
    }
    if (Math.abs(s.tn) > 1e-6) {
      const d = Math.sign(s.tn) * 40;
      out += arrow(a, h + 9, -d, h + 9, d, "shear");
    }
  }
  $("element").innerHTML = out + text(8, 350, `θ = ${f(th)}° anticlockwise from x`, "start");
}

function update() {
  const [sx, sy, txy, th] = ["sx", "sy", "txy", "th"].map(num);
  if (![sx, sy, txy, th].every(Number.isFinite)) {
    $("out").innerHTML = table([["Input needed", "Enter a number in every box"]]);
    $("mohr").innerHTML = $("element").innerHTML = "";
    return;
  }
  $("slider").value = th;
  const p = principal(sx, sy, txy), t = transform(sx, sy, txy, th);
  const dir = a => p.isotropic ? "any direction" : `θ = ${f(a)}°`;
  $("out").innerHTML = table([
    ["σ1", `${f(p.s1)} MPa, ${dir(p.tp1)}`],
    ["σ2", `${f(p.s2)} MPa, ${dir(p.tp2)}`],
    ["Max in-plane shear", `${f(p.R)} MPa, ${dir(p.ts)} (σ there ${f(p.avg)})`],
    ["Absolute max shear (σ3 = 0)", `${f(p.absShear)} MPa`],
    ["σn on selected plane", `${f(t.sn)} MPa`],
    ["τnt on selected plane", `${f(t.tn)} MPa`]]);
  drawMohr(sx, sy, txy, th, p, t);
  drawElement(sx, sy, txy, th);
}

function updateRosette() {
  const [a, b, c, E, nu] = ["ea", "eb", "ec", "E", "nu"].map(num);
  const type = $("type").value;
  $("angles").textContent = type === "rect" ? "a = 0°, b = 45°, c = 90°" : "a = 0°, b = 60°, c = 120°";
  if (![a, b, c, E, nu].every(Number.isFinite) || E <= 0 || nu <= -1 || nu >= 0.5) {
    $("rout").innerHTML = table([["Check inputs", "Fill every box, with E > 0 and −1 < ν < 0.5"]]);
    return null;
  }
  const r = rosette(type, a, b, c, E, nu);
  const dir = d => r.isotropic ? "any direction" : `θ = ${f(d)}°`;
  $("rout").innerHTML = table([
    ["εx, εy (µε)", `${f(r.ex)}, ${f(r.ey)}`], ["γxy (µrad)", f(r.gxy)],
    ["ε1 (µε)", `${f(r.e1)}, ${dir(r.tp1)}`], ["ε2 (µε)", `${f(r.e2)}, ${dir(r.tp1 + 90)}`],
    ["ε3 out of plane (µε)", f(r.e3)],
    ["σ1, σ2 (MPa)", `${f(r.s1)}, ${f(r.s2)}`],
    ["σx, σy, τxy (MPa)", `${f(r.sx)}, ${f(r.sy)}, ${f(r.txy)}`]]);
  return r;
}

$("stress").addEventListener("input", e => {
  if (e.target.id === "slider") $("th").value = e.target.value;
  update();
});
$("strain").addEventListener("input", updateRosette);

// Drag on Mohr's circle: screen angle is 2(theta - theta_p)
let dragging = false;
$("mohr").addEventListener("pointerdown", e => { dragging = true; $("mohr").setPointerCapture(e.pointerId); drag(e); });
$("mohr").addEventListener("pointermove", e => dragging && drag(e));
$("mohr").addEventListener("pointerup", () => dragging = false);
$("mohr").addEventListener("pointercancel", () => dragging = false);
function drag(e) {
  if (!view) return;
  const b = $("mohr").getBoundingClientRect();
  const x = (e.clientX - b.left) * 360 / b.width, y = (e.clientY - b.top) * 360 / b.width;
  let th = view.tp + Math.atan2(view.cy - y, x - view.cx) * 90 / Math.PI;
  th = ((th + 90) % 180 + 180) % 180 - 90;   // keep within -90..90
  $("th").value = th.toFixed(1);
  update();
}

$("send").addEventListener("click", () => {
  const r = updateRosette();
  if (!r) return;
  [["sx", r.sx], ["sy", r.sy], ["txy", r.txy]].forEach(([id, v]) => $(id).value = v.toFixed(3));
  update();
  $("stress").scrollIntoView();
});
update(); updateRosette();

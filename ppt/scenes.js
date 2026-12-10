// LATAR per adegan (JPG 110% lebar utk geser kamera via Morph) + lapisan depan (PNG) + atmosfer.
/* global el, C, OUT, O3, star5, sparkle, f1, rnd, A, rumahBolon, finish */
const DEFS = document.querySelector("#stage defs");
function grad(id, type, stops, attrs = {}) {
  if (document.getElementById(id)) return `url(#${id})`;
  const g = el(type === "r" ? "radialGradient" : "linearGradient", { id, ...attrs }, DEFS);
  stops.forEach(([o, c, op = 1]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": op }, g));
  return `url(#${id})`;
}
const BW = 2112, BH = 1188; // latar 110%

function skyTone(g, tone, w = BW, h = BH) {
  const tones = {
    navy: [[0, "#4d6684"], [0.35, "#3a5270"], [0.72, "#1d3340"], [1, "#081c11"]],
    deep: [[0, "#2c4466"], [0.4, "#1c2f4c"], [0.78, "#0f1d30"], [1, "#050d14"]],
    heaven: [[0, "#6d86a6"], [0.3, "#4a6488"], [0.7, "#263f5c"], [1, "#0c1d24"]],
    dawn: [[0, "#3f5878"], [0.5, "#2a4260"], [1, "#0c1b22"]],
  };
  el("rect", { x: 0, y: 0, width: w, height: h, fill: grad("sky_" + tone, "r", tones[tone], { cx: "50%", cy: tone === "heaven" ? "18%" : "40%", r: "75%" }) }, g);
  if (tone === "dawn") el("ellipse", { cx: w / 2, cy: h * 0.86, rx: w * 0.62, ry: h * 0.34, fill: grad("dawnGlow", "r", [[0, "#f6c46a", 0.75], [0.45, "#d8952e", 0.32], [1, "#d8952e", 0]]) }, g);
  if (tone === "heaven") el("ellipse", { cx: w / 2, cy: -40, rx: w * 0.5, ry: h * 0.55, fill: grad("heavGlow", "r", [[0, "#fff0b8", 0.55], [0.5, "#f4c14f", 0.18], [1, "#f4c14f", 0]]) }, g);
}
function starDots(g, n, w, h, yMax, op = 0.6) {
  const dd = el("g", { opacity: op }, g);
  for (let k = 0; k < n; k++) {
    const x = rnd() * w, y = 30 + rnd() * (yMax - 30), t = rnd();
    if (t < 0.6) el("circle", { cx: x, cy: y, r: 1.2 + rnd() * 2.2, fill: rnd() < 0.4 ? C.goldLight : "#dfeaf3" }, dd);
    else if (t < 0.85) el("path", { d: sparkle(4 + rnd() * 6), transform: `translate(${f1(x)} ${f1(y)})`, fill: rnd() < 0.5 ? C.gold : "#e9f2f8", opacity: 0.8 }, dd);
    else el("path", { d: `M${f1(x)} ${f1(y)} q10 -10 20 0 t20 0`, stroke: "#6f88a6", "stroke-width": 3, fill: "none", "stroke-linecap": "round", opacity: 0.5 }, dd);
  }
}
const wave = (x, a) => a.reduce((s, [amp, per, ph]) => s + amp * Math.sin(x / per + ph), 0);
function ridge(g, base, amps, fill, stroke = "#0e2129", w = BW, h = BH) {
  let d = `M-20 ${h + 20} L-20 ${f1(base + wave(-20, amps))}`;
  for (let x = -20; x <= w + 20; x += 10) d += ` L${x} ${f1(base + wave(x, amps))}`;
  el("path", { d: d + ` L${w + 20} ${h + 20} Z`, fill, stroke, "stroke-width": 3.5, "stroke-linejoin": "round" }, g);
  return (x) => base + wave(x, amps);
}
function pineSil(g, x, y, hh, col = C.sil) {
  el("path", { d: `M${x} ${y - hh} L${x + hh * 0.3} ${y - hh * 0.5} L${x + hh * 0.18} ${y - hh * 0.5} L${x + hh * 0.4} ${y} L${x - hh * 0.4} ${y} L${x - hh * 0.18} ${y - hh * 0.5} L${x - hh * 0.3} ${y - hh * 0.5} Z`, fill: col }, g);
  el("path", { d: `M${x - hh * 0.08} ${y - hh * 0.92} L${x} ${y - hh} L${x + hh * 0.08} ${y - hh * 0.92}`, stroke: "#cfe0ea", "stroke-width": 3, fill: "none", opacity: 0.7 }, g);
}
function vignette(g, w = BW, h = BH) {
  el("rect", { x: 0, y: 0, width: w, height: h, fill: "url(#vig)" }, g);
  el("rect", { x: 0, y: 0, width: w, height: h, filter: "url(#paper)" }, g);
}
function houseSil(g, x, y, w, h, roof, col, win = true) {
  el("rect", { x: x - w / 2, y: y - h, width: w, height: h, fill: col }, g);
  if (roof === "flat") el("rect", { x: x - w / 2 - 4, y: y - h - 8, width: w + 8, height: 10, fill: col }, g);
  else if (roof === "dome") el("path", { d: `M${x - w * 0.35} ${y - h} A${w * 0.35} ${w * 0.35} 0 0 1 ${x + w * 0.35} ${y - h} Z`, fill: col }, g);
  else el("path", { d: `M${x - w / 2 - 8} ${y - h} L${x} ${y - h - w * 0.45} L${x + w / 2 + 8} ${y - h} Z`, fill: col }, g);
  if (win) {
    const n = Math.max(1, Math.floor(w / 30));
    for (let k = 0; k < n; k++) if (rnd() < 0.75) el("rect", { x: x - w / 2 + 10 + k * ((w - 20) / n), y: y - h * 0.62, width: 9, height: 12, rx: 2, fill: C.gold, opacity: 0.9 }, g);
  }
}

// ---------- latar lagu ----------
A("bgA", [0, 0, BW, BH], (g) => { // desa & gereja
  skyTone(g, "navy"); starDots(g, 90, BW, 820);
  const fy = ridge(g, 920, [[18, 230, 0], [10, 90, 1]], C.hill);
  [70, 120, 380, 430, 760, 1060, 1110, 1430, 1480, 1700, 1990, 2040].forEach((x, i) => pineSil(g, x, fy(x) + 4, 44 + (i % 3) * 12));
  [[250, 0.36], [610, 0.3], [1260, 0.34], [1880, 0.38]].forEach(([x, s]) => rumahBolon(g, x, fy(x) + 6, s, false));
  vignette(g);
}, { jpg: true });
A("bgB", [0, 0, BW, BH], (g) => { // pegunungan
  skyTone(g, "navy"); starDots(g, 90, BW, 640);
  let mid = 0;
  const mtn = (base, peaks, col, cap) => {
    const hAt = (x) => Math.max(0, ...peaks.map(([px, hg, w]) => hg * Math.max(0, 1 - Math.abs(x - px) / w)));
    const top = (x) => base - hAt(x);
    let d = `M-20 ${BH} L-20 ${f1(top(-20))}`;
    for (let x = -20; x <= BW + 20; x += 6) d += ` L${x} ${f1(top(x))}`;
    d += ` L${BW + 20} ${BH} Z`;
    const id = "mclip" + (mid++);
    const cp = el("clipPath", { id }, DEFS); el("path", { d }, cp);
    el("path", { d, fill: col }, g);
    const cg = el("g", { "clip-path": `url(#${id})` }, g);
    peaks.forEach(([px, hg, w]) => {
      const y0 = base - hg, yc = base - hg * 0.68;
      let c = `M${px - w} ${yc}`;
      for (let k = 0; k <= 12; k++) { const x = px - w * 0.4 + (w * 0.8 * k) / 12; c += ` L${f1(x)} ${f1(yc + (k % 2 ? 22 : 0) + 8 * Math.sin(k))}`; }
      el("path", { d: c + ` L${px + w} ${yc} L${px + w} ${y0 - 20} L${px - w} ${y0 - 20} Z`, fill: cap, stroke: "#0e2129", "stroke-width": 3 }, cg);
    });
    el("path", { d, fill: "none", stroke: "#0e2129", "stroke-width": 4, "stroke-linejoin": "round" }, g);
  };
  mtn(900, [[260, 330, 300], [760, 420, 360], [1300, 300, 300], [1800, 380, 340]], "#2a4a63", "#dbe9f3");
  mtn(980, [[520, 300, 340], [1080, 360, 380], [1600, 260, 300], [2060, 300, 300]], "#1d3a4c", "#eef5fa");
  const fy = ridge(g, 1010, [[14, 200, 1], [8, 80, 2]], C.hill);
  [140, 330, 900, 1250, 1900, 1990].forEach((x, i) => pineSil(g, x, fy(x) + 4, 46 + (i % 3) * 14));
  vignette(g);
}, { jpg: true });
A("bgC", [0, 0, BW, BH], (g) => { // kampung Batak
  skyTone(g, "navy"); starDots(g, 90, BW, 800);
  const fy = ridge(g, 930, [[20, 260, 0.5], [9, 100, 2]], C.hill);
  [[200, 0.46, C.brown], [560, 0.4, C.brown], [1000, 0.5, C.brown], [1440, 0.42, C.brown], [1860, 0.46, C.brown]].forEach(([x, s]) => rumahBolon(g, x, fy(x) + 8, s, true));
  [60, 380, 780, 1220, 1650, 2060].forEach((x, i) => pineSil(g, x, fy(x) + 4, 50 + (i % 3) * 10));
  vignette(g);
}, { jpg: true });
A("bgD", [0, 0, BW, BH], (g) => { // kota Betlehem
  skyTone(g, "navy"); starDots(g, 100, BW, 780);
  const fy = ridge(g, 900, [[26, 300, 1], [10, 110, 0]], "#1e3c48");
  const col = "#13303a";
  let x = 120;
  while (x < BW - 80) {
    const w = 50 + rnd() * 70, h = 50 + rnd() * 70, t = rnd();
    houseSil(g, x, fy(x) + 6, w, h, t < 0.6 ? "flat" : t < 0.85 ? "dome" : "pitch", col);
    x += w + 10 + rnd() * 60;
  }
  ridge(g, 990, [[12, 240, 2], [6, 90, 1]], C.hill);
  vignette(g);
}, { jpg: true });
A("bgE", [0, 0, BW, BH], (g) => { // Malam Kudus: hening, bertabur bintang
  skyTone(g, "deep");
  // bima sakti lembut
  el("path", { d: `M-100 760 C 500 380 1400 260 2300 -60`, stroke: "#9fb7d6", "stroke-width": 240, fill: "none", opacity: 0.09, filter: "url(#bigGlow)" }, g);
  el("path", { d: `M-100 760 C 500 380 1400 260 2300 -60`, stroke: "#dbe9f3", "stroke-width": 90, fill: "none", opacity: 0.07, filter: "url(#bigGlow)" }, g);
  starDots(g, 220, BW, 900, 0.75);
  const fy = ridge(g, 960, [[12, 300, 1], [6, 120, 0]], "#122837", "#08141c");
  // Betlehem kecil di cakrawala dgn cahaya hangat
  el("ellipse", { cx: 1500, cy: fy(1500) - 10, rx: 260, ry: 70, fill: "#f4c14f", opacity: 0.22, filter: "url(#bigGlow)" }, g);
  let x = 1340;
  while (x < 1680) { const w = 26 + rnd() * 30, h = 22 + rnd() * 30; houseSil(g, x, fy(x) + 4, w, h, rnd() < 0.7 ? "flat" : "dome", "#0c1f29"); x += w + 6; }
  [180, 420, 820, 1100, 1900, 2020].forEach((xx, i) => pineSil(g, xx, fy(xx) + 4, 40 + (i % 3) * 12, "#0b1d26"));
  vignette(g);
}, { jpg: true });
A("bgF", [0, 0, BW, BH], (g) => { // surga: awan & cahaya
  skyTone(g, "heaven"); starDots(g, 70, BW, 700, 0.5);
  for (let k = 0; k < 9; k++) {
    const a = -60 + k * 15;
    el("path", { d: `M${BW / 2} -60 L${BW / 2 + 1400 * Math.sin((a - 4) * Math.PI / 180)} ${1400 * Math.cos((a - 4) * Math.PI / 180)} L${BW / 2 + 1400 * Math.sin((a + 4) * Math.PI / 180)} ${1400 * Math.cos((a + 4) * Math.PI / 180)} Z`, fill: "#fff0b8", opacity: 0.05 }, g);
  }
  const cloud = (cx, cy, s, col, op) => {
    const cg = el("g", { transform: `translate(${cx} ${cy}) scale(${s})`, opacity: op }, g);
    const cc = [[-120, 10, 70], [-50, -30, 90], [40, -20, 80], [110, 10, 60], [0, 20, 80]];
    cc.forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r: r + 2, fill: "#0e2129" }, cg));
    el("rect", { x: -182, y: 20, width: 364, height: 72, fill: "#0e2129" }, cg);
    cc.forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r: r - 1.5, fill: col }, cg));
    el("rect", { x: -178, y: 22, width: 356, height: 80, fill: col }, cg);
  };
  [[200, 880, 1.6], [700, 940, 1.9], [1300, 900, 1.7], [1850, 930, 1.8], [2050, 860, 1.2]].forEach(([x, y, s]) => cloud(x, y, s, "#9db6cf", 1));
  ridge(g, 1030, [[16, 210, 0], [8, 90, 1]], "#c6d9e6", "#5d7891");
  vignette(g);
}, { jpg: true });
A("bgG", [0, 0, BW, BH], (g) => { skyTone(g, "navy"); starDots(g, 160, BW, 1000, 0.7); vignette(g); }, { jpg: true });
A("bgH", [0, 0, BW, BH], (g) => { // alun-alun kota hangat
  skyTone(g, "navy"); starDots(g, 80, BW, 700);
  const fy = ridge(g, 940, [[8, 300, 0], [4, 100, 1]], "#1b3640");
  let x = 60;
  const cols = ["#24414e", "#1e3a46", "#2a4856"];
  while (x < BW) {
    const w = 110 + rnd() * 90, h = 120 + rnd() * 110;
    const hx = x + w / 2, y = fy(hx) + 4;
    el("rect", { x, y: y - h, width: w, height: h, fill: cols[Math.floor(rnd() * 3)], stroke: "#0e2129", "stroke-width": 3 }, g);
    el("path", { d: `M${x - 10} ${y - h} L${hx} ${y - h - w * 0.4} L${x + w + 10} ${y - h} Z`, fill: "#16303b", stroke: "#0e2129", "stroke-width": 3 }, g);
    el("path", { d: `M${x - 6} ${y - h - 2} L${hx} ${y - h - w * 0.4 + 6} L${x + w + 6} ${y - h - 2} L${x + w - 10} ${y - h + 8} L${hx} ${y - h - w * 0.4 + 20} L${x + 10} ${y - h + 8} Z`, fill: C.snow, opacity: 0.85 }, g);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) el("rect", { x: x + w * 0.2 + c * w * 0.38, y: y - h + 30 + r * 50, width: w * 0.2, height: 30, rx: 4, fill: rnd() < 0.8 ? C.gold : "#3a5068", stroke: "#0e2129", "stroke-width": 2.5 }, g);
    x += w + 20 + rnd() * 30;
  }
  vignette(g);
}, { jpg: true });
A("bgVerse", [0, 0, BW, BH], (g) => { // fajar: "Bangkitlah, menjadi teranglah"
  skyTone(g, "dawn"); starDots(g, 70, BW, 520, 0.5);
  ridge(g, 880, [[30, 260, 0], [14, 110, 2]], "#2c4656", "#0e2129");
  const fy = ridge(g, 960, [[24, 330, 1.4], [10, 120, 0]], "#223a48", "#0e2129");
  let x = 1500; while (x < 1900) { const w = 30 + rnd() * 40; houseSil(g, x, fy(x) + 4, w, 26 + rnd() * 34, rnd() < 0.6 ? "flat" : "dome", "#172c37"); x += w + 8; }
  vignette(g);
}, { jpg: true });
A("bgStage", [0, 0, 1920, 1080], (g) => { // panggung teater
  el("rect", { x: 0, y: 0, width: 1920, height: 1080, fill: grad("stageWall", "r", [[0, "#2f4a6c"], [0.6, "#182c45"], [1, "#081320"]], { cx: "50%", cy: "38%", r: "70%" }) }, g);
  starDots(g, 60, 1920, 760, 0.35);
  // lantai kayu
  el("path", { d: "M0 900 H1920 V1080 H0 Z", fill: "#3b2a1c", stroke: "#0e2129", "stroke-width": 4 }, g);
  for (let k = 0; k < 14; k++) el("path", { d: `M${960 + (k - 7) * 60} 900 L${960 + (k - 7) * 220} 1080`, stroke: "#2a1d13", "stroke-width": 4 }, g);
  el("path", { d: "M0 900 H1920", stroke: C.gold2, "stroke-width": 6 }, g);
  el("ellipse", { cx: 960, cy: 960, rx: 520, ry: 80, fill: "#fff0b8", opacity: 0.16, filter: "url(#bigGlow)" }, g);
  vignette(g, 1920, 1080);
}, { jpg: true });

// ---------- lapisan depan (PNG, 120% lebar) ----------
const FW = 2304;
A("fgSnow", [0, 0, FW, 300], (g) => {
  const y = (x) => 120 + wave(x, [[16, 300, 2], [9, 120, 0]]);
  let d = `M-20 320 L-20 ${f1(y(-20))}`; for (let x = -20; x <= FW + 20; x += 10) d += ` L${x} ${f1(y(x))}`;
  el("path", { d: d + ` L${FW + 20} 320 Z`, fill: C.ice, ...OUT }, g);
  for (let k = 0; k < 24; k++) { const sx = 40 + rnd() * (FW - 80), sy = y(sx) + 30 + rnd() * 130; el("path", { d: `M${f1(sx)} ${f1(sy)} q8 -5 16 0`, stroke: "#a9c3d6", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, g); }
}, { scale: 0.5 });
A("fgSnowHigh", [0, 0, FW, 380], (g) => {
  const y = (x) => 150 + wave(x, [[30, 260, 0.6], [12, 110, 1]]);
  let d = `M-20 400 L-20 ${f1(y(-20))}`; for (let x = -20; x <= FW + 20; x += 10) d += ` L${x} ${f1(y(x))}`;
  el("path", { d: d + ` L${FW + 20} 400 Z`, fill: C.ice, ...OUT }, g);
  for (let k = 0; k < 24; k++) { const sx = 40 + rnd() * (FW - 80), sy = y(sx) + 30 + rnd() * 160; el("path", { d: `M${f1(sx)} ${f1(sy)} q8 -5 16 0`, stroke: "#a9c3d6", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, g); }
}, { scale: 0.5 });
// jalan setapak gunung naik ke kanan
A("fgMountain", [0, 0, FW, 520], (g) => {
  const y = (x) => 430 - x * 0.12 + wave(x, [[14, 140, 0]]);
  let d = `M-20 540 L-20 ${f1(y(-20))}`; for (let x = -20; x <= FW + 20; x += 10) d += ` L${x} ${f1(y(x))}`;
  el("path", { d: d + ` L${FW + 20} 540 Z`, fill: C.ice, ...OUT }, g);
  let p = ""; for (let x = 0; x <= FW; x += 12) p += (p ? "L" : "M") + x + " " + f1(y(x) + 40);
  el("path", { d: p, stroke: "#a9c3d6", "stroke-width": 26, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "40 22" }, g);
  [[300, 70], [900, 90], [1500, 80], [2050, 100]].forEach(([x, s]) => el("path", { d: `M${x - s} ${f1(y(x) + 8)} Q${x - s * 0.6} ${f1(y(x) - s * 0.5)} ${x} ${f1(y(x) - s * 0.55)} Q${x + s * 0.6} ${f1(y(x) - s * 0.5)} ${x + s} ${f1(y(x) + 8)} Z`, fill: "#9fb4c4", ...O3 }, g));
}, { scale: 0.5 });
A("fgSnowNight", [0, 0, FW, 300], (g) => {
  const y = (x) => 120 + wave(x, [[16, 300, 2], [9, 120, 0]]);
  let d = `M-20 320 L-20 ${f1(y(-20))}`; for (let x = -20; x <= FW + 20; x += 10) d += ` L${x} ${f1(y(x))}`;
  el("path", { d: d + ` L${FW + 20} 320 Z`, fill: "#8ea8c0", ...OUT }, g);
  for (let k = 0; k < 24; k++) { const sx = 40 + rnd() * (FW - 80), sy = y(sx) + 30 + rnd() * 130; el("path", { d: `M${f1(sx)} ${f1(sy)} q8 -5 16 0`, stroke: "#6f8ca6", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, g); }
}, { scale: 0.5 });
A("fgCloud", [0, 0, FW, 300], (g) => {
  const cg = el("g", {}, g);
  for (let x = -60; x < FW + 100; x += 150) el("circle", { cx: x, cy: 150 + 30 * Math.sin(x / 170), r: 110 + 30 * Math.sin(x / 90), fill: C.snow, ...OUT }, cg);
  el("rect", { x: -20, y: 170, width: FW + 40, height: 160, fill: C.snow }, cg);
  for (let k = 0; k < 14; k++) { const x = rnd() * FW; el("path", { d: `M${f1(x)} ${f1(130 + rnd() * 80)} q20 -14 40 0`, stroke: C.snowShade, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g); }
}, { scale: 0.5 });
// planet kecil (Dari Pulau dan Benua) – lingkaran penuh supaya bisa diputar di titik pusatnya
A("planet", [-1360, -1360, 2720, 2720], (g) => {
  const R = 1300;
  el("circle", { cx: 0, cy: 0, r: R + 30, fill: "#9fd0ee", opacity: 0.35, filter: "url(#bigGlow)" }, g);
  el("circle", { cx: 0, cy: 0, r: R, fill: "#2f6f74", ...OUT, "stroke-width": 6 }, g);
  // pulau-pulau
  const isl = [[-62, 14], [-40, 20], [-22, 12], [-8, 16], [10, 26], [30, 14], [48, 18], [64, 12]];
  isl.forEach(([deg, w]) => {
    const a = (deg - 90) * Math.PI / 180;
    const ig = el("g", { transform: `rotate(${deg})` }, g);
    el("path", { d: `M${-w * 9} ${-R + 2} Q${-w * 6} ${-R - 30} 0 ${-R - 34} Q${w * 6} ${-R - 30} ${w * 9} ${-R + 2} Q${w * 4} ${-R + 30} 0 ${-R + 26} Q${-w * 4} ${-R + 30} ${-w * 9} ${-R + 2} Z`, fill: C.green, stroke: C.ink, "stroke-width": 4 }, ig);
    el("path", { d: `M${-w * 7} ${-R - 6} Q0 ${-R - 30} ${w * 7} ${-R - 6} Q0 ${-R - 16} ${-w * 7} ${-R - 6} Z`, fill: C.snow }, ig);
    void a;
  });
  const onRim = (deg, fn) => { const ig = el("g", { transform: `rotate(${deg}) translate(0 ${-R - 24})` }, g); fn(ig); };
  onRim(-48, (ig) => rumahBolon(ig, 0, 6, 0.3, true));
  onRim(-24, (ig) => { const cg = el("g", { transform: "scale(0.55)" }, ig); el("rect", { x: -60, y: -80, width: 120, height: 80, fill: C.cream, ...OUT }, cg); el("path", { d: "M-72 -76 L0 -126 L72 -76 Z", fill: C.teal2, ...OUT }, cg); el("rect", { x: -20, y: -190, width: 40, height: 80, fill: C.cream, ...OUT }, cg); el("path", { d: "M-28 -188 L0 -238 L28 -188 Z", fill: C.teal2, ...OUT }, cg); el("path", { d: "M0 -240 V-276 M-12 -264 H12", stroke: C.gold, "stroke-width": 7, "stroke-linecap": "round" }, cg); });
  onRim(2, (ig) => { pineSil(ig, 0, 4, 90, C.green2); pineSil(ig, 50, 4, 60, C.green2); });
  onRim(26, (ig) => { el("path", { d: "M0 4 C-4 -40 6 -80 -10 -120", stroke: C.brown2, "stroke-width": 12, fill: "none", "stroke-linecap": "round" }, ig); [-40, -10, 20, 50].forEach((a) => el("path", { d: `M-10 -120 q${a * 1.2} -30 ${a * 2} 10`, stroke: C.green, "stroke-width": 14, fill: "none", "stroke-linecap": "round" }, ig)); });
  onRim(50, (ig) => rumahBolon(ig, 0, 6, 0.26, true));
  for (let k = 0; k < 40; k++) { const d = -70 + rnd() * 140, r = R * (0.75 + rnd() * 0.22), a = (d - 90) * Math.PI / 180; el("path", { d: `M${f1(r * Math.cos(a))} ${f1(r * Math.sin(a))} q10 -8 20 0`, stroke: "#5fa3a6", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g); }
}, { scale: 0.5 });

// kado satuan (persembahan bertambah)
const giftBox = (name, col, rib) => A(name, [-70, -150, 140, 156], (g) => {
  el("rect", { x: -50, y: -80, width: 100, height: 80, rx: 6, fill: col, ...OUT }, g);
  el("rect", { x: -8, y: -80, width: 16, height: 80, fill: rib, ...O3 }, g);
  el("rect", { x: -58, y: -98, width: 116, height: 22, rx: 6, fill: col, ...OUT }, g);
  el("rect", { x: -8, y: -98, width: 16, height: 22, fill: rib, ...O3 }, g);
  el("path", { d: "M0 -98 C-22 -132 -50 -108 -20 -96 Z M0 -98 C22 -132 50 -108 20 -96 Z", fill: rib, ...O3 }, g);
});
giftBox("giftA", C.teal, C.gold); giftBox("giftB", C.berry, C.cream); giftBox("giftC", C.gold, C.berry); giftBox("giftD", C.mint, C.teal); giftBox("giftE", C.blue, C.berry); giftBox("giftF", C.cream, C.green);

// ---------- atmosfer ----------
function snowTile(g, n, rmin, rmax, op, seedShift) {
  for (let i = 0; i < seedShift; i++) rnd();
  const pts = [];
  for (let k = 0; k < n; k++) pts.push([rnd() * 1920, rnd() * 1080, rmin + rnd() * (rmax - rmin), 0.55 + rnd() * 0.45]);
  [0, 1080].forEach((dy) => pts.forEach(([x, y, r, o]) => {
    el("circle", { cx: f1(x), cy: f1(y + dy), r: f1(r), fill: "#ffffff", opacity: (o * op).toFixed(2) }, g);
    if (x < 30) el("circle", { cx: f1(x + 1920), cy: f1(y + dy), r: f1(r), fill: "#fff", opacity: (o * op).toFixed(2) }, g);
  }));
}
A("snowNear", [0, 0, 1920, 2160], (g) => snowTile(g, 46, 3.2, 6.5, 0.85, 3), { scale: 0.5 });
A("snowFar", [0, 0, 1920, 2160], (g) => snowTile(g, 110, 1.4, 3.0, 0.7, 11), { scale: 0.5 });
A("snowSoft", [0, 0, 1920, 2160], (g) => snowTile(g, 40, 1.4, 3.4, 0.55, 17), { scale: 0.5 });
const twinkleLayer = (name, n, sd) => A(name, [0, 0, 1920, 820], (g) => {
  for (let i = 0; i < sd; i++) rnd();
  for (let k = 0; k < n; k++) {
    const x = 40 + rnd() * 1840, y = 20 + rnd() * 760, r = 5 + rnd() * 9;
    el("circle", { cx: x, cy: y, r: r * 1.6, fill: "#fff6d6", opacity: 0.35, filter: "url(#glow)" }, g);
    el("path", { d: sparkle(r), transform: `translate(${f1(x)} ${f1(y)})`, fill: rnd() < 0.5 ? C.goldLight : "#ffffff" }, g);
  }
}, { scale: 0.5 });
twinkleLayer("twA", 16, 5); twinkleLayer("twB", 16, 29); twinkleLayer("twC", 14, 61);
A("cloudA", [-200, -110, 400, 190], (g) => {
  [[-120, 20, 60], [-50, -20, 80], [40, -10, 70], [110, 20, 55], [0, 30, 70]].forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#c6d9e6", ...OUT }, g));
  el("rect", { x: -170, y: 24, width: 330, height: 50, fill: "#c6d9e6" }, g);
  el("path", { d: "M-170 74 H162", stroke: C.ink, "stroke-width": 4, "stroke-linecap": "round" }, g);
  el("path", { d: "M-60 0 q20 -14 40 0 M30 10 q16 -10 32 0", stroke: "#eef5fa", "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g);
});
A("beam", [-300, 0, 600, 900], (g) => {
  el("path", { d: "M-30 0 L30 0 L280 900 L-280 900 Z", fill: grad("beamG", "l", [[0, "#fff0b8", 0.55], [1, "#fff0b8", 0]], { x1: 0, y1: 0, x2: 0, y2: 1 }) }, g);
}, { scale: 0.5 });
A("spot", [-400, 0, 800, 1080], (g) => {
  el("path", { d: "M-60 0 L60 0 L380 1080 L-380 1080 Z", fill: grad("spotG", "l", [[0, "#ffffff", 0.32], [1, "#ffffff", 0.04]], { x1: 0, y1: 0, x2: 0, y2: 1 }) }, g);
}, { scale: 0.5 });
A("glowDisc", [-300, -300, 600, 600], (g) => el("circle", { r: 240, fill: grad("discG", "r", [[0, "#fff0b8", 0.5], [0.6, "#f4c14f", 0.15], [1, "#f4c14f", 0]]) }, g), { scale: 0.5 });
A("lyricGlow", [-900, -300, 1800, 600], (g) => el("ellipse", { rx: 880, ry: 290, fill: grad("lgG", "r", [[0, "#050d14", 0.42], [0.7, "#050d14", 0.18], [1, "#050d14", 0]]) }, g), { scale: 0.5 });
A("cardPaper", [0, 0, 1700, 680], (g) => {
  el("rect", { x: 10, y: 10, width: 1680, height: 660, rx: 46, fill: "#0e1e2e", opacity: 0.72 }, g);
  el("rect", { x: 10, y: 10, width: 1680, height: 660, rx: 46, fill: "none", stroke: C.gold, "stroke-width": 5, "stroke-dasharray": "22 14" }, g);
  el("rect", { x: 34, y: 34, width: 1632, height: 612, rx: 34, fill: "none", stroke: "#f4c14f", "stroke-width": 2, opacity: 0.35 }, g);
}, { scale: 0.5 });


// ---------- atmosfer tambahan (peningkatan "hidup") ----------
// bokeh: titik cahaya lembut tak fokus
A("bokeh", [0, 0, 1920, 1080], (g) => {
  for (let i = 0; i < 7; i++) rnd();
  const gg = grad("bokG", "r", [[0, "#fff0b8", 0.34], [0.55, "#f6b73c", 0.12], [1, "#f6b73c", 0]]);
  const gw = grad("bokW", "r", [[0, "#ffffff", 0.22], [0.6, "#ffffff", 0.07], [1, "#ffffff", 0]]);
  for (let k = 0; k < 22; k++) {
    const r = 26 + rnd() * 64, x = rnd() * 1920, y = 60 + rnd() * 900;
    el("circle", { cx: f1(x), cy: f1(y), r: f1(r), fill: k % 3 ? gg : gw }, g);
  }
}, { scale: 0.5 });
// debu cahaya naik (ubin periodik vertikal 2x)
A("dustUp", [0, 0, 1920, 2160], (g) => {
  for (let i = 0; i < 13; i++) rnd();
  const gd = grad("dustG", "r", [[0, "#fff3c6", 0.95], [0.4, "#ffd77a", 0.5], [1, "#ffd77a", 0]]);
  const pts = [];
  for (let k = 0; k < 46; k++) pts.push([rnd() * 1920, rnd() * 1080, 5 + rnd() * 9]);
  [0, 1080].forEach((dy) => pts.forEach(([x, y, r]) => el("circle", { cx: f1(x), cy: f1(y + dy), r: f1(r), fill: gd }, g)));
}, { scale: 0.5 });
// awan tipis jauh (ubin periodik horizontal 2x)
A("cloudsFar", [0, 0, 3840, 520], (g) => {
  for (let i = 0; i < 5; i++) rnd();
  const cg = grad("cfG", "r", [[0, "#ffffff", 0.16], [0.7, "#ffffff", 0.06], [1, "#ffffff", 0]]);
  const pts = [];
  for (let k = 0; k < 9; k++) pts.push([rnd() * 1920, 80 + rnd() * 340, 160 + rnd() * 220, 40 + rnd() * 50]);
  [0, 1920].forEach((dx) => pts.forEach(([x, y, rx, ry]) => {
    [-1, 0, 1].forEach((w) => el("ellipse", { cx: f1(x + dx + w * 1920 * 0), cy: f1(y), rx: f1(rx), ry: f1(ry), fill: cg }, g));
    if (x + rx > 1920 && dx === 1920) el("ellipse", { cx: f1(x - 1920), cy: f1(y), rx: f1(rx), ry: f1(ry), fill: cg }, g);
  }));
}, { scale: 0.5 });
// kabut tipis di atas tanah (ubin periodik horizontal 2x)
A("mist", [0, 0, 3840, 300], (g) => {
  for (let i = 0; i < 9; i++) rnd();
  const mg = grad("mistG", "r", [[0, "#ffffff", 0.2], [0.7, "#ffffff", 0.07], [1, "#ffffff", 0]]);
  const pts = [];
  for (let k = 0; k < 10; k++) pts.push([rnd() * 1920, 120 + rnd() * 100, 220 + rnd() * 240, 50 + rnd() * 40]);
  [0, 1920].forEach((dx) => pts.forEach(([x, y, rx, ry]) => el("ellipse", { cx: f1(x + dx), cy: f1(y), rx: f1(rx), ry: f1(ry), fill: mg }, g)));
  pts.forEach(([x, y, rx, ry]) => { if (x + rx > 1920) el("ellipse", { cx: f1(x - 1920), cy: f1(y), rx: f1(rx), ry: f1(ry), fill: mg }, g); });
}, { scale: 0.5 });
// sinar lembut dari atas (titik asal di tengah gambar)
A("raysSoft", [-1400, -1400, 2800, 2800], (g) => {
  const rg = grad("rsG", "l", [[0, "#fff0b8", 0.2], [1, "#fff0b8", 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
  for (let k = 0; k < 9; k++) {
    const a = (-52 + k * 13 + (k % 2) * 3) * Math.PI / 180, w = 0.035 + (k % 3) * 0.015, L = 1400;
    const p = (t) => `${f1(Math.sin(t) * L)} ${f1(Math.cos(t) * L)}`;
    const grp = el("g", { opacity: 0.55 + (k % 2) * 0.35 }, g);
    el("path", { d: `M0 0 L${p(a - w)} L${p(a + w)} Z`, fill: grad("rsR", "r", [[0, "#fff0b8", 0.3], [1, "#fff0b8", 0]], { cx: "50%", cy: "50%", r: "50%" }) }, grp);
  }
}, { scale: 0.5 });

window.__assets = Object.keys(ASSETS);

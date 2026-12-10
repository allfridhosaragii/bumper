// RIG: karakter & properti dipecah jadi bagian (part) terpisah. Tiap part diekspor sebagai PNG
// yang titik putarnya (pivot) tepat di tengah gambar, supaya PowerPoint bisa memutar/menskalakan
// bagian itu dengan animasi asli (mulus mengikuti refresh rate layar, tanpa GIF).
/* global el, C, OUT, O3, star5, sparkle, holly, note, tf, f1, rnd, TAU, ASSETS, A, PROPS, rumahBolon, root, stage, setView, clear, boil */

const RIGS = {};
function RIG(name, build, opt = {}) { RIGS[name] = { build, ...opt }; }
for (const k in ASSETS) if (ASSETS[k].gif) delete ASSETS[k];

// P(nama, {pivot:[x,y], pad}) -> <g> utk part itu (semua part di sistem koordinat yg sama)
function mkP(g, parts) {
  return (name, o = {}) => {
    const p = el("g", { "data-part": name }, g);
    parts.push({ name, g: p, pivot: o.pivot || null, pad: o.pad || 14, sq: !!o.sq });
    return p;
  };
}

/* ================= ANAK-ANAK ================= */
function kidRig(P, o) {
  const skin = o.skin || C.skin;
  if (o.item === "candle") {
    const gl = P("glow", { pivot: [0, -96], pad: 40 });
    el("circle", { cx: 0, cy: -96, r: 26, fill: "#ffd77a", filter: "url(#glow)", opacity: 0.8 }, gl);
  }
  const g = P("body");
  el("rect", { x: -14, y: -30, width: 11, height: 28, rx: 4, fill: "#24303a" }, g);
  el("rect", { x: 3, y: -30, width: 11, height: 28, rx: 4, fill: "#24303a" }, g);
  el("ellipse", { cx: -9, cy: -4, rx: 11, ry: 7, fill: C.brown2, ...O3 }, g);
  el("ellipse", { cx: 9, cy: -4, rx: 11, ry: 7, fill: C.brown2, ...O3 }, g);
  if (o.robe) {
    el("path", { d: "M-30 -6 C-34 -50 -26 -86 0 -90 C26 -86 34 -50 30 -6 Q0 2 -30 -6 Z", fill: C.cream, ...OUT }, g);
    ["M-26 -20 Q0 -12 26 -20", "M-28 -40 Q0 -32 28 -40", "M-26 -60 Q0 -52 26 -60"].forEach((d) => el("path", { d, stroke: C.brown, "stroke-width": 6, fill: "none" }, g));
  } else {
    el("path", { d: "M-28 -26 C-32 -58 -26 -86 0 -90 C26 -86 32 -58 28 -26 Q0 -18 -28 -26 Z", fill: o.coat, ...OUT }, g);
    el("path", { d: "M-27 -28 Q0 -20 27 -28", stroke: C.cream, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, g);
    el("circle", { cx: 0, cy: -62, r: 3.2, fill: C.cream }, g);
    el("circle", { cx: 0, cy: -48, r: 3.2, fill: C.cream }, g);
  }
  const st = el("g", { transform: "translate(10 -84) rotate(6)" }, g);
  if (o.ulos) {
    el("path", { d: "M0 0 L10 30 L-2 32 Z", fill: "#1d0a0c", ...O3 }, st);
    el("path", { d: "M2 8 L7 26", stroke: C.berry, "stroke-width": 3 }, st);
    el("path", { d: "M-2 32 l1 6 M3 31 l1 6 M8 30 l1 6", stroke: C.gold, "stroke-width": 2.5 }, st);
  } else el("path", { d: "M0 0 L10 30 L-2 32 Z", fill: o.scarf || C.berry, ...O3 }, st);
  el("path", { d: "M-24 -92 Q0 -80 24 -92 L24 -80 Q0 -70 -24 -80 Z", fill: o.ulos ? "#1d0a0c" : o.scarf || C.berry, ...O3 }, g);
  if (o.ulos) {
    el("path", { d: "M-22 -86 Q0 -76 22 -86", stroke: C.berry, "stroke-width": 3, fill: "none" }, g);
    el("path", { d: "M-20 -82 Q0 -72 20 -82", stroke: C.gold, "stroke-width": 2, "stroke-dasharray": "4 4", fill: "none" }, g);
  }
  const arm = (d, p = g) => { el("path", { d, stroke: C.ink, "stroke-width": 16, fill: "none", "stroke-linecap": "round" }, p); el("path", { d, stroke: o.robe ? C.cream : o.coat, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }, p); };
  const hand = (cx, cy, p = g) => el("circle", { cx, cy, r: 6.5, fill: skin, ...O3 }, p);
  // item statis
  if (o.item === "book") {
    arm("M-24 -78 Q-30 -60 -16 -56"); arm("M24 -78 Q30 -60 16 -56");
    el("path", { d: "M-28 -72 L28 -72 L28 -44 L-28 -44 Z", fill: o.bookColor || C.green, ...O3 }, g);
    el("path", { d: "M-24 -70 Q-12 -76 0 -70 Q12 -76 24 -70 L24 -48 Q12 -54 0 -48 Q-12 -54 -24 -48 Z", fill: C.snow, ...O3 }, g);
    el("path", { d: "M-18 -64 h12 M-18 -58 h10 M6 -64 h12 M6 -58 h10", stroke: C.snowShade, "stroke-width": 2.5 }, g);
    hand(-18, -54); hand(18, -54);
  } else if (o.item === "guitar") {
    const gt = el("g", { transform: "translate(4 -52) rotate(-32)" }, g);
    el("rect", { x: -60, y: -5, width: 50, height: 10, fill: C.brown2, ...O3 }, gt);
    el("rect", { x: -74, y: -8, width: 16, height: 16, rx: 3, fill: C.brown2, ...O3 }, gt);
    el("ellipse", { cx: 0, cy: 0, rx: 15, ry: 13, fill: "#e08b35", ...O3 }, gt);
    el("ellipse", { cx: 18, cy: 0, rx: 18, ry: 17, fill: "#e08b35", ...O3 }, gt);
    el("rect", { x: -6, y: -8, width: 10, height: 16, fill: "#e08b35" }, gt);
    el("circle", { cx: 8, cy: 0, r: 6, fill: C.ink }, gt);
    el("path", { d: "M-70 -2 H26 M-70 2 H26", stroke: C.cream, "stroke-width": 1.2 }, gt);
    arm("M-22 -80 Q-40 -76 -42 -70"); hand(-42, -70);
  } else if (o.item === "candle") {
    arm("M-24 -78 Q-26 -58 -8 -54"); arm("M24 -78 Q26 -58 8 -54");
    el("ellipse", { cx: 0, cy: -52, rx: 18, ry: 5, fill: C.gold, ...O3 }, g);
    el("rect", { x: -7, y: -84, width: 14, height: 32, rx: 3, fill: C.snow, ...O3 }, g);
    hand(-8, -56); hand(8, -56);
  } else if (o.item === "wave") {
    arm("M-24 -78 Q-30 -60 -22 -48"); hand(-22, -48);
  } else if (o.item === "gift") {
    arm("M-24 -78 Q-30 -60 -18 -50"); arm("M24 -78 Q30 -60 18 -50");
    el("rect", { x: -24, y: -66, width: 48, height: 36, rx: 4, fill: o.giftColor || C.pink, ...O3 }, g);
    el("rect", { x: -5, y: -66, width: 10, height: 36, fill: C.gold, ...OUT, "stroke-width": 2.5 }, g);
    el("path", { d: "M0 -66 C-14 -84 -28 -70 -12 -64 Z M0 -66 C14 -84 28 -70 12 -64 Z", fill: C.gold, ...OUT, "stroke-width": 2.5 }, g);
    hand(-18, -50); hand(18, -50);
  } else if (o.item === "staff") {
    el("path", { d: "M34 0 V-150 C34 -176 62 -176 62 -156", stroke: C.ink, "stroke-width": 11, fill: "none", "stroke-linecap": "round" }, g);
    el("path", { d: "M34 0 V-150 C34 -176 62 -176 62 -156", stroke: "#a0622e", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g);
    arm("M22 -78 Q34 -70 34 -62"); hand(34, -62);
    arm("M-22 -78 Q-34 -66 -26 -54"); hand(-26, -54);
  } else if (o.item === "lantern") {
    arm("M-24 -78 Q-30 -60 -22 -48"); hand(-22, -48);
  }
  // kepala (pivot di leher)
  const head = P("head", { pivot: [0, -90] });
  el("circle", { cx: -30, cy: -116, r: 7, fill: skin, ...O3 }, head);
  el("circle", { cx: 30, cy: -116, r: 7, fill: skin, ...O3 }, head);
  el("circle", { cx: 0, cy: -118, r: 30, fill: skin, ...OUT }, head);
  if (o.hat === "beanie") {
    el("path", { d: "M-31 -122 C-32 -160 32 -160 31 -122 Z", fill: o.hatColor, ...OUT }, head);
    el("path", { d: "M-33 -128 Q0 -136 33 -128 L33 -116 Q0 -124 -33 -116 Z", fill: C.cream, ...O3 }, head);
    el("circle", { cx: 0, cy: -158, r: 10, fill: C.cream, ...O3 }, head);
  } else if (o.hat === "braids") {
    [-1, 1].forEach((s) => {
      const b = el("g", { transform: `translate(${s * 30} -112)` }, head);
      el("path", { d: `M0 0 q${s * 10} 14 ${s * 4} 30`, stroke: o.hair || C.hair, "stroke-width": 12, "stroke-linecap": "round", fill: "none" }, b);
      el("path", { d: `M${s * 4} 28 l-6 6 M${s * 4} 28 l6 6`, stroke: C.berry, "stroke-width": 5, "stroke-linecap": "round" }, b);
    });
    el("path", { d: "M-32 -114 C-34 -154 34 -154 32 -114 C24 -132 10 -136 0 -128 C-10 -136 -24 -132 -32 -114 Z", fill: o.hair || C.hair, ...OUT }, head);
    el("circle", { cx: 18, cy: -140, r: 6, fill: C.gold, ...OUT, "stroke-width": 2.5 }, head);
  } else if (o.hat === "earmuff") {
    el("path", { d: "M-31 -116 C-34 -154 34 -154 31 -116 C26 -130 14 -134 4 -126 C-6 -136 -22 -130 -31 -116 Z", fill: o.hair || C.hair, ...OUT }, head);
    el("path", { d: "M-32 -118 C-30 -160 30 -160 32 -118", stroke: C.ink, "stroke-width": 9, fill: "none" }, head);
    el("path", { d: "M-32 -118 C-30 -160 30 -160 32 -118", stroke: o.hatColor, "stroke-width": 5, fill: "none" }, head);
    el("circle", { cx: -32, cy: -114, r: 11, fill: o.hatColor, ...O3 }, head);
    el("circle", { cx: 32, cy: -114, r: 11, fill: o.hatColor, ...O3 }, head);
  } else if (o.hat === "cloth") {
    el("path", { d: "M-34 -112 C-38 -156 38 -156 34 -112 L40 -84 L28 -100 C24 -130 -24 -130 -28 -100 L-40 -84 Z", fill: C.cream, ...OUT }, head);
    el("path", { d: "M-31 -128 Q0 -138 31 -128", stroke: C.brown, "stroke-width": 6, fill: "none" }, head);
  } else if (o.hat === "santa") {
    el("path", { d: "M-31 -122 C-28 -170 30 -176 44 -150 L36 -140 C28 -150 22 -150 31 -122 Z", fill: C.berry, ...OUT }, head);
    el("path", { d: "M-33 -128 Q0 -136 33 -128 L33 -116 Q0 -124 -33 -116 Z", fill: C.snow, ...O3 }, head);
    el("circle", { cx: 44, cy: -146, r: 9, fill: C.snow, ...O3 }, head);
  }
  const lu = o.lookUp ? -4 : 0;
  if (o.sleepy) {
    el("path", { d: "M-15 -113 q4 4 8 0 M7 -113 q4 4 8 0", stroke: C.ink, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, head);
  } else {
    [-11, 11].forEach((ex) => { el("circle", { cx: ex, cy: -114 + lu, r: 4.2, fill: C.ink }, head); el("circle", { cx: ex + 1.4, cy: -115.5 + lu, r: 1.4, fill: "#fff" }, head); });
  }
  el("ellipse", { cx: -18, cy: -104, rx: 6, ry: 4, fill: C.pink }, head);
  el("ellipse", { cx: 18, cy: -104, rx: 6, ry: 4, fill: C.pink }, head);
  if (o.sing === false) el("path", { d: "M-5 -101 q5 4 10 0", stroke: C.ink, "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }, head);
  // kelopak mata (berkedip) & mulut bernyanyi: bagian terpisah supaya bisa dianimasikan
  if (!o.sleepy) {
    const lids = P("lids", { pivot: [0, -114 + lu] });
    [-11, 11].forEach((ex) => {
      el("circle", { cx: ex, cy: -114 + lu, r: 5.6, fill: skin }, lids);
      el("path", { d: `M${ex - 5} ${-113 + lu} q5 3.5 10 0`, stroke: C.ink, "stroke-width": 2.6, fill: "none", "stroke-linecap": "round" }, lids);
    });
  }
  if (o.sing !== false) {
    const m = P("mouth", { pivot: [0, -100] });
    el("ellipse", { cx: 0, cy: -100, rx: 5, ry: 6, fill: "#7a1420", ...OUT, "stroke-width": 2.5 }, m);
  }
  // bagian bergerak di depan
  if (o.item === "wave") {
    const wa = P("arm", { pivot: [24, -78] });
    const a = el("g", { transform: "translate(24 -78) rotate(-10)" }, wa);
    arm("M0 0 Q14 -10 18 -34", a); hand(18, -38, a);
  } else if (o.item === "guitar") {
    const s = P("arm", { pivot: [22, -80] });
    arm("M22 -80 Q30 -60 16 -50", s); hand(16, -50, s);
  } else if (o.item === "candle") {
    const fl = P("flame", { pivot: [0, -86] });
    const f = el("g", { transform: "translate(0 -86)" }, fl);
    el("path", { d: "M0 0 C6 -6 6 -14 0 -22 C-6 -14 -6 -6 0 0 Z", fill: C.gold, ...OUT, "stroke-width": 2.5 }, f);
  } else if (o.item === "lantern") {
    const la = P("arm", { pivot: [24, -78] });
    arm("M24 -78 Q40 -66 44 -52", la); hand(44, -52, la);
    el("path", { d: "M44 -52 V-36", stroke: C.ink, "stroke-width": 3 }, la);
    const lg = el("g", { transform: "translate(44 -6) scale(0.55)" }, la);
    el("circle", { cx: 0, cy: -34, r: 40, fill: "#ffd77a", filter: "url(#glow)", opacity: 0.8 }, lg);
    el("path", { d: "M-24 -66 L24 -66 L18 -76 L-18 -76 Z", fill: C.teal2, ...O3 }, lg);
    el("rect", { x: -20, y: -66, width: 40, height: 56, rx: 6, fill: "#ffe7a0", ...OUT, "stroke-width": 3.5 }, lg);
    el("path", { d: "M-20 -38 H20 M0 -66 V-10", stroke: C.teal2, "stroke-width": 3 }, lg);
    el("rect", { x: -26, y: -12, width: 52, height: 12, rx: 4, fill: C.teal2, ...O3 }, lg);
  }
}
const KIDS = {
  kidBook: { coat: C.teal, hat: "beanie", hatColor: C.gold, item: "book", bookColor: C.berry, scarf: C.gold },
  kidCandle: { coat: C.gold, hat: "braids", hair: C.hair, item: "candle", ulos: true, skin: "#e9b48c" },
  kidGuitar: { coat: C.mint, hat: "earmuff", hatColor: C.berry, hair: "#2a1a12", item: "guitar", scarf: C.teal },
  kidSanta: { coat: C.berry, hat: "santa", item: "wave", scarf: C.gold },
  kidGift: { coat: C.teal, hat: "beanie", hatColor: C.mint, item: "gift", giftColor: C.gold, ulos: true, skin: "#e2a982" },
  kidLantern: { coat: "#5b7fb0", hat: "beanie", hatColor: C.berry, item: "lantern", scarf: C.mint, skin: "#e9b48c" },
  shepherd: { robe: true, hat: "cloth", item: "staff", sing: false, lookUp: true },
  shepherdSleepy: { robe: true, hat: "cloth", item: "staff", sing: false, sleepy: true },
};
for (const k in KIDS) RIG(k, (P) => kidRig(P, KIDS[k]));

/* ================= TOKOH LAIN ================= */
RIG("snowman", (P) => {
  const b = P("body");
  el("path", { d: "M-30 -120 L-74 -140 M-58 -133 L-66 -152", stroke: C.ink, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }, b);
  el("path", { d: "M-30 -120 L-74 -140 M-58 -133 L-66 -152", stroke: "#8a5a3b", "stroke-width": 4.5, fill: "none", "stroke-linecap": "round" }, b);
  el("circle", { cx: 0, cy: -46, r: 48, fill: C.snow, ...OUT }, b);
  el("circle", { cx: 0, cy: -118, r: 35, fill: C.snow, ...OUT }, b);
  el("path", { d: "M-30 -40 q10 12 24 10 M20 -70 q10 6 14 18", stroke: C.snowShade, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, b);
  [-128, -108, -62, -36].forEach((by) => el("circle", { cx: 0, cy: by, r: 4.5, fill: C.ink }, b));
  const ts = el("g", { transform: "translate(14 -146) rotate(8)" }, b);
  el("path", { d: "M0 0 L14 40 L0 42 Z", fill: "#1d0a0c", ...O3 }, ts);
  el("path", { d: "M3 10 L9 30", stroke: C.berry, "stroke-width": 3 }, ts);
  el("path", { d: "M-30 -152 Q0 -138 30 -152 L30 -140 Q0 -126 -30 -140 Z", fill: "#1d0a0c", ...O3 }, b);
  el("path", { d: "M-28 -146 Q0 -133 28 -146", stroke: C.berry, "stroke-width": 3, fill: "none" }, b);
  el("path", { d: "M-26 -142 Q0 -129 26 -142", stroke: C.gold, "stroke-width": 2, "stroke-dasharray": "4 4", fill: "none" }, b);
  const arm = P("arm", { pivot: [30, -120] });
  const a = el("g", { transform: "translate(30 -120) rotate(-30)" }, arm);
  el("path", { d: "M0 0 L42 -30 M30 -21 L40 -8 M34 -24 L32 -42", stroke: C.ink, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }, a);
  el("path", { d: "M0 0 L42 -30 M30 -21 L40 -8 M34 -24 L32 -42", stroke: "#8a5a3b", "stroke-width": 4.5, fill: "none", "stroke-linecap": "round" }, a);
  const h = P("head", { pivot: [0, -150] });
  el("circle", { cx: 0, cy: -172, r: 28, fill: C.snow, ...OUT }, h);
  el("circle", { cx: -9, cy: -178, r: 3.8, fill: C.ink }, h);
  el("circle", { cx: 9, cy: -178, r: 3.8, fill: C.ink }, h);
  [-10, -4, 3, 10].forEach((mx, k) => el("circle", { cx: mx, cy: -158 + (k === 0 || k === 3 ? -3 : 0), r: 2.2, fill: C.ink }, h));
  el("path", { d: "M0 -170 L30 -164 L0 -162 Z", fill: "#f08a3c", ...OUT, "stroke-width": 2.5 }, h);
  el("ellipse", { cx: -16, cy: -166, rx: 5, ry: 3.5, fill: C.pink }, h);
  el("ellipse", { cx: 16, cy: -166, rx: 5, ry: 3.5, fill: C.pink }, h);
  el("path", { d: "M-27 -184 C-28 -222 28 -222 27 -184 Z", fill: C.teal, ...OUT }, h);
  el("path", { d: "M-30 -190 Q0 -198 30 -190 L30 -178 Q0 -186 -30 -178 Z", fill: C.cream, ...O3 }, h);
  el("circle", { cx: 0, cy: -220, r: 10, fill: C.gold, ...O3 }, h);
});

function sheepRig(P, sleepy) {
  const b = P("body");
  [-24, -10, 8, 22].forEach((lx) => el("rect", { x: lx - 4, y: -20, width: 9, height: sleepy ? 8 : 22, rx: 4, fill: "#24303a" }, b));
  const wool = [[-30, -42, 20], [-12, -55, 22], [12, -57, 22], [30, -44, 20], [0, -38, 26], [-26, -28, 18], [24, -28, 18], [-38, -32, 14], [36, -30, 14]];
  const dy = sleepy ? 12 : 0;
  wool.forEach(([cx, cy, r]) => el("circle", { cx, cy: cy + dy, r: r + 2, fill: C.ink }, b));
  wool.forEach(([cx, cy, r]) => el("circle", { cx, cy: cy + dy, r: r - 2, fill: C.snow }, b));
  el("path", { d: `M-20 ${-50 + dy} q6 -6 12 0 M8 ${-48 + dy} q6 -6 12 0 M-6 ${-34 + dy} q6 -6 12 0`, fill: "none", stroke: C.snowShade, "stroke-width": 3, "stroke-linecap": "round" }, b);
  const hp = sleepy ? [40, -22] : [40, -48];
  const h = P("head", { pivot: hp });
  const hg = el("g", { transform: `translate(${hp[0]} ${hp[1]})` }, h);
  el("ellipse", { cx: -14, cy: -4, rx: 12, ry: 6, transform: "rotate(-25 -14 -4)", fill: "#2c3440", ...O3 }, hg);
  el("ellipse", { cx: 14, cy: -4, rx: 12, ry: 6, transform: "rotate(25 14 -4)", fill: "#2c3440", ...O3 }, hg);
  el("ellipse", { cx: 0, cy: 2, rx: 15, ry: 19, fill: "#2c3440", ...O3 }, hg);
  [[-7, -14, 8], [3, -17, 8], [11, -12, 6]].forEach(([cx, cy, r]) => el("circle", { cx, cy, r: r + 2, fill: C.ink }, hg));
  [[-7, -14, 8], [3, -17, 8], [11, -12, 6]].forEach(([cx, cy, r]) => el("circle", { cx, cy, r: r - 1, fill: C.snow }, hg));
  if (sleepy) {
    el("path", { d: "M-10 1 q4 3 8 0 M3 1 q4 3 8 0", stroke: "#fff", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }, hg);
  } else {
    el("circle", { cx: -6, cy: 0, r: 4.5, fill: "#fff" }, hg); el("circle", { cx: -5, cy: 1, r: 2.4, fill: C.ink }, hg);
    el("circle", { cx: 7, cy: 0, r: 4.5, fill: "#fff" }, hg); el("circle", { cx: 8, cy: 1, r: 2.4, fill: C.ink }, hg);
  }
  el("circle", { cx: -9, cy: 10, r: 3.4, fill: C.pink, opacity: 0.9 }, hg);
  el("circle", { cx: 10, cy: 10, r: 3.4, fill: C.pink, opacity: 0.9 }, hg);
}
RIG("sheep", (P) => sheepRig(P, false));
RIG("sheepSleep", (P) => sheepRig(P, true));
RIG("zzz", (P) => {
  ["z1", "z2", "z3"].forEach((n, k) => {
    const g = P(n, { pivot: [k * 22, -k * 30] });
    el("text", { x: k * 22, y: -k * 30 + 10, "text-anchor": "middle", "font-family": "Caprasimo", "font-size": 22 + k * 7, fill: C.ice, stroke: C.ink, "stroke-width": 3, "paint-order": "stroke" }, g).textContent = "z";
  });
});

function angelRig(P, holding) {
  const wing = "M0 0 C-14 -34 -60 -48 -80 -22 C-90 -8 -76 12 -60 10 C-66 26 -44 36 -30 24 C-28 36 -8 30 0 0 Z";
  const wl = P("wingL", { pivot: [-10, -6] });
  const a = el("g", { transform: "translate(-10 -6)" }, wl);
  el("path", { d: wing, fill: C.snow, ...OUT }, a);
  el("path", { d: "M-22 2 q-14 -6 -26 -2 M-20 12 q-10 0 -18 4", fill: "none", stroke: C.snowShade, "stroke-width": 3, "stroke-linecap": "round" }, a);
  const wr = P("wingR", { pivot: [10, -6] });
  const b = el("g", { transform: "translate(10 -6) scale(-1 1)" }, wr);
  el("path", { d: wing, fill: C.snow, ...OUT }, b);
  el("path", { d: "M-22 2 q-14 -6 -26 -2 M-20 12 q-10 0 -18 4", fill: "none", stroke: C.snowShade, "stroke-width": 3, "stroke-linecap": "round" }, b);
  const g = P("body");
  el("path", { d: "M-18 -20 C-24 8 -40 38 -46 62 Q-34 72 -23 63 Q-12 74 0 63 Q12 74 23 63 Q34 72 46 62 C40 38 24 8 18 -20 Z", fill: C.ice, ...OUT }, g);
  el("path", { d: "M-44 56 Q-34 66 -23 57 Q-12 68 0 57 Q12 68 23 57 Q34 66 44 56", fill: "none", stroke: C.gold, "stroke-width": 4, "stroke-linecap": "round" }, g);
  el("path", { d: "M-15 -16 Q0 -4 15 -16", fill: "none", stroke: C.gold, "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("path", { d: "M-16 -10 C-26 4 -20 18 -8 18", fill: C.ice, ...OUT }, g);
  el("path", { d: "M16 -10 C26 4 20 18 8 18", fill: C.ice, ...OUT }, g);
  el("circle", { cx: 0, cy: -42, r: 25, fill: C.skin, ...OUT }, g);
  el("path", { d: "M-26 -44 C-28 -68 -6 -76 4 -68 C16 -74 32 -62 26 -44 C20 -56 10 -58 2 -52 C-6 -58 -18 -56 -26 -44 Z", fill: C.gold2, ...O3 }, g);
  el("circle", { cx: -24, cy: -48, r: 7, fill: C.gold2, ...O3 }, g);
  el("circle", { cx: 24, cy: -48, r: 7, fill: C.gold2, ...O3 }, g);
  el("path", { d: "M-13 -38 q4 -5 8 0 M5 -38 q4 -5 8 0", fill: "none", stroke: C.ink, "stroke-width": 3, "stroke-linecap": "round" }, g);
  el("circle", { cx: -15, cy: -30, r: 5, fill: C.pink }, g);
  el("circle", { cx: 15, cy: -30, r: 5, fill: C.pink }, g);
  el("path", { d: "M-5 -28 q5 5 10 0", fill: "none", stroke: C.ink, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
  if (holding === "star") el("path", { d: star5(18, 9), transform: "translate(0 22)", fill: C.gold, ...O3 }, g);
  else {
    el("path", { d: "M40 -16 C52 -14 58 -4 56 10 C50 6 44 2 40 -16 Z", fill: C.gold, ...O3 }, g);
    el("path", { d: "M2 12 L44 -4", stroke: C.ink, "stroke-width": 9, "stroke-linecap": "round" }, g);
    el("path", { d: "M2 12 L44 -4", stroke: C.gold, "stroke-width": 5, "stroke-linecap": "round" }, g);
  }
  el("circle", { cx: -8, cy: 18, r: 6, fill: C.skin, ...O3 }, g);
  el("circle", { cx: 8, cy: 18, r: 6, fill: C.skin, ...O3 }, g);
  const h = P("halo", { pivot: [0, -80] });
  el("ellipse", { cx: 0, cy: -80, rx: 21, ry: 6, fill: "none", stroke: C.gold, "stroke-width": 5 }, h);
}
RIG("angelTrumpet", (P) => angelRig(P, "trumpet"));
RIG("angelStar", (P) => angelRig(P, "star"));

RIG("dog", (P) => {
  const t = P("tail", { pivot: [24, -12] });
  const tg = el("g", { transform: "translate(24 -12)" }, t);
  el("path", { d: "M0 0 C10 -6 16 -20 12 -30", stroke: C.ink, "stroke-width": 12, fill: "none", "stroke-linecap": "round" }, tg);
  el("path", { d: "M0 0 C10 -6 16 -20 12 -30", stroke: "#e8b27a", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, tg);
  const b = P("body");
  el("path", { d: "M-24 0 C-30 -30 -14 -54 8 -52 C28 -50 34 -24 28 0 Z", fill: "#e8b27a", ...OUT }, b);
  el("path", { d: "M-16 -4 C-18 -24 -10 -36 0 -36 C6 -28 4 -10 0 -4 Z", fill: C.snow }, b);
  el("rect", { x: -18, y: -18, width: 10, height: 18, rx: 4, fill: "#e8b27a", ...O3 }, b);
  el("rect", { x: -4, y: -18, width: 10, height: 18, rx: 4, fill: "#e8b27a", ...O3 }, b);
  el("path", { d: "M-22 -30 Q0 -22 22 -30", stroke: C.teal, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, b);
  el("circle", { cx: 0, cy: -24, r: 5, fill: C.gold, ...OUT, "stroke-width": 2.5 }, b);
  const h = P("head", { pivot: [-4, -40] });
  const hg = el("g", { transform: "translate(-4 -62)" }, h);
  el("ellipse", { cx: -22, cy: -6, rx: 9, ry: 17, fill: C.brown, ...O3 }, hg);
  el("ellipse", { cx: 22, cy: -6, rx: 9, ry: 17, fill: C.brown, ...O3 }, hg);
  el("circle", { cx: 0, cy: 0, r: 24, fill: "#e8b27a", ...OUT }, hg);
  el("ellipse", { cx: -2, cy: 10, rx: 13, ry: 9, fill: C.snow }, hg);
  el("circle", { cx: -9, cy: -4, r: 3.8, fill: C.ink }, hg);
  el("circle", { cx: 7, cy: -4, r: 3.8, fill: C.ink }, hg);
  el("ellipse", { cx: -2, cy: 5, rx: 5, ry: 3.6, fill: C.ink }, hg);
  el("path", { d: "M-6 13 Q-2 24 3 13 Z", fill: C.pink, ...OUT, "stroke-width": 2 }, hg);
  el("ellipse", { cx: -16, cy: 6, rx: 4, ry: 3, fill: C.pink, opacity: 0.8 }, hg);
});

RIG("camel", (P) => {
  const g = P("body"), sil = "#0d1f27";
  [-26, -14, 16, 28].forEach((lx, k) => el("path", { d: `M${lx} -42 L${lx + (k % 2 ? 4 : -4)} 2`, stroke: sil, "stroke-width": 7, "stroke-linecap": "round" }, g));
  el("path", { d: "M-40 -40 C-42 -56 -30 -64 -18 -62 C-10 -86 14 -86 20 -62 C34 -62 42 -52 40 -40 Q0 -30 -40 -40 Z", fill: sil }, g);
  el("path", { d: "M34 -54 C46 -64 50 -82 52 -94", stroke: sil, "stroke-width": 12, fill: "none", "stroke-linecap": "round" }, g);
  el("ellipse", { cx: 60, cy: -96, rx: 13, ry: 7, fill: sil }, g);
  el("path", { d: "M-40 -46 q-10 6 -8 18", stroke: sil, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
  el("path", { d: "M-14 -76 L-2 -120 L10 -76 Z", fill: sil }, g);
  el("circle", { cx: -2, cy: -126, r: 8, fill: sil }, g);
  el("path", { d: "M-10 -132 L-10 -142 L-5 -136 L-2 -144 L1 -136 L6 -142 L6 -132 Z", fill: C.gold }, g);
  el("rect", { x: 8, y: -100, width: 10, height: 9, fill: C.gold }, g);
  el("path", { d: "M-20 -72 Q0 -60 22 -70", stroke: C.gold2, "stroke-width": 5, fill: "none" }, g);
});

/* ================= BENDA BERCAHAYA ================= */
RIG("star", (P) => {
  const gl = P("glow", { pad: 50 });
  el("circle", { r: 54, fill: "#ffe7a0", opacity: 0.6, filter: "url(#glow)" }, gl);
  const r = P("rays", { pivot: [0, 0], sq: true });
  for (let k = 0; k < 12; k++) {
    const a = (k * 30 * Math.PI) / 180, r1 = 62, r2 = k % 2 ? 84 : 104;
    el("path", { d: `M${f1(r1 * Math.cos(a))} ${f1(r1 * Math.sin(a))} L${f1(r2 * Math.cos(a))} ${f1(r2 * Math.sin(a))}`, stroke: C.gold, "stroke-width": 5, "stroke-linecap": "round", "stroke-dasharray": "8 10" }, r);
  }
  const b = P("body", { pivot: [0, 0] });
  el("path", { d: "M0 -50 C6 -12 12 -6 46 0 C12 6 6 12 0 92 C-6 12 -12 6 -46 0 C-12 -6 -6 -12 0 -50 Z", fill: C.gold, ...OUT }, b);
  el("path", { d: "M0 -26 C3 -6 6 -3 22 0 C6 3 3 6 0 26 C-3 6 -6 3 -22 0 C-6 -3 -3 -6 0 -26 Z", fill: C.goldLight }, b);
});
RIG("moon", (P) => {
  const gl = P("glow", { pad: 40 });
  el("circle", { r: 96, fill: "#fff6d6", opacity: 0.4, filter: "url(#glow)" }, gl);
  const b = P("body", { pivot: [0, 0] });
  el("path", { d: "M30 -76 A80 80 0 1 0 64 52 A64 64 0 1 1 30 -76 Z", fill: C.goldLight, ...OUT }, b);
  el("path", { d: "M-40 30 q6 6 14 2", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, b);
  el("path", { d: "M-52 4 q6 -6 12 0", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, b);
  el("circle", { cx: -56, cy: 22, r: 6, fill: C.pink, opacity: 0.8 }, b);
});
RIG("stable", (P) => {
  const g = P("body");
  el("rect", { x: -125, y: -160, width: 250, height: 162, fill: C.brown, ...OUT }, g);
  [-80, -40, 0, 40, 80].forEach((px) => el("path", { d: `M${px} -150 V-4`, stroke: C.brown2, "stroke-width": 3 }, g));
  el("path", { d: "M-92 0 V-112 Q0 -150 92 -112 V0 Z", fill: "url(#stableGlow)", ...OUT }, g);
  el("path", { d: "M-160 -146 L0 -244 L160 -146 L146 -132 L0 -222 L-146 -132 Z", fill: C.brown2, ...OUT }, g);
  el("path", { d: "M-152 -150 L0 -244 L152 -150 Q138 -136 124 -150 Q110 -134 94 -152 Q80 -138 64 -156 L0 -216 L-64 -156 Q-80 -138 -94 -152 Q-110 -134 -124 -150 Q-138 -136 -152 -150 Z", fill: C.snow, ...O3 }, g);
  const h = P("halo", { pivot: [18, -66], pad: 40 });
  el("circle", { cx: 18, cy: -66, r: 30, fill: "#fff3c2", opacity: 0.75, filter: "url(#glow)" }, h);
  const m = P("manger");
  el("path", { d: "M-46 -50 L46 -50 L34 -20 L-34 -20 Z", fill: C.brown, ...OUT }, m);
  el("path", { d: "M-30 -20 L-44 0 M30 -20 L44 0 M-40 -20 L-26 0 M40 -20 L26 0", stroke: C.ink, "stroke-width": 5, "stroke-linecap": "round" }, m);
  el("path", { d: "M-44 -50 l6 -10 4 9 6 -12 5 12 6 -9 5 9 M20 -50 l6 -10 5 9 6 -9 7 10", stroke: C.gold, "stroke-width": 4, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, m);
  el("ellipse", { cx: -4, cy: -60, rx: 30, ry: 14, fill: C.snow, ...O3 }, m);
  el("path", { d: "M-24 -60 q10 6 20 -2 M-14 -54 q10 4 18 -2", stroke: C.snowShade, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, m);
  el("circle", { cx: 22, cy: -66, r: 12, fill: C.skin, ...O3 }, m);
  el("path", { d: "M17 -66 q2 -2 4 0 M24 -66 q2 -2 4 0", stroke: C.ink, "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, m);
  el("circle", { cx: 19, cy: -61, r: 2.6, fill: C.pink }, m);
  const r = P("ring", { pivot: [22, -82] });
  el("ellipse", { cx: 22, cy: -82, rx: 12, ry: 3.5, fill: "none", stroke: C.gold, "stroke-width": 3.5 }, r);
});
RIG("church", (P) => {
  const g = P("body");
  el("rect", { x: -60, y: -80, width: 120, height: 80, fill: C.cream, ...OUT }, g);
  el("path", { d: "M-72 -76 L0 -126 L72 -76 Z", fill: C.teal2, ...OUT }, g);
  el("path", { d: "M-60 -82 Q-40 -98 -24 -104 Q-10 -96 0 -118 Q10 -96 28 -102 Q46 -94 60 -82 L0 -124 Z", fill: C.snow, ...O3 }, g);
  el("rect", { x: -20, y: -190, width: 40, height: 80, fill: C.cream, ...OUT }, g);
  el("path", { d: "M-28 -188 L0 -238 L28 -188 Z", fill: C.teal2, ...OUT }, g);
  el("path", { d: "M0 -240 V-276 M-12 -264 H12", stroke: C.gold, "stroke-width": 6, "stroke-linecap": "round" }, g);
  el("path", { d: "M-12 -152 a12 12 0 0 1 24 0 v28 h-24 Z", fill: "#3a2a14", ...O3 }, g);
  el("path", { d: "M-12 0 v-28 a12 12 0 0 1 24 0 v28", fill: C.brown, ...O3 }, g);
  el("rect", { x: -46, y: -60, width: 18, height: 24, rx: 8, fill: C.gold, ...O3 }, g);
  el("rect", { x: 28, y: -60, width: 18, height: 24, rx: 8, fill: C.gold, ...O3 }, g);
  const w = P("windows", { pad: 30 });
  [[-37, -48], [37, -48], [0, -10]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 18, fill: "#ffe7a0", opacity: 0.7, filter: "url(#glow)" }, w));
  const bell = P("bell", { pivot: [0, -150] });
  const cb = el("g", { transform: "translate(0 -150)" }, bell);
  el("path", { d: "M0 0 C-8 0 -8 12 -11 18 H11 C8 12 8 0 0 0 Z", fill: C.gold, ...OUT, "stroke-width": 2.5 }, cb);
  el("circle", { cx: 0, cy: 20, r: 3, fill: C.gold2 }, cb);
  const d = P("dings", { pivot: [0, -142] });
  el("path", { d: "M-30 -150 q-8 8 0 16 M-40 -154 q-12 12 0 24 M30 -150 q8 8 0 16 M40 -154 q12 12 0 24", stroke: C.goldLight, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, d);
});
RIG("lantern", (P) => {
  const gl = P("glow", { pivot: [0, -34], pad: 40 });
  el("circle", { cx: 0, cy: -34, r: 46, fill: "#ffd77a", filter: "url(#glow)", opacity: 0.85 }, gl);
  const b = P("body");
  el("path", { d: "M-12 -78 a12 12 0 0 1 24 0", stroke: C.ink, "stroke-width": 4, fill: "none" }, b);
  el("path", { d: "M-24 -66 L24 -66 L18 -76 L-18 -76 Z", fill: C.teal2, ...O3 }, b);
  el("rect", { x: -20, y: -66, width: 40, height: 56, rx: 6, fill: "#ffe7a0", ...OUT, "stroke-width": 3.5 }, b);
  el("path", { d: "M-20 -38 H20 M0 -66 V-10", stroke: C.teal2, "stroke-width": 3 }, b);
  el("rect", { x: -26, y: -12, width: 52, height: 12, rx: 4, fill: C.teal2, ...O3 }, b);
  const f = P("flame", { pivot: [0, -26] });
  el("path", { d: "M0 -26 C5 -31 5 -38 0 -44 C-5 -38 -5 -31 0 -26 Z", fill: C.gold2 }, f);
});
// lilin: tinggi h, lebar w. "unlit" = tanpa api
function candleRig(P, h, w) {
  const gl = P("glow", { pivot: [0, -h - 30], pad: 50 });
  el("circle", { cx: 0, cy: -h - 30, r: w * 0.95, fill: "#ffd77a", filter: "url(#glow)", opacity: 0.85 }, gl);
  const g = P("body");
  el("path", { d: `M${-w / 2} 0 V${-h} Q0 ${-h - 10} ${w / 2} ${-h} V0 Z`, fill: C.cream, ...OUT }, g);
  el("path", { d: `M${-w / 2} ${-h} Q${-w / 4} ${-h + 22} ${-w / 8} ${-h + 4} Q0 ${-h + 30} ${w / 6} ${-h + 2} Q${w / 3} ${-h + 16} ${w / 2} ${-h}`, fill: C.snow, ...O3 }, g);
  el("path", { d: `M${-w / 4} -14 V${-h + 30}`, stroke: C.snowShade, "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("path", { d: `M0 ${-h - 6} V${-h - 16}`, stroke: C.ink, "stroke-width": 3 }, g);
  const fl = P("flame", { pivot: [0, -h - 12] });
  const f = el("g", { transform: `translate(0 ${-h - 12})` }, fl);
  el("path", { d: "M0 0 C12 -10 12 -26 0 -42 C-12 -26 -12 -10 0 0 Z", fill: C.gold, ...O3 }, f);
  el("path", { d: "M0 -4 C5 -10 5 -18 0 -26 C-5 -18 -5 -10 0 -4 Z", fill: C.goldLight }, f);
}
RIG("candleT", (P) => candleRig(P, 150, 62));
RIG("candleM", (P) => candleRig(P, 110, 56));
RIG("candleS", (P) => candleRig(P, 80, 50));
RIG("candleXS", (P) => candleRig(P, 60, 44));

RIG("tree", (P) => {
  const g = P("body");
  el("rect", { x: -18, y: -50, width: 36, height: 52, rx: 5, fill: C.brown, ...OUT }, g);
  const tier = (w, yt, yb) => {
    let d = `M0 ${yt} Q${w * 0.2} ${(yt + yb) / 2} ${w / 2} ${yb}`;
    for (let k = 0; k < 5; k++) { const x0 = w / 2 - (w * k) / 5, x1 = w / 2 - (w * (k + 1)) / 5; d += ` Q${(x0 + x1) / 2} ${yb + 16} ${x1} ${yb}`; }
    return d + ` Q${-w * 0.2} ${(yt + yb) / 2} 0 ${yt} Z`;
  };
  el("path", { d: tier(260, -170, -44), fill: C.green, ...OUT }, g);
  el("path", { d: tier(210, -240, -128), fill: C.green, ...OUT }, g);
  el("path", { d: tier(150, -310, -206), fill: C.green, ...OUT }, g);
  el("path", { d: "M-10 -300 q10 -8 20 0", stroke: C.snow, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g);
  ["M-110 -82 Q0 -40 116 -96", "M-88 -158 Q0 -126 92 -170", "M-56 -230 Q0 -208 58 -238"].forEach((d) =>
    el("path", { d, fill: "none", stroke: C.cream, "stroke-width": 5, "stroke-dasharray": "1 11", "stroke-linecap": "round" }, g));
  const orn = [[-70, -70, C.gold], [40, -64, C.pink], [100, -60, C.blue], [-20, -100, C.mint], [-60, -150, C.pink], [30, -140, C.gold],
    [70, -170, C.cream], [-30, -190, C.blue], [-30, -255, C.gold], [26, -228, C.pink], [-95, -60, C.cream], [0, -285, C.mint]];
  orn.forEach(([ox, oy, c]) => el("circle", { cx: ox, cy: oy, r: 10, fill: c, ...O3 }, g));
  ["lightsA", "lightsB"].forEach((n, li) => {
    const L = P(n, { pad: 24 });
    orn.forEach(([ox, oy, c], i) => { if (i % 2 === li) el("circle", { cx: ox, cy: oy, r: 15, fill: c, opacity: 0.9, filter: "url(#glow)" }, L); });
  });
  const t = P("top", { pivot: [0, -322] });
  const tg = el("g", { transform: "translate(0 -322)" }, t);
  el("path", { d: star5(34, 16), fill: C.gold, ...OUT }, tg);
  el("circle", { cx: -6, cy: 0, r: 2.6, fill: C.ink }, tg);
  el("circle", { cx: 6, cy: 0, r: 2.6, fill: C.ink }, tg);
  el("path", { d: "M-4 6 q4 4 8 0", stroke: C.ink, "stroke-width": 2.4, fill: "none", "stroke-linecap": "round" }, tg);
});

/* ================= UNTAIAN ATAS ================= */
const ANCH = [-40, 640, 1280, 1960];
const cordY = (x, TOPY, SAG) => { for (let i = 0; i < 3; i++) if (x >= ANCH[i] && x <= ANCH[i + 1]) return TOPY + SAG * Math.sin(Math.PI * (x - ANCH[i]) / (ANCH[i + 1] - ANCH[i])); return TOPY; };
RIG("garland", (P) => {
  const TOPY = 18, SAG = 70, cy = (x) => cordY(x, TOPY, SAG);
  const slope = (x) => (cy(x + 1) - cy(x - 1)) / 2;
  const glowA = P("glowA", { pad: 30 }), glowB = P("glowB", { pad: 30 });
  const g = P("wire");
  for (let x = ANCH[0]; x <= ANCH[3]; x += 16) {
    const y = cy(x);
    [-1, 1].forEach((s) => {
      const dd = `M${x} ${f1(y)} l${s * 14} ${f1(-10 + (x % 32 ? 22 : 10))}`;
      el("path", { d: dd, stroke: C.ink, "stroke-width": 8, "stroke-linecap": "round" }, g);
      el("path", { d: dd, stroke: (x / 16) % 3 ? C.green : C.green2, "stroke-width": 4, "stroke-linecap": "round" }, g);
    });
  }
  let d = ""; for (let x = ANCH[0]; x <= ANCH[3]; x += 8) d += (d ? "L" : "M") + x + " " + f1(cy(x));
  el("path", { d, fill: "none", stroke: C.green2, "stroke-width": 6, "stroke-linecap": "round" }, g);
  const cols = [C.gold, C.mint, C.pink, C.blue, C.cream];
  let i = 0;
  for (let s = 0; s < 3; s++) for (let k = 1; k < 9; k++) {
    const x = ANCH[s] + ((ANCH[s + 1] - ANCH[s]) * k) / 9;
    const col = cols[i % cols.length];
    const tr = `translate(${f1(x)} ${f1(cy(x))}) rotate(${f1(Math.atan(slope(x)) * 57.3 + (k % 2 ? 8 : -8))})`;
    el("circle", { cx: 0, cy: 26, r: 24, fill: col, opacity: 0.9, filter: "url(#glow)", transform: tr }, i % 2 ? glowB : glowA);
    const b = el("g", { transform: tr }, g);
    el("rect", { x: -6, y: 0, width: 12, height: 11, rx: 2, fill: C.green2, ...OUT, "stroke-width": 2.5 }, b);
    el("path", { d: "M0 10 C12 14 13 28 0 40 C-13 28 -12 14 0 10 Z", fill: col, ...O3 }, b);
    el("path", { d: "M-4 18 q-3 5 -2 11", stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round", fill: "none", opacity: 0.85 }, b);
    i++;
  }
}, { scale: 1 });
RIG("bunting", (P) => {
  const TOPY = 14, SAG = 60, cy = (x) => cordY(x, TOPY, SAG);
  const cols = [C.gold, C.teal, C.cream, C.mint, C.berry, C.blue];
  let i = 0;
  for (let s = 0; s < 3; s++) {
    const mid = (ANCH[s] + ANCH[s + 1]) / 2;
    const g = P("swag" + s, { pivot: [mid, TOPY] });
    let d = ""; for (let x = ANCH[s]; x <= ANCH[s + 1]; x += 8) d += (d ? "L" : "M") + x + " " + f1(cy(x));
    el("path", { d, fill: "none", stroke: C.ink, "stroke-width": 4 }, g);
    for (let k = 0; k < 10; k++) {
      const x = ANCH[s] + ((ANCH[s + 1] - ANCH[s]) * (k + 0.5)) / 10;
      const f = el("g", { transform: `translate(${f1(x)} ${f1(cy(x))}) rotate(${f1((k % 2 ? 4 : -4))})` }, g);
      const c = cols[i % cols.length];
      el("path", { d: "M-24 0 L24 0 L0 56 Z", fill: c, ...O3 }, f);
      if (i % 3 === 0) el("path", { d: "M-16 10 L-8 22 L0 10 L8 22 L16 10", stroke: c === C.berry ? C.cream : C.ink, "stroke-width": 3, fill: "none" }, f);
      else if (i % 3 === 1) el("circle", { cx: 0, cy: 18, r: 6, fill: C.cream, ...OUT, "stroke-width": 2 }, f);
      else el("path", { d: star5(9, 4.5), transform: "translate(0 18)", fill: C.gold, ...OUT, "stroke-width": 2 }, f);
      i++;
    }
  }
}, { scale: 1 });
// lampu tali hangat (utk H) – seperti garland tapi tanpa daun
RIG("stringLights", (P) => {
  const TOPY = 10, SAG = 90, cy = (x) => cordY(x, TOPY, SAG);
  const ga = P("glowA", { pad: 30 }), gb = P("glowB", { pad: 30 });
  const g = P("wire");
  let d = ""; for (let x = ANCH[0]; x <= ANCH[3]; x += 8) d += (d ? "L" : "M") + x + " " + f1(cy(x));
  el("path", { d, fill: "none", stroke: C.ink, "stroke-width": 4 }, g);
  let i = 0;
  for (let s = 0; s < 3; s++) for (let k = 1; k < 12; k++) {
    const x = ANCH[s] + ((ANCH[s + 1] - ANCH[s]) * k) / 12, y = cy(x) + 10;
    el("circle", { cx: x, cy: y, r: 22, fill: "#ffd98a", opacity: 0.85, filter: "url(#glow)" }, i % 2 ? gb : ga);
    el("path", { d: `M${f1(x)} ${f1(y - 10)} V${f1(y - 4)}`, stroke: C.ink, "stroke-width": 3 }, g);
    el("circle", { cx: x, cy: y, r: 8, fill: "#fff0b8", stroke: C.ink, "stroke-width": 2.5 }, g);
    i++;
  }
}, { scale: 1 });

/* ================= PANGGUNG ================= */
RIG("curtainL", (P) => {
  const g = P("body", { pivot: [0, 0] });
  el("path", { d: "M-20 -10 H330 C300 200 230 420 300 640 C320 760 280 900 250 1100 H-20 Z", fill: "#1f3d63", ...OUT, "stroke-width": 5 }, g);
  [70, 150, 230].forEach((x, k) => el("path", { d: `M${x} 0 C${x - 20} 300 ${x - 50 + k * 10} 600 ${x - 40} 1090`, stroke: "#14294a", "stroke-width": 14, fill: "none", "stroke-linecap": "round" }, g));
  el("path", { d: "M180 560 C240 600 300 600 320 560 L330 600 C300 640 230 640 180 600 Z", fill: C.gold, ...O3 }, g);
});
RIG("valance", (P) => {
  const g = P("body");
  let d = "M-20 -10 H1940 V70";
  for (let k = 0; k < 16; k++) { const x0 = 1940 - k * 122.5; d += ` Q${f1(x0 - 61)} 130 ${f1(x0 - 122.5)} 70`; }
  el("path", { d: d + " Z", fill: "#1f3d63", ...OUT, "stroke-width": 5 }, g);
  let t = "M-20 60";
  for (let k = 0; k < 16; k++) { const x0 = -20 + k * 122.5; t += ` Q${f1(x0 + 61)} 120 ${f1(x0 + 122.5)} 60`; }
  el("path", { d: t, stroke: C.gold, "stroke-width": 7, fill: "none" }, g);
  for (let k = 0; k < 16; k++) el("circle", { cx: -20 + 61 + k * 122.5, cy: 122, r: 9, fill: C.gold, ...O3 }, g);
}, { scale: 1 });

/* ================= PROPS (bagian bergerak) ================= */
RIG("p_bible", (P) => {
  const b = P("base");
  el("path", { d: "M-130 -2 L0 20 L130 -2 L130 34 L0 56 L-130 34 Z", fill: C.brown2, ...OUT }, b);
  // tumpukan halaman
  [-1, 1].forEach((s) => {
    for (let k = 3; k >= 1; k--) el("path", { d: `M${s * (112 + k * 3)} ${-70 + k * 5} Q${s * 60} ${-92 + k * 5} 0 ${-62 + k * 4} L0 ${30 + k * 3} Q${s * 60} ${2 + k * 5} ${s * (112 + k * 3)} ${22 + k * 5} Z`, fill: k % 2 ? C.cream : "#efe3c8", ...O3 }, b);
  });
  const page = (s, p) => {
    el("path", { d: `M${s * 112} -70 Q${s * 60} -92 0 -62 L0 30 Q${s * 60} 2 ${s * 112} 22 Z`, fill: C.cream, ...OUT }, p);
    for (let k = 0; k < 5; k++) el("path", { d: `M${s * 96} ${-56 + k * 15} Q${s * 56} ${-72 + k * 15} ${s * 16} ${-50 + k * 15}`, stroke: C.snowShade, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, p);
  };
  page(-1, b); page(1, b);
  el("path", { d: "M10 -60 L10 70 L22 60 L34 74 L34 -50", fill: C.berry, ...O3 }, b);
  const cr = P("cross", { pivot: [-48, -100] });
  el("path", { d: "M-48 -128 V-82 M-64 -112 H-32", stroke: C.ink, "stroke-width": 14, "stroke-linecap": "round" }, cr);
  el("path", { d: "M-48 -128 V-82 M-64 -112 H-32", stroke: C.gold, "stroke-width": 8, "stroke-linecap": "round" }, cr);
  const fr = P("flipR", { pivot: [0, -16], sq: false });
  page(1, fr);
  el("path", { d: "M0 -62 L0 30 L22 22 L22 -66 Z", fill: "#d9c9a6", opacity: 0.5 }, fr);
  const fl = P("flipL", { pivot: [0, -16] });
  page(-1, fl);
  el("path", { d: "M0 -62 L0 30 L-22 22 L-22 -66 Z", fill: "#d9c9a6", opacity: 0.5 }, fl);
});
RIG("p_bell", (P) => {
  const w = P("waves", { pivot: [0, -60] });
  el("path", { d: "M-100 -60 q-14 14 0 28 M-116 -70 q-22 24 0 48 M100 -60 q14 14 0 28 M116 -70 q22 24 0 48", stroke: C.goldLight, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, w);
  const g = P("bell", { pivot: [0, -122] });
  el("circle", { cx: 0, cy: 30, r: 16, fill: C.gold2, ...OUT }, g);
  el("path", { d: "M-8 -120 C-70 -116 -62 -40 -84 10 Q0 36 84 10 C62 -40 70 -116 8 -120 Z", fill: C.gold, ...OUT }, g);
  el("path", { d: "M-76 0 Q0 22 76 0", fill: "none", stroke: C.gold2, "stroke-width": 6 }, g);
  el("path", { d: "M-34 -80 q-10 20 -14 50", fill: "none", stroke: C.goldLight, "stroke-width": 8, "stroke-linecap": "round" }, g);
  const t = P("bow");
  el("path", { d: "M0 -122 C-30 -160 -70 -132 -40 -114 Z M0 -122 C30 -160 70 -132 40 -114 Z", fill: C.green, ...OUT }, t);
  el("circle", { cx: 0, cy: -122, r: 11, fill: C.berry, ...O3 }, t);
});
RIG("p_masks", (P) => {
  const m = (name, tx, rot, col, happy) => {
    const k0 = P(name, { pivot: [tx, -96] });
    const k = el("g", { transform: `translate(${tx} 0) rotate(${rot})` }, k0);
    el("path", { d: "M-56 -70 Q0 -92 56 -70 Q64 10 0 62 Q-64 10 -56 -70 Z", fill: col, ...OUT }, k);
    el("path", { d: happy ? "M-36 -30 q12 -14 24 0 M12 -30 q12 -14 24 0" : "M-36 -36 q12 14 24 0 M12 -36 q12 14 24 0", stroke: C.ink, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, k);
    el("path", { d: happy ? "M-26 6 Q0 34 26 6 Q0 18 -26 6 Z" : "M-24 26 Q0 2 24 26 Q0 16 -24 26 Z", fill: C.ink, stroke: C.ink, "stroke-width": 4, "stroke-linejoin": "round" }, k);
    if (happy) { el("circle", { cx: -36, cy: -6, r: 7, fill: C.pink, opacity: 0.9 }, k); el("circle", { cx: 36, cy: -6, r: 7, fill: C.pink, opacity: 0.9 }, k); }
  };
  m("sad", -52, -14, C.ice, false);
  m("happy", 52, 12, C.gold, true);
  const r = P("ribbon");
  el("path", { d: "M-20 -96 C-10 -120 10 -120 20 -96", stroke: C.berry, "stroke-width": 8, fill: "none", "stroke-linecap": "round" }, r);
});
RIG("p_apple", (P) => {
  const a = P("apple", { pivot: [0, 70] });
  el("path", { d: "M0 -70 C-40 -100 -100 -70 -90 -10 C-80 50 -40 80 0 64 C40 80 80 50 90 -10 C100 -70 40 -100 0 -70 Z", fill: C.berry, ...OUT }, a);
  el("path", { d: "M60 -48 q16 16 14 40", stroke: "#ff8c95", "stroke-width": 8, fill: "none", "stroke-linecap": "round" }, a);
  el("path", { d: "M84 -14 a16 16 0 0 1 4 30 a14 14 0 0 1 -6 22", fill: "none", stroke: C.ink, "stroke-width": 4 }, a);
  el("path", { d: "M0 -70 C-4 -90 2 -104 12 -116", stroke: C.brown2, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }, a);
  const l = P("leaf", { pivot: [8, -96] });
  el("path", { d: "M8 -96 C30 -122 64 -112 70 -92 C46 -82 22 -84 8 -96 Z", fill: C.green, ...OUT }, l);
  const s = P("snake", { pivot: [-130, 60] });
  el("path", { d: "M-130 60 C-110 20 -80 60 -60 30 C-44 6 -60 -20 -40 -30", stroke: C.ink, "stroke-width": 22, fill: "none", "stroke-linecap": "round" }, s);
  el("path", { d: "M-130 60 C-110 20 -80 60 -60 30 C-44 6 -60 -20 -40 -30", stroke: C.mint, "stroke-width": 13, fill: "none", "stroke-linecap": "round" }, s);
  el("circle", { cx: -40, cy: -32, r: 15, fill: C.mint, ...OUT }, s);
  el("circle", { cx: -36, cy: -36, r: 3.5, fill: C.ink }, s);
  el("path", { d: "M-26 -30 l12 2 m-12 -2 l12 -4", stroke: C.berry, "stroke-width": 3, "stroke-linecap": "round" }, s);
});
RIG("p_guitar", (P) => {
  const g0 = P("guitar", { pivot: [0, 60] });
  const gt = el("g", { transform: "rotate(-30)" }, g0);
  el("rect", { x: -18, y: -190, width: 36, height: 130, fill: C.brown2, ...OUT }, gt);
  el("rect", { x: -26, y: -230, width: 52, height: 48, rx: 10, fill: C.brown2, ...OUT }, gt);
  [-214, -198].forEach((yy) => { el("circle", { cx: -34, cy: yy, r: 6, fill: C.gold, ...O3 }, gt); el("circle", { cx: 34, cy: yy, r: 6, fill: C.gold, ...O3 }, gt); });
  el("path", { d: "M0 -80 C-60 -84 -76 -30 -50 0 C-80 30 -66 96 0 96 C66 96 80 30 50 0 C76 -30 60 -84 0 -80 Z", fill: "#e39a3f", ...OUT }, gt);
  el("circle", { cx: 0, cy: -10, r: 22, fill: C.ink }, gt);
  el("rect", { x: -26, y: 44, width: 52, height: 12, rx: 3, fill: C.brown2, ...O3 }, gt);
  el("path", { d: "M-6 -226 V50 M6 -226 V50", stroke: C.cream, "stroke-width": 2 }, gt);
  holly(g0, 60, 40, 1.3);
});
RIG("p_dove", (P) => {
  const b = P("body", { pivot: [0, 0] });
  el("path", { d: "M-100 10 C-60 -30 0 -20 30 0 C60 -10 80 -30 100 -24 C90 -10 80 0 70 10 C50 50 -20 60 -60 40 C-80 30 -96 24 -100 10 Z", fill: C.snow, ...OUT }, b);
  el("circle", { cx: 78, cy: -14, r: 4.5, fill: C.ink }, b);
  el("path", { d: "M100 -24 l18 4 -16 8 Z", fill: C.gold, ...O3 }, b);
  el("path", { d: "M110 -10 C130 0 120 24 100 24", stroke: C.green, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, b);
  [[118, 6], [106, 22]].forEach(([x, y]) => el("path", { d: "M0 0 C6 -8 16 -8 20 0 C14 6 6 6 0 0 Z", transform: `translate(${x} ${y})`, fill: C.mint, ...OUT, "stroke-width": 2.5 }, b));
  el("circle", { cx: 66, cy: -4, r: 5, fill: C.pink, opacity: 0.8 }, b);
  const w = P("wing", { pivot: [0, -6] });
  el("path", { d: "M-10 0 C-30 -60 10 -110 40 -120 C40 -80 30 -40 10 -6 Z", fill: C.snow, ...OUT }, w);
  el("path", { d: "M4 -40 q12 -20 24 -30 M0 -20 q14 -14 26 -20", stroke: C.snowShade, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, w);
});
RIG("p_mic", (P) => {
  const g = P("mic", { pivot: [0, 150] });
  el("path", { d: "M-60 150 H60", stroke: C.ink, "stroke-width": 16, "stroke-linecap": "round" }, g);
  el("path", { d: "M-60 150 H60", stroke: C.teal2, "stroke-width": 8, "stroke-linecap": "round" }, g);
  el("path", { d: "M0 150 V40", stroke: C.ink, "stroke-width": 16, "stroke-linecap": "round" }, g);
  el("path", { d: "M0 150 V40", stroke: "#8aa0b0", "stroke-width": 8, "stroke-linecap": "round" }, g);
  el("path", { d: "M-46 -20 Q-46 40 0 40 Q46 40 46 -20", stroke: C.ink, "stroke-width": 14, fill: "none", "stroke-linecap": "round" }, g);
  el("path", { d: "M-46 -20 Q-46 40 0 40 Q46 40 46 -20", stroke: "#8aa0b0", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g);
  el("rect", { x: -32, y: -120, width: 64, height: 140, rx: 32, fill: C.navy, ...OUT }, g);
  el("path", { d: "M-32 -60 H32 M-32 -40 H32", stroke: C.gold, "stroke-width": 6 }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) el("circle", { cx: -14 + c * 14, cy: -100 + r * 14, r: 3.5, fill: "#5b7394" }, g);
  el("path", { d: "M-20 -2 q8 8 16 0", stroke: C.cream, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
  el("circle", { cx: -24, cy: -14, r: 4, fill: C.ink }, g);
  [[70, -110, 0], [100, -50, 1], [-84, -90, 1]].forEach(([x, y, d], k) => { const n = P("note" + k, { pivot: [x, y] }); const nn = note(n, k === 1 ? C.mint : C.gold, !!d); tf(nn, `translate(${x} ${y})`); });
});
RIG("p_lectern", (P) => {
  const g = P("base");
  el("path", { d: "M-80 -40 L80 -40 L60 140 L-60 140 Z", fill: C.brown, ...OUT }, g);
  el("path", { d: "M-100 -70 L100 -70 L90 -36 L-90 -36 Z", fill: C.brown2, ...OUT }, g);
  el("path", { d: "M-36 20 H36 M-30 60 H30", stroke: C.brown2, "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("circle", { cx: 0, cy: 40, r: 22, fill: C.gold, ...OUT }, g);
  el("path", { d: "M0 26 V54 M-10 36 H10", stroke: C.ink, "stroke-width": 4, "stroke-linecap": "round" }, g);
  holly(g, -84, -70, 1.1);
  const m = P("mic", { pivot: [60, -70] });
  el("path", { d: "M60 -70 C60 -110 40 -130 20 -150", stroke: C.ink, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, m);
  el("rect", { x: 0, y: -186, width: 34, height: 52, rx: 17, transform: "rotate(-30 17 -160)", fill: C.navy, ...OUT }, m);
  const w = P("waves", { pivot: [-10, -190] });
  el("path", { d: "M-20 -200 q-12 10 -4 24 M-40 -214 q-20 18 -6 44", stroke: C.goldLight, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, w);
});
RIG("p_tv", (P) => {
  const an = P("antenna", { pivot: [0, -96] });
  el("path", { d: "M-40 -130 L0 -96 L40 -140", stroke: C.ink, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, an);
  el("circle", { cx: -40, cy: -130, r: 8, fill: C.gold, ...O3 }, an);
  el("circle", { cx: 40, cy: -140, r: 8, fill: C.gold, ...O3 }, an);
  const g = P("tv");
  el("rect", { x: -150, y: -100, width: 300, height: 200, rx: 34, fill: C.teal, ...OUT }, g);
  el("rect", { x: -124, y: -76, width: 196, height: 152, rx: 22, fill: C.navy2, ...OUT }, g);
  el("path", { d: "M-108 -60 q20 -8 40 -6", stroke: "#fff", "stroke-width": 5, fill: "none", "stroke-linecap": "round", opacity: 0.6 }, g);
  el("circle", { cx: 112, cy: -40, r: 13, fill: C.gold, ...O3 }, g);
  el("circle", { cx: 112, cy: 0, r: 13, fill: C.mint, ...O3 }, g);
  el("path", { d: "M100 40 H124 M100 54 H124", stroke: C.ink, "stroke-width": 4, "stroke-linecap": "round" }, g);
  el("path", { d: "M-110 100 l-14 30 M110 100 l14 30", stroke: C.ink, "stroke-width": 10, "stroke-linecap": "round" }, g);
  const pl = P("play", { pivot: [-26, 0] });
  el("circle", { cx: -26, cy: 0, r: 44, fill: "#2c4a70", opacity: 0.9 }, pl);
  el("path", { d: "M-46 -30 L20 0 L-46 30 Z", fill: C.gold, ...OUT }, pl);
});
RIG("p_wallet", (P) => {
  const g = P("wallet", { pivot: [0, 80] });
  el("rect", { x: -120, y: -70, width: 240, height: 150, rx: 26, fill: C.teal, ...OUT }, g);
  el("path", { d: "M-120 -30 H120", stroke: C.teal2, "stroke-width": 6 }, g);
  el("path", { d: "M40 -6 H130 V46 H40 Q20 46 20 20 Q20 -6 40 -6 Z", fill: C.teal2, ...OUT }, g);
  el("circle", { cx: 50, cy: 20, r: 10, fill: C.gold, ...O3 }, g);
  el("path", { d: "M-80 -10 q10 -10 20 0 M-40 -10 q10 -10 20 0", stroke: C.ink, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g);
  el("path", { d: "M-70 30 q20 -14 40 0", stroke: C.ink, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g);
  el("path", { d: "M-20 -2 C-30 16 -10 22 -18 34", stroke: C.blue, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g);
  const mo = P("moth", { pivot: [60, -120] });
  const m = el("g", { transform: "translate(60 -120)" }, mo);
  el("ellipse", { cx: -16, cy: 0, rx: 18, ry: 12, fill: C.ice, ...O3 }, m);
  el("ellipse", { cx: 16, cy: 0, rx: 18, ry: 12, fill: C.ice, ...O3 }, m);
  el("ellipse", { cx: 0, cy: 2, rx: 6, ry: 14, fill: C.snowShade, ...O3 }, m);
  el("path", { d: "M-4 -12 l-6 -10 M4 -12 l6 -10", stroke: C.ink, "stroke-width": 3, "stroke-linecap": "round" }, m);
});
RIG("p_phone", (P) => {
  const g = P("phone", { pivot: [0, 140] });
  el("rect", { x: -80, y: -150, width: 160, height: 290, rx: 30, fill: C.navy2, ...OUT }, g);
  el("rect", { x: -64, y: -120, width: 128, height: 226, rx: 12, fill: C.ice, ...O3 }, g);
  el("rect", { x: -20, y: -140, width: 40, height: 8, rx: 4, fill: "#3b4d66" }, g);
  [[-50, -100, 80, C.snow], [-20, -54, 74, C.mint], [-50, -8, 90, C.snow], [-14, 38, 68, C.mint]].forEach(([x, y, w, c], k) => {
    const b = P("bubble" + k, { pivot: [x + w / 2, y + 16] });
    el("rect", { x, y, width: w, height: 32, rx: 12, fill: c, ...O3 }, b);
  });
  const bd = P("badge", { pivot: [78, -140] });
  el("circle", { cx: 78, cy: -140, r: 36, fill: C.berry, ...OUT }, bd);
  el("text", { x: 78, y: -127, "text-anchor": "middle", "font-family": "Playpen Sans", "font-weight": 700, "font-size": 36, fill: "#fff" }, bd).textContent = "99+";
});
RIG("p_camera", (P) => {
  const g = P("camera", { pivot: [0, 110] });
  el("rect", { x: -140, y: -70, width: 280, height: 180, rx: 30, fill: C.teal, ...OUT }, g);
  el("path", { d: "M-60 -70 L-40 -110 H40 L60 -70 Z", fill: C.teal2, ...OUT }, g);
  el("circle", { cx: 0, cy: 20, r: 70, fill: C.navy2, ...OUT }, g);
  el("circle", { cx: 0, cy: 20, r: 46, fill: "#3b5a80", ...O3 }, g);
  el("circle", { cx: -14, cy: 4, r: 12, fill: "#fff", opacity: 0.8 }, g);
  el("rect", { x: -120, y: -48, width: 40, height: 14, rx: 5, fill: C.cream, ...O3 }, g);
  el("rect", { x: 90, y: -50, width: 32, height: 20, rx: 5, fill: C.gold, ...O3 }, g);
  const f = P("flash", { pivot: [106, -40], pad: 60 });
  el("circle", { cx: 106, cy: -40, r: 50, fill: "#fffbe6", filter: "url(#glow)" }, f);
  el("path", { d: sparkle(30), transform: "translate(106 -40)", fill: "#fff" }, f);
});
RIG("p_cash", (P) => {
  const g = P("bills", { pivot: [0, 0] });
  for (let k = 2; k >= 0; k--) {
    const b = el("g", { transform: `translate(${k * 14 - 20} ${-k * 26}) rotate(${-6 + k * 6})` }, g);
    el("rect", { x: -120, y: -56, width: 240, height: 112, rx: 12, fill: k ? "#7fc9a0" : C.mint, ...OUT }, b);
    el("rect", { x: -100, y: -38, width: 200, height: 76, rx: 30, fill: "none", stroke: C.green2, "stroke-width": 4 }, b);
    el("circle", { cx: 0, cy: 0, r: 26, fill: C.green, ...O3 }, b);
    el("text", { x: 0, y: 11, "text-anchor": "middle", "font-family": "Caprasimo", "font-size": 32, fill: C.cream }, b).textContent = "Rp";
  }
  [[110, 70], [150, 40], [130, 96]].forEach(([x, y], k) => {
    const c = P("coin" + k, { pivot: [x, y] });
    el("circle", { cx: x, cy: y, r: 24, fill: C.gold, ...OUT }, c);
    el("circle", { cx: x, cy: y, r: 14, fill: "none", stroke: C.gold2, "stroke-width": 4 }, c);
  });
});
RIG("p_quiz", (P) => {
  const cols = [C.berry, C.blue, C.gold, C.green];
  const shapes = ["M0 -26 L26 20 L-26 20 Z", "M0 -26 L26 0 L0 26 L-26 0 Z", "M-22 -22 H22 V22 H-22 Z", null];
  [[-80, -60], [80, -60], [-80, 60], [80, 60]].forEach(([x, y], k) => {
    const t = P("tile" + k, { pivot: [x, y] });
    el("rect", { x: x - 70, y: y - 50, width: 140, height: 100, rx: 20, fill: cols[k], ...OUT }, t);
    if (shapes[k]) el("path", { d: shapes[k], transform: `translate(${x} ${y})`, fill: "#fff", ...O3 }, t);
    else el("circle", { cx: x, cy: y, r: 24, fill: "#fff", ...O3 }, t);
  });
  const q = P("q", { pivot: [0, -150] });
  el("circle", { cx: 0, cy: -150, r: 50, fill: C.cream, ...OUT }, q);
  el("text", { x: 0, y: -126, "text-anchor": "middle", "font-family": "Caprasimo", "font-size": 72, fill: C.navy }, q).textContent = "?";
});
RIG("p_gift", (P) => {
  const g = P("box", { pivot: [0, 100] });
  el("rect", { x: -110, y: -60, width: 220, height: 160, rx: 10, fill: C.teal, ...OUT }, g);
  el("rect", { x: -20, y: -60, width: 40, height: 160, fill: C.gold, ...O3 }, g);
  [[-70, 0], [60, 40], [-60, 60], [70, -20]].forEach(([x, y]) => el("path", { d: star5(10, 5), transform: `translate(${x} ${y})`, fill: C.cream }, g));
  const l = P("lid", { pivot: [0, -56] });
  el("rect", { x: -126, y: -100, width: 252, height: 46, rx: 10, fill: C.teal, ...OUT }, l);
  el("rect", { x: -20, y: -100, width: 40, height: 46, fill: C.gold, ...O3 }, l);
  el("path", { d: "M0 -100 C-40 -170 -110 -130 -40 -96 Z M0 -100 C40 -170 110 -130 40 -96 Z", fill: C.gold, ...OUT }, l);
  el("circle", { cx: 0, cy: -100, r: 14, fill: C.gold2, ...O3 }, l);
});
RIG("p_envelope", (P) => {
  const g = P("env", { pivot: [0, 90] });
  el("rect", { x: -140, y: -90, width: 280, height: 180, rx: 14, fill: C.cream, ...OUT }, g);
  el("path", { d: "M-140 -80 L0 20 L140 -80", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linejoin": "round" }, g);
  el("path", { d: "M-140 90 L-40 -6 M140 90 L40 -6", stroke: C.snowShade, "stroke-width": 4 }, g);
  el("path", { d: "M70 -150 C150 -150 160 -60 120 -40", stroke: C.gold, "stroke-width": 5, "stroke-dasharray": "6 10", fill: "none", "stroke-linecap": "round" }, g);
  const h = P("heart", { pivot: [0, 18] });
  el("path", { d: "M0 48 C-20 30 -40 14 -24 0 C-14 -8 -4 -2 0 8 C4 -2 14 -8 24 0 C40 14 20 30 0 48 Z", fill: C.berry, ...O3 }, h);
  const s = P("hat", { pivot: [88, -108] });
  el("path", { d: "M60 -110 C70 -170 130 -180 150 -140 L136 -130 C126 -144 110 -146 114 -110 Z", fill: C.berry, ...OUT }, s);
  el("rect", { x: 52, y: -118, width: 72, height: 20, rx: 10, fill: C.snow, ...O3 }, s);
  el("circle", { cx: 150, cy: -136, r: 12, fill: C.snow, ...O3 }, s);
});
RIG("p_bowl", (P) => {
  ["steam0", "steam1", "steam2"].forEach((n, k) => {
    const x = -40 + k * 40;
    const s = P(n, { pivot: [x, -140] });
    el("path", { d: `M${x} ${-100 + (k === 1 ? -10 : 0)} q-12 -20 0 -40 q12 -20 0 -40`, stroke: C.ice, "stroke-width": 6, fill: "none", "stroke-linecap": "round", opacity: 0.85 }, s);
  });
  const g = P("bowl");
  el("path", { d: "M-130 0 H130 C130 80 70 120 0 120 C-70 120 -130 80 -130 0 Z", fill: C.teal, ...OUT }, g);
  el("path", { d: "M-110 40 Q0 70 110 40", stroke: C.teal2, "stroke-width": 6, fill: "none" }, g);
  el("path", { d: "M-120 2 C-110 -60 -40 -80 0 -76 C40 -80 110 -60 120 2 Z", fill: C.snow, ...OUT }, g);
  [[-60, -30], [-20, -50], [30, -40], [70, -20], [0, -20], [-90, -10]].forEach(([x, y]) => el("path", { d: `M${x} ${y} q6 -4 12 0`, stroke: C.snowShade, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, g));
  el("path", { d: "M-80 20 q8 -6 16 0 M60 22 q8 -6 16 0", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
  el("path", { d: "M-14 40 q14 10 28 0", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
});
RIG("p_santahat", (P) => {
  const g = P("hat", { pivot: [0, 66] });
  el("path", { d: "M-110 60 C-100 -60 0 -140 120 -100 L100 -70 C40 -90 20 -40 90 60 Z", fill: C.berry, ...OUT }, g);
  el("path", { d: "M-60 0 q30 -60 90 -80", stroke: "#f07a82", "stroke-width": 8, fill: "none", "stroke-linecap": "round" }, g);
  el("rect", { x: -130, y: 40, width: 250, height: 54, rx: 27, fill: C.snow, ...OUT }, g);
  [[-90, 60], [-30, 70], [40, 62], [90, 70]].forEach(([x, y]) => el("path", { d: `M${x} ${y} q8 -6 16 0`, stroke: C.snowShade, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g));
  const p = P("pom", { pivot: [112, -96] });
  el("circle", { cx: 122, cy: -92, r: 30, fill: C.snow, ...OUT }, p);
});
RIG("p_stage", (P) => {
  const g = P("stage");
  el("path", { d: "M-170 -150 H170 V120 H-170 Z", fill: C.navy2, ...OUT }, g);
  const st = P("star", { pivot: [0, 10] });
  el("path", { d: star5(52, 24), transform: "translate(0 10)", fill: C.gold, ...OUT }, st);
  el("circle", { cx: -12, cy: 10, r: 5, fill: C.ink }, st);
  el("circle", { cx: 12, cy: 10, r: 5, fill: C.ink }, st);
  el("path", { d: "M-10 24 q10 10 20 0", stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, st);
  el("circle", { cx: -24, cy: 22, r: 6, fill: C.pink }, st);
  el("circle", { cx: 24, cy: 22, r: 6, fill: C.pink }, st);
  const cl = P("curL", { pivot: [-170, -150] });
  el("path", { d: "M-170 -150 C-150 -40 -120 40 -60 120 H-170 Z", fill: C.berry, ...OUT }, cl);
  const cr = P("curR", { pivot: [170, -150] });
  el("path", { d: "M170 -150 C150 -40 120 40 60 120 H170 Z", fill: C.berry, ...OUT }, cr);
  const t = P("top");
  el("path", { d: "M-180 -160 H180 V-120 Q150 -100 120 -120 Q90 -100 60 -120 Q30 -100 0 -120 Q-30 -100 -60 -120 Q-90 -100 -120 -120 Q-150 -100 -180 -120 Z", fill: C.gold, ...OUT }, t);
  el("path", { d: "M-200 120 H200 V150 H-200 Z", fill: C.brown2, ...OUT }, t);
});
RIG("p_drum", (P) => {
  const g = P("drum");
  el("path", { d: "M-110 -40 V60 C-110 100 110 100 110 60 V-40", fill: C.teal, ...OUT }, g);
  for (let k = 0; k < 6; k++) el("path", { d: `M${-110 + k * 44} -30 L${-88 + k * 44} 80`, stroke: C.gold, "stroke-width": 5 }, g);
  el("ellipse", { cx: 0, cy: -40, rx: 110, ry: 34, fill: C.cream, ...OUT }, g);
  const a = P("stickL", { pivot: [-60, -150] });
  el("path", { d: "M-60 -150 L-10 -50", stroke: C.ink, "stroke-width": 14, "stroke-linecap": "round" }, a);
  el("path", { d: "M-60 -150 L-10 -50", stroke: C.brown, "stroke-width": 7, "stroke-linecap": "round" }, a);
  el("circle", { cx: -60, cy: -150, r: 12, fill: C.cream, ...O3 }, a);
  const b = P("stickR", { pivot: [70, -160] });
  el("path", { d: "M70 -160 L14 -48", stroke: C.ink, "stroke-width": 14, "stroke-linecap": "round" }, b);
  el("path", { d: "M70 -160 L14 -48", stroke: C.brown, "stroke-width": 7, "stroke-linecap": "round" }, b);
  el("circle", { cx: 70, cy: -160, r: 12, fill: C.cream, ...O3 }, b);
});

/* ================= EKSPOR RIG ================= */
window.__rigs = Object.keys(RIGS);
function buildRig(name) {
  clear(); seed = 2026;
  const g = el("g", {}, root);
  const parts = [];
  RIGS[name].build(mkP(g, parts));
  parts.forEach((p) => boil(p.g, "wob0"));
  return parts;
}
function partBox(p) {
  const b = p.g.getBBox();
  return { x: b.x - p.pad, y: b.y - p.pad, w: b.width + 2 * p.pad, h: b.height + 2 * p.pad };
}
window.__rigInfo = (name) => {
  const parts = buildRig(name);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const out = parts.map((p) => {
    const b = p.g.getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    return p.name;
  });
  return { parts: out, bbox: [x0, y0, x1 - x0, y1 - y0] };
};
window.__rigPart = (name, part) => {
  const parts = buildRig(name);
  parts.forEach((p) => { if (p.name !== part) p.g.setAttribute("display", "none"); });
  const p = parts.find((q) => q.name === part);
  const b = partBox(p);
  let vb;
  if (p.pivot) {
    const [px, py] = p.pivot;
    let hx = Math.max(px - b.x, b.x + b.w - px), hy = Math.max(py - b.y, b.y + b.h - py);
    if (p.sq) hx = hy = Math.max(hx, hy);
    vb = [px - hx, py - hy, 2 * hx, 2 * hy];
  } else vb = [b.x, b.y, b.w, b.h];
  const sc = RIGS[name].scale || 2;
  stage.setAttribute("viewBox", vb.join(" "));
  stage.setAttribute("width", Math.ceil(vb[2] * sc / 2));
  stage.setAttribute("height", Math.ceil(vb[3] * sc / 2));
  return { vb, sc };
};

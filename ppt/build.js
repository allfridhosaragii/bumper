// Susun PPT versi 1 (warna navy/teal/emas) – revisi 2.
// node build.js  ->  out/raw.pptx + out/anim.json  (lalu: python3 post.py out/raw.pptx out/HASIL.pptx)
//
// Semua gerak memakai animasi ASLI PowerPoint (tanpa GIF) supaya halus mengikuti refresh rate layar.
// Karakter & properti dipecah per bagian (kepala, lengan, sayap, api lilin, ...) dari assets/rigs.json.
// Dalam satu lagu slide disambung transisi Morph: objek bernama "!!..." yang sama berpindah/berubah
// dengan mulus (kamera bergeser, rombongan berjalan, lilin menyala satu per satu, kado menumpuk).
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { slides } = require("./content");

const RED = process.env.THEME === "red";
const A = (f) => path.join(__dirname, RED ? "assets_red" : "assets", f);
const TITLES = JSON.parse(fs.readFileSync(A("titles.json"), "utf8"));
const RIGS = JSON.parse(fs.readFileSync(A("rigs.json"), "utf8"));
const W = 13.333, H = 7.5, U = 1 / 144; // 1 satuan gambar = 1/144 inci (1920 = lebar slide)
const FONT = "Arial Rounded MT Bold";
const COL = RED ? { navy: "5F0D15", navy2: "3A0509", teal: "8E1B25", teal2: "6C1019", gold: "F6B73C", gold2: "D98D22", cream: "FBEFD9", white: "FFFFFF", ink: "45090F", mint: "86D0AB", ice: "F1CFC0" } : { navy: "172A40", navy2: "0E1E2E", teal: "2F6F74", teal2: "24525A", gold: "F4C14F", gold2: "D8952E", cream: "FBF3E4", white: "FFFFFF", ink: "0B1A21", mint: "8FD6B8", ice: "DBE9F3" };

function dims(file) {
  const b = fs.readFileSync(A(file));
  if (b.slice(0, 4).toString("hex") === "89504e47") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  // JPEG: cari SOF
  let i = 2;
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error("dims? " + file);
}
const aspect = (f) => { const [w, h] = dims(f); return w / h; };

// ------------------------------------------------------------------ slide & animasi
const ANIM = {};
let cur = null;
function reg(spec) {
  const key = "a" + ++cur.k;
  cur.objs[key] = spec || {};
  return key;
}
function pic(file, x, y, w, h, spec = {}, extra = {}) {
  cur.s.addImage({ path: A(file), x, y, w, h, objectName: reg(spec), rotate: extra.rot || undefined, flipH: extra.flipH || undefined, transparency: extra.tr, altText: extra.alt || "" });
  return { x, y, w, h };
}
function fitPic(file, bx, by, bw, bh, spec, align = "c", extra) {
  const a = aspect(file);
  let w = bw, h = bw / a;
  if (h > bh) { h = bh; w = bh * a; }
  const x = align === "l" ? bx : align === "r" ? bx + bw - w : bx + (bw - w) / 2;
  return pic(file, x, by + (bh - h) / 2, w, h, spec, extra);
}
function shape(kind, o, spec = {}) {
  cur.s.addShape(kind, { ...o, objectName: reg(spec) });
}
function text(runs, o, spec = {}) {
  cur.s.addText(runs, { isTextBox: true, fontFace: FONT, color: COL.white, margin: 0, valign: "middle", align: "center", fit: "none", ...o, objectName: reg(spec) });
}

// gerak berulang (dibaca post.py)
const swing = (a, p, ph = 0) => ({ type: "swing", a, p, ph });
const pulse = (p, ph = 0) => ({ type: "pulse", p, ph });
const breathe = (s, p, ph = 0, sy) => ({ type: "breathe", s, sy: sy || s, p, ph });
const spin = (p, cw = true) => ({ type: "spin", p, cw });
const kf = (attr, keys, p, ph = 0, ease = true) => ({ type: "kf", attr, keys, p, ph, ease });
const bobY = (a, p, ph = 0) => kf("y", [[0, 0], [0.5, -a], [1, 0]], p, ph);
const drift = (attr, by, p, ph = 0) => ({ type: "drift", attr, by, p, ph });

// ------------------------------------------------------------------ rig (karakter per bagian)
// tiap bagian: viewBox berpusat di titik putarnya -> PowerPoint memutar/menskala di titik itu.
function partLoops(rig, part, mode, P, flip) {
  const sg = flip ? -1 : 1;
  const ph = (p) => (P * 373) % p;
  const kid = /^kid/.test(rig);
  const headSwing = () => {
    if (rig === "shepherd") return swing(5, 2600, ph(2600));
    return swing(mode === "walk" ? 5 : 7, mode === "walk" ? 1300 : 2200, ph(2200));
  };
  if (part === "lids") { // diam: tipis 2% (tak terlihat); kedip: membesar sekejap ke ukuran penuh
    const bp = 3400 + (P * 977) % 2600, a = 0.5, b = a + 70 / bp, c = b + 90 / bp;
    return [headSwing(), kf("h", [[0, 1], [a, 1], [b, 50], [c, 1], [1, 1]], bp, (P * 541) % bp, false)];
  }
  if (part === "mouth") return [headSwing(), breathe(1.0, mode === "walk" ? 520 : 460 + (P * 61) % 200, ph(460), 0.55)];
  if (kid) {
    if (part === "head") return [headSwing()];
    if (part === "arm") {
      if (rig === "kidGuitar") return [swing(12 * sg, 440, ph(440))];
      if (rig === "kidSanta") return [swing(24 * sg, 1000, ph(1000))];
      return [swing(6 * sg, 2600, ph(2600))];
    }
    if (part === "flame") return [breathe(1.12, 640, ph(640), 1.18)];
    if (part === "glow") return [pulse(1500, ph(1500))];
    return [];
  }
  switch (rig) {
    case "shepherd": return part === "head" ? [swing(5, 2600, ph(2600))] : [];
    case "shepherdSleepy": return part === "head" ? [swing(5, 4400, ph(4400))] : [];
    case "snowman": return part === "arm" ? [swing(16 * sg, 1500, ph(1500))] : part === "head" ? [swing(6, 2600, ph(2600))] : [];
    case "sheep": return part === "head" ? [swing(10, 1800, ph(1800))] : [];
    case "sheepSleep": return part === "body" ? [breathe(1.0, 3600, ph(3600), 1.035)] : part === "head" ? [swing(3, 3600, ph(3600))] : [];
    case "zzz": { const i = +part[1] - 1; return [pulse(1500, i * 500), kf("y", [[0, 0.004], [0.5, -0.006], [1, 0.004]], 3000, i * 1000)]; }
    case "angelTrumpet": case "angelStar":
      if (part === "wingL") return [swing(16 * sg, 720)];
      if (part === "wingR") return [swing(-16 * sg, 720)];
      if (part === "halo") return [pulse(1800)];
      return [];
    case "dog": return part === "tail" ? [swing(26 * sg, 380)] : part === "head" ? [swing(6, 2000, ph(2000))] : [];
    case "star": return part === "glow" ? [pulse(2400, ph(2400))] : part === "rays" ? [spin(26000)] : [breathe(1.07, 2400, ph(2400))];
    case "moon": return part === "glow" ? [pulse(3200)] : [swing(4, 5200)];
    case "stable": return part === "halo" ? [pulse(2000)] : part === "ring" ? [breathe(1.1, 2000)] : [];
    case "church": return part === "bell" ? [swing(14, 1300)] : part === "dings" ? [pulse(650)] : part === "windows" ? [pulse(2600)] : [];
    case "lantern": return part === "glow" ? [pulse(1600, ph(1600))] : part === "flame" ? [breathe(1.12, 700, ph(700), 1.16)] : [];
    case "candleT": case "candleM": case "candleS": case "candleXS":
      if (part === "glow") return [pulse(mode === "calm" ? 2600 : 1500, ph(1500))];
      if (part === "flame") return [swing(5, mode === "calm" ? 1600 : 900, ph(900)), breathe(1.06, mode === "calm" ? 2200 : 700, ph(700), 1.12)];
      return [];
    case "tree": return part === "lightsA" ? [pulse(1200)] : part === "lightsB" ? [pulse(1200, 600)] : part === "top" ? [swing(8, 2400)] : [];
    case "garland": case "stringLights": return part === "glowA" ? [pulse(1300)] : part === "glowB" ? [pulse(1300, 650)] : [];
    case "bunting": return [swing(2.5, 2800, +part.slice(-1) * 450)];
    case "curtainL": return [swing(1.2 * sg, 6400, P * 900)];
    // properti
    case "p_bible":
      if (part === "cross") return [breathe(1.06, 2600)];
      if (part === "flipR") return [kf("w", [[0, 1], [0.3, 0.02], [1, 0.02]], 3400), kf("h", [[0, 1], [0.15, 1.07], [0.3, 1], [1, 1]], 3400)];
      if (part === "flipL") return [kf("w", [[0, 0.02], [0.3, 0.02], [0.6, 1], [1, 1]], 3400), kf("h", [[0, 1], [0.3, 1], [0.45, 1.07], [0.6, 1], [1, 1]], 3400)];
      return [];
    case "p_bell": return part === "bell" ? [swing(16, 1200)] : part === "waves" ? [pulse(600)] : [];
    case "p_masks": return part === "sad" ? [swing(7, 2800)] : part === "happy" ? [swing(-7, 2800, 700)] : [];
    case "p_apple": return part === "apple" ? [swing(4, 2600)] : part === "leaf" ? [swing(12, 1800)] : part === "snake" ? [swing(10, 1300)] : [];
    case "p_guitar": return [swing(6, 900)];
    case "p_dove": return part === "wing" ? [swing(28, 650)] : [];
    case "p_mic": return part === "mic" ? [swing(4, 2400)] : [kf("y", [[0, 0.006], [0.5, -0.012], [1, 0.006]], 2000, +part.slice(-1) * 600), pulse(1000, +part.slice(-1) * 300)];
    case "p_lectern": return part === "waves" ? [pulse(700)] : part === "mic" ? [swing(3, 2400)] : [];
    case "p_tv": return part === "antenna" ? [swing(7, 1100)] : part === "play" ? [breathe(1.12, 1000)] : [];
    case "p_wallet": return part === "wallet" ? [swing(3, 2600)] : [kf("x", [[0, 0], [0.5, 0.025], [1, 0]], 3000), kf("y", [[0, 0], [0.25, -0.02], [0.5, 0], [0.75, -0.02], [1, 0]], 3000)];
    case "p_phone":
      if (part === "phone") return [{ type: "rotseq", p: 1800, segs: [[0, 70, 4], [70, 140, -8], [210, 140, 8], [350, 70, -4]] }];
      if (part === "badge") return [breathe(1.15, 800)];
      return [kf("x", [[0, 0], [0.5, 0.004], [1, 0]], 1600, +part.slice(-1) * 400)];
    case "p_camera": return part === "flash" ? [kf("w", [[0, 0.02], [0.05, 1.15], [0.22, 0.02], [1, 0.02]], 2600), kf("h", [[0, 0.02], [0.05, 1.15], [0.22, 0.02], [1, 0.02]], 2600)] : [swing(3, 2600)];
    case "p_cash": return part === "bills" ? [swing(3, 2200)] : [kf("y", [[0, 0], [0.2, -0.03], [0.4, 0], [1, 0]], 1800, +part.slice(-1) * 300)];
    case "p_quiz": return part === "q" ? [swing(10, 1400)] : [breathe(1.06, 1600, +part.slice(-1) * 400)];
    case "p_gift": return part === "lid" ? [kf("y", [[0, 0], [0.12, -0.025], [0.24, 0], [0.32, -0.01], [0.4, 0], [1, 0]], 2000)] : [];
    case "p_envelope": return part === "heart" ? [breathe(1.15, 900)] : part === "hat" ? [swing(8, 2000)] : [swing(3, 2600)];
    case "p_bowl": return part === "bowl" ? [] : [pulse(1400, +part.slice(-1) * 460), swing(6, 1400, +part.slice(-1) * 460)];
    case "p_santahat": return part === "pom" ? [swing(14, 1200)] : part === "hat" ? [swing(4, 2400)] : [];
    case "p_stage": return part === "star" ? [breathe(1.12, 1400)] : part === "curL" ? [swing(2, 3000)] : part === "curR" ? [swing(-2, 3000)] : [];
    case "p_drum": return part === "stickL" ? [swing(22, 500)] : part === "stickR" ? [swing(-22, 500, 250)] : [];
  }
  return [];
}

// o: {cx, bottom, h, flip, id, mode, P, enter:{k,d,t}, bob:[a,p], skip:[...], only:[...], partIn:{part:{...}}}
function rig(name, o) {
  const r = RIGS[name];
  if (!r) throw new Error("rig? " + name);
  const [bx, by, bw, bh] = r.bbox;
  const k = (o.k || o.h / bh);
  const ox = o.x0 != null ? o.x0 : o.cx - (bx + bw / 2) * k;
  const oy = o.y0 != null ? o.y0 : o.bottom - (by + bh) * k;
  const flipC = o.cx != null ? o.cx : ox + (bx + bw / 2) * k;
  for (const p of r.parts) {
    if (o.skip && o.skip.includes(p.name)) continue;
    if (o.only && !o.only.includes(p.name)) continue;
    const [vx, vy, vw, vh] = p.vb;
    let x = ox + vx * k;
    const y = oy + vy * k, w = vw * k, h = vh * k;
    if (o.flip) x = 2 * flipC - (x + w);
    const loops = o.still ? [] : partLoops(name, p.name, o.mode, o.P || 0, o.flip).slice();
    if (o.bob && !o.still) loops.push(bobY(o.bob[0], o.bob[1], o.bob[2] || 0));
    const spec = { loops };
    if (o.id) spec.name = `!!${o.id}.${p.name}`;
    const pin = (o.partIn && o.partIn[p.name]) || o.enter;
    if (pin) spec.in = pin;
    if (o.ls != null) spec.ls = o.ls;
    if (p.name === "lids") pic(p.file, x, y + h * 0.49, w, h * 0.02, spec, { flipH: o.flip, alt: "" });
    else pic(p.file, x, y, w, h, spec, { flipH: o.flip, alt: "" });
  }
  return { w: bw * k, h: bh * k };
}
// rig di dalam kotak (dipusatkan)
function rigFit(name, bx, by, bw, bh, o = {}) {
  const [, , rw, rh] = RIGS[name].bbox;
  const h = Math.min(bh, (bw * rh) / rw);
  return rig(name, { ...o, cx: bx + bw / 2, bottom: by + (bh + h) / 2, h });
}

// ------------------------------------------------------------------ lapisan umum
function bgImg(file, shiftX = 0, id = "bg") {
  const big = /^bg[A-H]|bgVerse/.test(file);
  const w = big ? W * 1.1 : W, h = big ? H * 1.1 : H;
  // kamera "bernapas": zoom sangat pelan (Ken Burns)
  pic(file, (W - w) / 2 + shiftX, (H - h) / 2, w, h, { name: "!!" + id, loops: [breathe(1.025, 16000)] });
  const air = cur.air || {};
  if (air.clouds) pic("cloudsFar.png", 0, 0.35, 2 * W, 520 * U, { name: "!!clouds", loops: [drift("x", -1.0, 140000)] });
}
// lapisan udara depan: debu cahaya naik, bokeh, sinar lembut (dipanggil sebelum logo)
function airFront() {
  const air = cur.air || {};
  if (cur.airDone) return;
  cur.airDone = true;
  if (air.rays) { const S = 2800 * U; pic("raysSoft.png", W / 2 - S / 2, -0.5 - S / 2, S, S, { name: "!!rays", loops: [swing(3, 18000), pulse(8000)] }); }
  if (air.dust) pic("dustUp.png", 0, 0, W, 2 * H, { name: "!!dust", loops: [drift("y", -1.0, air.dustP || 34000)] });
  if (air.bokeh) pic("bokeh.png", 0, 0, W, H, { name: "!!bokeh", loops: [pulse(7000), kf("x", [[0, 0], [0.5, 0.012], [1, 0]], 20000)] });
}
function fgImg(file, top, shiftX = 0, id = "fg") {
  const [pw, ph] = dims(file);
  const w = pw * U, h = ph * U;
  const air = cur.air || {};
  if (air.mist && !cur.mistDone && id === "fg") { cur.mistDone = true; pic("mist.png", 0, top - 0.55, 2 * W, 300 * U, { name: "!!mist", loops: [drift("x", -1.0, 80000)] }); }
  pic(file, (W - w) / 2 + shiftX, top, w, h, { name: "!!" + id });
}
function twinkles(set = "ABC", slow = 1) {
  const per = { A: 1900, B: 2600, C: 3300 };
  for (const c of set) pic("tw" + c + ".png", 0, 0, W, 820 * U, { name: "!!tw" + c, loops: [pulse(per[c] * slow, (c.charCodeAt(0) * 311) % 1000)] });
}
// salju: ubin periodik 1920x2160 (pola berulang 2x) -> geser 1 tinggi slide lalu ulang tanpa sambungan
function snow(kind, p, sway = 0) {
  const loops = [drift("y", 1.0, p)];
  if (sway) loops.push(kf("x", [[0, 0], [0.5, sway], [1, 0]], p / 3));
  pic(kind + ".png", 0, -H, W, 2 * H, { name: "!!" + kind, loops });
}
function logos() {
  airFront();
  shape("roundRect", { x: W / 2 - 0.82, y: 0.1, w: 1.64, h: 0.5, rectRadius: 0.25, fill: { color: COL.cream }, line: { color: COL.ink, width: 1.5 } }, { name: "!!logoPill" });
  cur.s.addImage({ path: path.join(__dirname, "logos.png"), x: W / 2 - 0.72, y: 0.14, w: 1.44, h: 1.44 * (84 / 284), altText: "Logo HKBP, Naposobulung HKBP Manyar, Transformasi HKBP", objectName: reg({ name: "!!logo" }) });
}
function topLights(kind, enter) {
  rig(kind, { x0: 0, y0: 0, k: U, id: kind, enter });
  if (cur.hangs) cur.hangs.forEach(([n, x], i) => hang(n, x, 0.5, null, 6 + i, "hang" + i));
}
function hang(name, x, scale, d, rot, id) {
  const [pw, ph] = dims(name + ".png");
  const w = pw * 0.5 * U * scale, h = ph * 0.5 * U * scale;
  pic(name + ".png", x - w / 2, -h / 2, w, h, { name: id ? "!!" + id : undefined, in: d != null ? { k: "drop", d, t: 1000 } : undefined, loops: [swing(rot, 2000 + ((x * 97) % 900))] });
}
function sparkles(pts, seed = 1, d0 = 300) {
  pts.forEach(([x, y, sz], i) => {
    const f = (i + seed) % 3 === 0 ? "sparkleW.png" : "sparkle.png";
    pic(f, x - sz / 2, y - sz / 2, sz, sz, { in: { k: "zoom", s0: 0.3, d: d0 + i * 140, t: 500 }, loops: [pulse(900 + ((i * 337 + seed * 91) % 900))] });
  });
}
// kilau kecil di sudut judul (muncul setelah judul mendarat, lalu berkelip)
function glints(r, seed = 0) {
  const pts = [[r.x + r.w - 0.1, r.y + 0.12, 0.34], [r.x + 0.15, r.y + r.h - 0.12, 0.26]];
  pts.forEach(([x, y, sz], i) => pic("sparkleW.png", x - sz / 2, y - sz / 2, sz, sz, { in: { k: "zoom", s0: 0.2, d: 1400 + i * 300, t: 500 }, loops: [pulse(1300 + ((seed * 131 + i * 377) % 900)), spin(9000 + i * 2000, i === 0)] }));
}
function shootingStar(y, wait = 2200, p = 7600) {
  const [pw, ph] = dims("shootingStar.png");
  const w = pw * 0.5 * U * 0.9, h = ph * 0.5 * U * 0.9;
  const f = 1300 / p; // terbang 1,3 detik lalu menunggu
  pic("shootingStar.png", -w, y, w, h, { ls: wait, loops: [kf("x", [[0, 0], [f, 1.25], [1, 1.25]], p, 0, false), kf("y", [[0, 0], [f, 0.14], [1, 0.14]], p, 0, false)] });
}
function noteFloat(file, x, y, sc, i, d) {
  const [pw, ph] = dims(file);
  const w = pw * 0.5 * U * sc, h = ph * 0.5 * U * sc;
  pic(file, x, y, w, h, { in: { k: "zoom", s0: 0.4, d, t: 600 }, loops: [kf("y", [[0, 0], [0.5, -0.03], [1, 0]], 2200 + i * 260), swing(10, 1800 + i * 190)] });
}

// ------------------------------------------------------------------ lirik
function wrapLine(line, max) {
  if (line.length <= max) return [line];
  const words = line.split(" ");
  const n = Math.ceil(line.length / max);
  const target = line.length / n;
  const out = [];
  let cur2 = "";
  for (const w of words) {
    if (cur2 && (cur2 + " " + w).length > target + 4 && out.length < n - 1) { out.push(cur2); cur2 = w; }
    else cur2 = cur2 ? cur2 + " " + w : w;
  }
  if (cur2) out.push(cur2);
  return out;
}
// gaya animasi lirik – tiap baris = kotak teks sendiri, dianimasikan utuh (paling andal di PowerPoint).
// bergiliran, dua slide berurutan tidak pernah sama
const LYRIC_FX = [
  (i, n) => ({ k: "rise", d: 150 + i * 230, t: 750, dy: 0.03 }),
  (i, n) => ({ k: "fade", d: 150 + i * 330, t: 800 }),
  (i, n) => ({ k: "softwipe", dir: "left", d: 150 + i * 420, t: 1000 }),
  (i, n) => ({ k: i % 2 ? "slideR" : "slideL", d: 150 + i * 210, t: 800, dy: 0.03 }),
  (i, n) => ({ k: "zoom", s0: 0.9, d: 150 + i * 120, t: 900 }),
  (i, n) => ({ k: "wipe", dir: "up", d: 150 + i * 300, t: 700 }),
  (i, n) => ({ k: "sink", d: 150 + i * 230, t: 750, dy: 0.025 }),
  (i, n) => ({ k: "fade", d: 150 + Math.round(Math.abs(i - (n - 1) / 2) * 2) * 160, t: 900 }),
  (i, n) => ({ k: "settle", d: 150 + i * 160, t: 900 }),
];
const CALM_FX = [ // khusus Malam Kudus: lebih pelan & lembut
  (i) => ({ k: "fade", d: 250 + i * 650, t: 1400 }),
  (i) => ({ k: "softwipe", dir: "left", d: 250 + i * 700, t: 1500 }),
  (i) => ({ k: "sink", d: 250 + i * 600, t: 1300, dy: 0.02 }),
  (i) => ({ k: "zoom", s0: 0.95, d: 250 + i * 450, t: 1600 }),
  (i) => ({ k: "rise", d: 250 + i * 600, t: 1300, dy: 0.02 }),
  (i) => ({ k: "fade", d: 250 + i * 900, t: 1800 }),
];
let lyricNo = 0;
function lyricText(sp, o = {}) {
  const disp = sp.lines.flatMap((l) => wrapLine(l, 27));
  const n = disp.length + (sp.reff ? 0.8 : 0);
  const maxc = Math.max(...disp.map((l) => l.length));
  const BW = o.bw || 9.6, BH = 4.3, BY = 1.25;
  let size = Math.min(48, (BH * 72) / (n * 1.22), (BW * 72) / (maxc * 0.74));
  size = Math.max(30, Math.floor(size));
  pic("lyricGlow.png", (W - 12.5) / 2, BY + BH / 2 - 2.08, 12.5, 4.17, { name: "!!lyricGlow" });
  if (o.dense) pic("lyricGlow.png", (W - 11.5) / 2, BY + BH / 2 - 1.9, 11.5, 3.8, { name: "!!lyricGlow2" });
  const pool = o.calm ? CALM_FX : LYRIC_FX;
  const idx = o.calm ? o.step % pool.length : (lyricNo * 4) % pool.length;
  lyricNo++;
  const lh = (size * 1.22) / 72, rh = (size * 0.62 * 1.3) / 72;
  const rows = (sp.reff ? [{ t: "REFF:", h: rh, fs: Math.round(size * 0.62), c: COL.gold, cs: 4 }] : []).concat(disp.map((t) => ({ t, h: lh, fs: size })));
  const total = rows.reduce((a, r) => a + r.h, 0);
  let y = BY + (BH - total) / 2;
  rows.forEach((r, i) => {
    text(r.t, {
      x: (W - BW) / 2, y, w: BW, h: r.h, fontSize: r.fs, bold: true, charSpacing: r.cs,
      color: r.c || o.color || COL.white,
      shadow: { type: "outer", color: RED ? "1D0A0C" : "081520", blur: 6, offset: 2, angle: 90, opacity: 0.6 },
      glow: r.c ? undefined : o.glow,
    }, { in: pool[idx](i, rows.length) });
    y += r.h;
  });
}

// ------------------------------------------------------------------ Panggilan Beribadah (P / J)
function liturgySlide(sp) {
  const step = sp.step, cam = CAM[step], sh = (f) => -cam * f;
  bgImg("bgA.jpg", sh(0.3));
  twinkles("AB");
  fgImg("fgSnow.png", H - 1.55, sh(0.6));
  rig("dog", { cx: 12.2 + sh(0.6), bottom: 7.28, h: 0.8, id: "ldog", flip: true });
  rig("kidCandle", { cx: 1.1 + sh(0.6), bottom: 7.3, h: 1.4, id: "lk1", P: 1 });
  rig("kidBook", { cx: 2.0 + sh(0.6), bottom: 7.3, h: 1.4, id: "lk2", P: 2 });
  logos();
  const cx = 0.77, cy = 1.2, cw = 11.8, ch = 4.72;
  pic("cardPaper.png", cx, cy, cw, ch, { name: "!!card" });
  const lw = 4.2;
  shape("roundRect", { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, rectRadius: 0.3, fill: { color: COL.teal }, line: { color: COL.ink, width: 2 } }, { name: "!!refPill" });
  text("PANGGILAN BERIBADAH", { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, fontSize: 20, color: COL.cream, charSpacing: 2 }, { name: "!!refText" });
  const TX = cx + 1.45, TW = cw - 1.95, top = cy + 0.5, avail = ch - 0.85, gap = 0.3;
  let size = 34, hs;
  for (; size > 20; size--) {
    hs = sp.rows.map(([r, t]) => Math.ceil(t.length / ((TW * 72) / (size * 0.57))) * ((size * 1.2) / 72));
    if (hs.reduce((a, b) => a + b, 0) + gap * (hs.length - 1) <= avail) break;
  }
  let y = top + (avail - hs.reduce((a, b) => a + b, 0) - gap * (hs.length - 1)) / 2;
  sp.rows.forEach(([r, t], i) => {
    const J = r === "J", d = 300 + i * 1200;
    shape("ellipse", { x: cx + 0.45, y: y + 0.02, w: 0.72, h: 0.72, fill: { color: J ? COL.gold : COL.teal }, line: { color: COL.ink, width: 2 } }, { in: { k: "zoom", s0: 0.5, d, t: 500 } });
    text(r, { x: cx + 0.45, y: y + 0.02, w: 0.72, h: 0.72, fontSize: 28, color: J ? COL.navy : COL.cream }, { in: { k: "zoom", s0: 0.5, d, t: 500 } });
    text(t, { x: TX, y, w: TW, h: hs[i], fontSize: size, bold: J, color: J ? COL.gold : COL.white, align: "left", valign: "top", lineSpacingMultiple: 1.0 }, { in: J ? { k: "rise", d: d + 200, t: 800, dy: 0.02 } : { k: "softwipe", dir: "left", d: d + 200, t: 1200 } });
    y += hs[i] + gap;
  });
}

// ------------------------------------------------------------------ adegan per lagu
const CAM = [0, 0.9, 0.25, -0.8, -0.3, 0.7, -0.5, 0.45, -0.9, 0.15, 0.6, -0.6, 0.3, -0.2, 0.8, -0.4];
const lerpPath = (pts, u) => {
  for (let i = 0; i < pts.length - 1; i++) if (u <= pts[i + 1][0]) { const [u0, v0] = pts[i], [u1, v1] = pts[i + 1]; return v0 + ((v1 - v0) * (u - u0)) / (u1 - u0); }
  return pts[pts.length - 1][1];
};
const MOUNT_PATH = [[0, 445], [256, 410], [512, 385], [768, 350], [1024, 340], [1280, 300], [1536, 262], [1792, 240], [2048, 215], [2304, 165]];

function walkerIn(isNew, d) { return isNew ? { k: "fade", d, t: 700 } : undefined; }

const SCENES = {
  A(step, kind) { // desa: rombongan penyanyi berjalan menuju gereja
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgA.jpg", sh(0.3));
    twinkles("AB");
    shootingStar(0.75, 3500 + step * 700, 11000);
    rig("church", { cx: 12.3 + sh(0.45), bottom: 6.75, h: 2.35, id: "church" });
    fgImg("fgSnow.png", H - 1.55, sh(0.6));
    const lead = 2.7 + step * 1.5;
    const walk = { mode: "walk", bob: [0.006, 620] };
    rig("dog", { cx: lead + 0.75 + sh(0.6), bottom: 7.28, h: 0.82, id: "dog", ...walk, bob: [0.008, 420] });
    rig("kidLantern", { cx: lead + sh(0.6), bottom: 7.3, h: 1.5, id: "kA", ...walk, P: 1 });
    rig("kidCandle", { cx: lead - 0.85 + sh(0.6), bottom: 7.32, h: 1.45, id: "kB", ...walk, P: 2, bob: [0.006, 620, 200] });
    rig("kidBook", { cx: lead - 1.7 + sh(0.6), bottom: 7.3, h: 1.5, id: "kC", ...walk, P: 3, bob: [0.006, 620, 400] });
    snow("snowNear", 15000, 0.01);
    topLights("garland");
  },
  B(step, kind) { // gunung: gembala mendaki jalan setapak, malaikat datang
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgB.jpg", sh(0.25));
    twinkles("AC");
    rig("star", { cx: 1.35, bottom: 2.45, h: 1.35, id: "star" });
    const top = H - 2.75, fx0 = (W - 16) / 2 + sh(0.6);
    fgImg("fgMountain.png", top, sh(0.6));
    const feet = (X) => top + (lerpPath(MOUNT_PATH, (X - fx0) / U) + 6) * U;
    const X = 1.3 + step * 1.17 + sh(0.6);
    rig("sheep", { cx: X - 0.8, bottom: feet(X - 0.8), h: 0.62, id: "sheep", mode: "walk", bob: [0.006, 520] });
    rig("shepherd", { cx: X, bottom: feet(X), h: 1.5, id: "shep", mode: "walk", bob: [0.005, 700] });
    if (step >= 5) rig("angelTrumpet", { cx: 12.35, bottom: 2.75, h: 1.15, id: "angel", bob: [0.012, 2600], enter: walkerIn(step === 5, 600) });
    snow("snowFar", 26000);
  },
  C(step, kind) { // kampung Batak: anak-anak berkumpul satu per satu di pohon Natal
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgC.jpg", sh(0.3));
    twinkles("BC");
    shootingStar(0.8, 4200 + step * 500, 12000);
    fgImg("fgSnowHigh.png", H - 2.0, sh(0.6));
    rig("tree", { cx: 12.35 + sh(0.6), bottom: 7.3, h: 2.3, id: "tree" });
    const crew = [
      ["kidGuitar", 10.55, 1.5], ["kidSanta", 2.6, 1.5], ["kidBook", 9.55, 1.45],
      ["kidGift", 3.6, 1.45], ["snowman", 1.0, 2.0], ["dog", 4.5, 0.8],
    ];
    crew.forEach(([r, x, h], i) => {
      if (i > step) return;
      rig(r, { cx: x + sh(0.6), bottom: 7.3, h, id: "c" + i, P: i, flip: r === "kidSanta" && false, enter: walkerIn(i === step && step > 0, 900), bob: r === "dog" ? [0.008, 900] : undefined });
    });
    snow("snowNear", 16000, 0.012);
    topLights("stringLights");
  },
  D(step, kind) { // Betlehem: rombongan unta mendekati kandang
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgD.jpg", sh(0.3));
    twinkles("ABC");
    pic("beam.png", 11.95 + sh(0.45) - 1.6, 1.55, 3.2, 4.9, { name: "!!beam", loops: [pulse(4200)] }, { tr: 35 });
    rig("star", { cx: 11.95 + sh(0.45), bottom: 2.15, h: 1.25, id: "star" });
    fgImg("fgSnow.png", H - 1.55, sh(0.6));
    rig("stable", { cx: 11.95 + sh(0.6), bottom: 7.25, h: 1.9, id: "stable" });
    const lead = 1.6 + step * 2.3;
    for (let i = 0; i < 3; i++) rig("camel", { cx: lead - i * 1.25 + sh(0.6), bottom: 7.32, h: 1.35 - i * 0.08, id: "camel" + i, mode: "walk", bob: [0.006, 900, i * 300] });
    rig("sheep", { cx: 10.25 + sh(0.6), bottom: 7.3, h: 0.58, id: "sheep", flip: true });
    snow("snowFar", 30000);
  },
  E(step, kind) { // MALAM KUDUS: sunyi, bintang & cahaya, lilin menyala satu per satu
    const cam = CAM[step] * 0.45, sh = (f) => -cam * f;
    bgImg("bgE.jpg", sh(0.3));
    twinkles("ABC", 1.6);
    pic("beam.png", 9.75 + sh(0.3) - 2.1, 1.35, 4.2, 6.2, { name: "!!beam", loops: [pulse(5200)] }, { tr: 25 });
    rig("star", { cx: 9.75 + sh(0.3), bottom: 1.95, h: 1.3, id: "star", mode: "calm" });
    fgImg("fgSnowNight.png", H - 1.55, sh(0.6));
    // gembala & domba tertidur
    rig("sheepSleep", { cx: 5.35 + sh(0.6), bottom: 7.3, h: 0.62, id: "ss1" });
    rig("shepherdSleepy", { cx: 4.25 + sh(0.6), bottom: 7.32, h: 1.42, id: "shep" });
    rig("sheepSleep", { cx: 3.05 + sh(0.6), bottom: 7.28, h: 0.56, id: "ss2", flip: true, P: 2 });
    rig("zzz", { cx: 5.95 + sh(0.6), bottom: 6.75, h: 0.5, id: "zzz" });
    // 7 lilin: kiri 3, kanan 4 – menyala satu per satu (bergantian kiri/kanan)
    const C7 = [[0.85, "candleS", 1.0], [10.75, "candleM", 1.15], [1.6, "candleT", 1.3], [11.5, "candleT", 1.35], [2.3, "candleXS", 0.85], [12.2, "candleS", 1.05], [12.85, "candleXS", 0.82]];
    C7.forEach(([x, r, h], i) => {
      const lit = i <= step, fresh = i === step;
      rig(r, {
        cx: x + sh(0.6), bottom: 7.3, h, id: "cd" + i, mode: "calm", P: i,
        skip: lit ? [] : ["glow", "flame"],
        partIn: fresh ? { flame: { k: "zoom", s0: 0.2, d: 1500, t: 900 }, glow: { k: "fade", d: 1700, t: 1400 } } : undefined,
      });
    });
    snow("snowSoft", 42000, 0.008);
  },
  F(step, kind) { // surga: malaikat bertambah
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgF.jpg", sh(0.25));
    twinkles("AB");
    fgImg("fgCloud.png", H - 1.45, sh(0.6));
    const slots = [["angelTrumpet", 1.15, 3.0, false], ["angelStar", 12.2, 3.0, true], ["angelStar", 1.05, 5.65, false], ["angelTrumpet", 12.25, 5.65, true]];
    slots.forEach(([r, x, b, fl], i) => {
      if (i > step) return;
      rig(r, { cx: x + sh(0.35), bottom: b, h: 1.2, id: "ang" + i, flip: fl, P: i, bob: [0.012, 2600, i * 500], enter: i === step && step > 0 ? { k: "sink", d: 900, t: 1000, dy: 0.05 } : undefined });
    });
    sparkles([[3.0, 1.0, 0.3], [10.4, 0.95, 0.26], [2.2, 4.4, 0.24], [11.3, 4.3, 0.26]], step, 600);
  },
  G(step, kind) { // dunia: planet berputar, anak dari berbagai pulau berdatangan
    const cam = CAM[step], sh = (f) => -cam * f;
    bgImg("bgG.jpg", sh(0.25));
    twinkles("ABC");
    rig("moon", { cx: 1.4, bottom: 2.15, h: 1.25, id: "moon" });
    shootingStar(1.0, 2500, 8200);
    const R = 1300 * U, IMG = 2720 * U, cy = 6.05 + R, cx = W / 2 + sh(0.3);
    pic("planet.png", cx - IMG / 2, cy - IMG / 2, IMG, IMG, { name: "!!planet" }, { rot: -step * 9 });
    const surf = (x) => cy - Math.sqrt(R * R - (x - cx) * (x - cx)) + 0.06;
    const crew = [["kidGuitar", -3.3], ["kidBook", 3.3], ["kidSanta", -4.3], ["kidLantern", 4.3], ["kidCandle", -2.3], ["kidGift", 2.3], ["dog", 0]];
    crew.forEach(([r, dx], i) => {
      if (i > step) return;
      const x = cx + dx;
      rig(r, { cx: x, bottom: surf(x), h: r === "dog" ? 0.62 : 1.12, id: "g" + i, P: i, enter: i === step && step > 0 ? { k: "drop", d: 900, t: 900 } : undefined });
    });
    topLights("stringLights");
  },
  H(step, kind) { // alun-alun: persembahan – tumpukan kado makin tinggi
    const cam = CAM[step % CAM.length], sh = (f) => -cam * f;
    bgImg("bgH.jpg", sh(0.3));
    twinkles("AC");
    shootingStar(0.7, 3800 + (step % 4) * 900, 12500);
    fgImg("fgSnow.png", H - 1.55, sh(0.6));
    rig("tree", { cx: 1.15 + sh(0.6), bottom: 7.3, h: 2.2, id: "tree" });
    rig("kidGuitar", { cx: 2.7 + sh(0.6), bottom: 7.3, h: 1.45, id: "kg" });
    rig("kidSanta", { cx: 3.65 + sh(0.6), bottom: 7.32, h: 1.45, id: "ks", P: 1 });
    const PILE = [[10.55, 7.32, 0.72], [11.3, 7.32, 0.66], [12.05, 7.33, 0.76], [12.8, 7.32, 0.64], [10.92, 6.68, 0.58], [11.67, 6.7, 0.6], [12.42, 6.64, 0.56], [11.3, 6.14, 0.5], [12.04, 6.12, 0.48], [11.67, 5.68, 0.44]];
    const G6 = ["giftA", "giftC", "giftB", "giftD", "giftE", "giftF"];
    const nGift = Math.min(PILE.length, step + 1);
    for (let i = 0; i < nGift; i++) {
      const [x, b, h] = PILE[i];
      const f = G6[i % 6] + ".png", w = h * aspect(f);
      pic(f, x + sh(0.6) - w / 2, b - h, w, h, { name: "!!gift" + i, in: i === step && step > 0 ? { k: "drop", d: 1100, t: 800 } : undefined });
    }
    rig("kidGift", { cx: 9.45 + sh(0.6) - (step % 2) * 0.35, bottom: 7.3, h: 1.45, id: "kgift", P: 2, mode: "walk", bob: [0.006, 700] });
    snow("snowNear", 15000, 0.01);
    topLights("garland");
  },
};
const SCENE_BW = { A: 9.6, B: 9.6, C: 9.6, D: 9.6, E: 9.4, F: 9.4, G: 9.6, H: 9.6 };

function songSlide(sp, step, songIdx) {
  SCENES[sp.song](step, "song");
  logos();
  const lw = Math.min(8.2, 0.215 * sp.label.length + 1.2);
  const ent = [{ k: "drop", t: 1000 }, { k: "settle", t: 1000 }, { k: "zoom", s0: 0.85, t: 1000 }, { k: "rise", t: 1000, dy: 0.05 }][songIdx % 4];
  shape("roundRect", { x: (W - lw) / 2, y: 1.3, w: lw, h: 0.66, rectRadius: 0.33, fill: { color: COL.gold }, line: { color: COL.ink, width: 2.5 } }, { in: { k: "unfold", d: 200, t: 700 } });
  text(sp.label, { x: (W - lw) / 2, y: 1.3, w: lw, h: 0.66, fontSize: 24, color: COL.navy, charSpacing: 1.5 }, { in: { k: "fade", d: 550, t: 500 } });
  const r = fitPic(TITLES["song:" + sp.title.join("|")], 2.0, 2.1, W - 4.0, sp.note ? 2.45 : 2.85, { in: { ...ent, d: 500 }, loops: [breathe(1.025, 3000)] });
  glints(r, songIdx);
  if (sp.note) text(sp.note, { x: 2.0, y: r.y + r.h + 0.04, w: W - 4.0, h: 0.5, fontSize: 22, color: COL.cream, italic: true }, { in: { k: "rise", d: 1200, t: 700, dy: 0.02 } });
}
function lyricSlide(sp, step) {
  SCENES[sp.song](step, "lyric");
  logos();
  if (sp.song === "E") lyricText(sp, { bw: SCENE_BW.E, calm: true, step, color: COL.cream, glow: { size: 10, opacity: 0.35, color: COL.gold } });
  else lyricText(sp, { bw: SCENE_BW[sp.song], dense: "BFH".includes(sp.song) });
}
function interludeSlide(sp, step) {
  SCENES[sp.song](step, "interlude");
  logos();
  pic("glowDisc.png", W / 2 - 2.6, 3.3 - 2.6, 5.2, 5.2, { in: { k: "fade", d: 200, t: 1200 }, loops: [breathe(1.08, 3200)] });
  rig("star", { cx: W / 2, bottom: 3.3 + 0.75, h: 1.5, enter: { k: "zoom", s0: 0.4, d: 300, t: 900 } });
  const notes = ["noteA.png", "noteB.png", "noteC.png", "noteA.png", "noteB.png", "noteC.png"];
  const ring = [[-3.2, -0.6], [-2.2, 0.9], [-1.0, -1.5], [1.0, -1.5], [2.2, 0.9], [3.2, -0.6]];
  notes.forEach((f, i) => noteFloat(f, W / 2 + ring[i][0] - 0.25, 3.3 + ring[i][1] - 0.25, 1.4 + (i % 3) * 0.25, i, 600 + i * 160));
}

// ------------------------------------------------------------------ judul bagian
const PROP = {
  lantern: (b, o) => rigFit("lantern", b.x + b.w * 0.15, b.y, b.w * 0.7, b.h, o),
  church: (b, o) => rigFit("church", b.x, b.y, b.w, b.h, o),
  dove: (b, o) => rigFit("p_dove", b.x, b.y, b.w, b.h, { ...o, bob: [0.012, 2200] }),
  bible: (b, o) => rigFit("p_bible", b.x, b.y, b.w, b.h, o),
  masks: (b, o) => rigFit("p_masks", b.x, b.y, b.w, b.h, o),
  apple: (b, o) => rigFit("p_apple", b.x, b.y, b.w, b.h, o),
  guitar: (b, o) => rigFit("p_guitar", b.x, b.y, b.w, b.h, o),
  drum: (b, o) => rigFit("p_drum", b.x, b.y, b.w, b.h, o),
  angelTrumpet: (b, o) => rigFit("angelTrumpet", b.x, b.y, b.w, b.h, { ...o, bob: [0.014, 2600] }),
  stable: (b, o) => { rigFit("stable", b.x, b.y + b.h * 0.25, b.w, b.h * 0.75, o); rigFit("star", b.x + b.w * 0.35, b.y - 0.1, b.w * 0.3, b.h * 0.27, { ...o, id: o.id ? o.id + "s" : undefined }); },
  candles: (b, o) => {
    const bot = b.y + b.h, hh = b.h * 0.9;
    rig("candleS", { ...o, cx: b.x + b.w * 0.22, bottom: bot, h: hh * 0.68, P: 1, id: o.id && o.id + "1" });
    rig("candleT", { ...o, cx: b.x + b.w * 0.5, bottom: bot, h: hh, P: 2, id: o.id && o.id + "2" });
    rig("candleM", { ...o, cx: b.x + b.w * 0.78, bottom: bot, h: hh * 0.8, P: 3, id: o.id && o.id + "3" });
  },
  kidsWave: (b, o) => {
    const bot = b.y + b.h - 0.05, hh = Math.min(b.h * 0.85, 2.6);
    rig("kidLantern", { ...o, cx: b.x + b.w * 0.2, bottom: bot, h: hh * 0.92, P: 1 });
    rig("kidSanta", { ...o, cx: b.x + b.w * 0.5, bottom: bot, h: hh, P: 2 });
    rig("kidSanta", { ...o, cx: b.x + b.w * 0.8, bottom: bot, h: hh * 0.92, P: 3, flip: true });
  },
  carolers: (b, o) => {
    const bot = b.y + b.h - 0.05, hh = Math.min(b.h * 0.85, 2.6);
    rig("kidBook", { ...o, cx: b.x + b.w * 0.2, bottom: bot, h: hh * 0.92, P: 1 });
    rig("kidGuitar", { ...o, cx: b.x + b.w * 0.5, bottom: bot, h: hh, P: 2 });
    rig("kidCandle", { ...o, cx: b.x + b.w * 0.8, bottom: bot, h: hh * 0.92, P: 3 });
  },
};
const SEC_BG = { 2: "bgA.jpg", 3: "bgG.jpg", 4: "bgA.jpg", 9: "bgA.jpg", 12: "bgF.jpg", 23: "bgVerse.jpg", 67: "bgVerse.jpg", 75: "bgH.jpg", 81: "bgH.jpg", 84: "bgH.jpg", 85: "bgF.jpg" };
const THEATER = new Set([36, 37, 38, 39, 40, 45, 46, 58, 59]);
const HANGS = [["hBaubleGold", "hBell", "hStar"], ["hStar", "hBaubleTeal", "hCandy"], ["hFlake", "hBaubleBlue", "hBell"], ["hBaubleBerry", "hStarCream", "hBaubleGold"]];
const PROP_FX = [{ k: "zoom", s0: 0.7, t: 900 }, { k: "rise", t: 900, dy: 0.06 }, { k: "drop", t: 900 }, { k: "fade", t: 1100 }];
let secCount = 0;

function sectionSlide(sp) {
  const n = sp.n;
  const i = secCount++;
  const ent = { ...PROP_FX[i % 4], d: 250 };
  if (THEATER.has(n)) return theaterSlide(sp, ent);
  const left = i % 2 === 0;
  const bg = SEC_BG[n];
  bgImg(bg, 0);
  if (bg !== "bgF.jpg") twinkles(i % 2 ? "AB" : "BC");
  if (bg === "bgVerse.jpg") { // fajar Yesaya 60 – unta menunggu di luar layar
    rig("star", { cx: W - 1.3, bottom: 2.1, h: 1.3, id: "star" });
    for (let c = 0; c < 3; c++) rig("camel", { cx: -1.2 - c * 1.25, bottom: 7.32, h: 1.35 - c * 0.08, id: "camel" + c, still: true });
  } else if (bg !== "bgF.jpg") shootingStar(0.85, 1800 + (i % 3) * 600);
  if (bg === "bgF.jpg") fgImg("fgCloud.png", H - 1.45, 0);
  else if (bg !== "bgVerse.jpg") fgImg("fgSnow.png", H - 1.4, 0);
  const set = HANGS[i % HANGS.length];
  if (bg !== "bgVerse.jpg") {
    hang(set[0], 0.85, 0.6, 400, 7);
    hang(set[1], W - 0.85, 0.6, 550, 6);
    hang(set[2], left ? W - 2.05 : 2.05, 0.5, 700, 8);
  }
  logos();
  const box = { x: left ? 0.95 : W - 0.95 - 4.1, y: 1.4, w: 4.1, h: 3.9 };
  pic("glowDisc.png", box.x + box.w / 2 - 2.5, box.y + box.h / 2 - 2.5, 5.0, 5.0, { in: { k: "fade", d: 150, t: 1200 }, loops: [breathe(1.06, 3400)] });
  PROP[sp.prop](box, { enter: ent });
  // pemeran kecil di bawah (berganti-ganti)
  const sx = left ? W - 2.2 : 2.2;
  const small = [["sheep", 0.7], ["dog", 0.85], ["snowman", 1.7], ["kidBook", 1.4]][i % 4];
  if (bg !== "bgF.jpg" && bg !== "bgVerse.jpg" && sp.prop !== "kidsWave") rig(small[0], { cx: sx, bottom: 7.3, h: small[1], flip: !left, P: i, enter: { k: "rise", d: 800, t: 700 } });
  const tx = left ? 5.35 : 0.75, tw = W - 5.35 - 0.75;
  const hasSub = !!sp.sub;
  const tFx = [{ k: "drop", t: 1000 }, { k: "settle", t: 1000 }, { k: "slideL", t: 900, dy: 0.04 }, { k: "zoom", s0: 0.85, t: 1000 }][(i + 1) % 4];
  const tr = fitPic(TITLES["section:" + sp.title.join("|")], tx, hasSub ? 1.75 : 2.0, tw, hasSub ? 2.6 : 3.1, { in: { ...tFx, d: 500 }, loops: [breathe(1.025, 3000)] });
  glints(tr, i);
  if (hasSub) {
    const cap = /yesaya|YOHANES/.test(sp.sub);
    text(sp.sub, { x: tx, y: tr.y + tr.h + 0.05, w: tw, h: 0.95, fontSize: cap ? 34 : 30, color: COL.gold }, { in: { k: "rise", d: 1200, t: 800, dy: 0.02 } });
  }
}

function theaterSlide(sp, ent) {
  bgImg("bgStage.jpg", 0, "stage");
  twinkles("A", 1.4);
  pic("spot.png", W / 2 - 2.9, 0, 5.8, 7.0, { name: "!!spot", loops: [pulse(4600)] }, { tr: 10 });
  const PB = { x: W / 2 - 2.0, y: 0.95, w: 4.0, h: 2.65 };
  pic("glowDisc.png", W / 2 - 2.4, PB.y + PB.h / 2 - 2.4, 4.8, 4.8, { name: "!!disc", loops: [breathe(1.07, 3600)] });
  PROP[sp.prop](PB, { enter: ent });
  // tirai panggung
  rig("curtainL", { x0: -0.15 + 20 * U, y0: -0.1 + 10 * U, k: U, id: "curL", P: 0 });
  rig("curtainL", { x0: -0.15 + 20 * U, y0: -0.1 + 10 * U, k: U, id: "curR", P: 1, flip: true, cx: W / 2 });
  rig("valance", { x0: 0, y0: 0, k: U, id: "valance" });
  logos();
  const hasSub = !!sp.sub;
  const tr = fitPic(TITLES["section:" + sp.title.join("|")], 2.4, 3.75, W - 4.8, hasSub ? 1.6 : 2.2, { in: { k: "rise", d: 700, t: 1000, dy: 0.03 }, loops: [breathe(1.02, 3200)] });
  if (hasSub) text(sp.sub, { x: 2.4, y: tr.y + tr.h + 0.06, w: W - 4.8, h: 0.75, fontSize: 30, color: COL.gold }, { in: { k: "fade", d: 1500, t: 1000 } });
  // lampu kaki panggung
  sparkles([[2.6, 6.75, 0.26], [4.6, 6.8, 0.22], [8.7, 6.8, 0.22], [10.7, 6.75, 0.26]], sp.n, 900);
}

// ------------------------------------------------------------------ ayat
function verseSlide(sp, step) {
  bgImg("bgVerse.jpg", -CAM[step] * 0.25);
  twinkles("A");
  rig("star", { cx: W - 1.3, bottom: 2.1, h: 1.3, id: "star" });
  if (sp.ref.startsWith("YESAYA")) { // Yes 60:6 – kawanan unta datang dari jauh
    const lead = 1.9 + step * 1.75;
    for (let c = 0; c < 3; c++) rig("camel", { cx: lead - c * 1.25, bottom: 7.32, h: 1.35 - c * 0.08, id: "camel" + c, mode: "walk", bob: [0.006, 900, c * 300] });
  } else { // Yoh 1:5 – terang bercahaya di dalam gelap
    rig("lantern", { cx: 1.2, bottom: 7.2, h: 1.2, id: "lan" });
    rig("kidCandle", { cx: W - 1.4, bottom: 7.3, h: 1.45, id: "kc" });
  }
  logos();
  const cx = 0.77, cy = 1.25, cw = 11.8, ch = 4.72;
  pic("cardPaper.png", cx, cy, cw, ch, { name: "!!card" });
  const lw = 0.2 * sp.ref.length + 1.0;
  shape("roundRect", { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, rectRadius: 0.3, fill: { color: COL.teal }, line: { color: COL.ink, width: 2 } }, { name: "!!refPill" });
  text(sp.ref, { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, fontSize: 22, color: COL.cream, charSpacing: 2 }, { name: "!!refText" });
  shape("ellipse", { x: cx - 0.3, y: cy + 0.35, w: 1.05, h: 1.05, fill: { color: COL.gold }, line: { color: COL.ink, width: 2.5 } }, { name: "!!numDot", loops: [breathe(1.05, 2400)] });
  text(sp.num, { x: cx - 0.3, y: cy + 0.35, w: 1.05, h: 1.05, fontSize: 36, color: COL.navy }, { in: { k: "zoom", s0: 0.5, d: 200, t: 600 } });
  const BW = cw - 1.75, BH = ch - 0.7;
  let size = 40;
  for (; size > 22; size--) {
    const perLine = (BW * 72) / (size * 0.66);
    const lines = Math.ceil(sp.text.length / perLine) + 1;
    if (lines * size * 1.3 <= BH * 72) break;
  }
  const vfx = [{ in: { k: "rise", d: 300, t: 900, dy: 0.025 } }, { in: { k: "fade", d: 300, t: 1000 } }, { in: { k: "softwipe", dir: "left", d: 300, t: 1300 } }][step % 3];
  text(sp.text, { x: cx + 1.0, y: cy + 0.35, w: BW, h: BH, fontSize: size, align: "left", lineSpacingMultiple: 1.12 }, vfx);
}

// ------------------------------------------------------------------ cover, natal, acara
function coverSlide() {
  bgImg("bgA.jpg", 0);
  twinkles("ABC");
  rig("moon", { cx: 3.8, bottom: 2.05, h: 1.25, enter: { k: "fade", d: 200, t: 1200 } });
  rig("star", { cx: W - 3.85, bottom: 2.0, h: 1.35, enter: { k: "zoom", s0: 0.4, d: 400, t: 900 } });
  shootingStar(0.7, 3000, 7000);
  ["hBaubleGold", "hStar", "hBell"].forEach((h, i) => hang(h, 0.75 + i * 1.2, 0.58, 1300 + i * 150, 6 + i));
  ["hBaubleTeal", "hStarCream", "hBaubleBlue"].forEach((h, i) => hang(h, W - 0.75 - i * 1.2, 0.58, 1350 + i * 150, 6 + i));
  rig("church", { cx: 7.9, bottom: 6.7, h: 1.6, enter: { k: "fade", d: 300, t: 1000 } });
  fgImg("fgSnow.png", H - 1.55, 0);
  logos();
  const t = fitPic(TITLES["cover:PERAYAAN NATAL"], 1.9, 0.95, W - 3.8, 1.9, { in: { k: "settle", d: 500, t: 1200 }, loops: [breathe(1.025, 3200)] });
  const by = t.y + t.h + 0.02, bw = 8.4;
  shape("rect", { x: (W - bw) / 2 - 0.55, y: by + 0.14, w: 0.8, h: 0.62, fill: { color: COL.teal2 }, line: { color: COL.ink, width: 2.5 } }, { in: { k: "fade", d: 1300, t: 600 } });
  shape("rect", { x: (W + bw) / 2 - 0.25, y: by + 0.14, w: 0.8, h: 0.62, fill: { color: COL.teal2 }, line: { color: COL.ink, width: 2.5 } }, { in: { k: "fade", d: 1300, t: 600 } });
  shape("roundRect", { x: (W - bw) / 2, y: by, w: bw, h: 0.72, rectRadius: 0.12, fill: { color: COL.teal }, line: { color: COL.ink, width: 2.5 } }, { in: { k: "unfold", d: 1100, t: 800 } });
  text("REMAJA & NAPOSOBULUNG HKBP MANYAR", { x: (W - bw) / 2, y: by, w: bw, h: 0.72, fontSize: 25, color: COL.cream, charSpacing: 1 }, { in: { k: "fade", d: 1600, t: 600 } });
  text("“IGNITED BY HIS LIGHT”", { x: 2.5, y: by + 0.85, w: W - 5, h: 0.7, fontSize: 36, color: COL.gold, italic: true }, { in: { k: "rise", d: 2000, t: 900, dy: 0.02 } });
  text("YOHANES 1: 5", { x: 2.5, y: by + 1.5, w: W - 5, h: 0.45, fontSize: 22, color: COL.cream, charSpacing: 3 }, { in: { k: "fade", d: 2800, t: 800 } });
  const up = (d) => ({ k: "rise", d, t: 800, dy: 0.04 });
  rig("kidBook", { cx: 1.0, bottom: 7.3, h: 1.5, enter: up(700), P: 1 });
  rig("kidCandle", { cx: 1.9, bottom: 7.32, h: 1.45, enter: up(800), P: 2 });
  rig("kidGuitar", { cx: 2.9, bottom: 7.3, h: 1.5, enter: up(900), P: 3 });
  rig("sheep", { cx: 4.35, bottom: 7.25, h: 0.65, enter: up(1000) });
  rig("dog", { cx: 5.3, bottom: 7.27, h: 0.82, enter: up(1050) });
  rig("tree", { cx: W - 1.15, bottom: 7.3, h: 2.6, enter: up(800) });
  rig("snowman", { cx: W - 2.85, bottom: 7.3, h: 2.0, enter: up(900) });
  const gw = 1.0 * aspect("gifts.png");
  pic("gifts.png", W - 4.45 - gw / 2, 7.28 - 1.0, gw, 1.0, { in: { k: "drop", d: 1200, t: 800 } });
  snow("snowFar", 26000);
  snow("snowNear", 15000, 0.01);
}

function xmasSlide() {
  bgImg("bgH.jpg", 0);
  twinkles("ABC");
  fgImg("fgSnow.png", H - 1.55, 0);
  topLights("stringLights", { k: "fade", d: 200, t: 800 });
  logos();
  // kembang api: percikan muncul bergantian terus-menerus
  const fw = [[1.6, 2.0, 0.55], [2.5, 1.45, 0.32], [11.7, 1.9, 0.55], [10.85, 1.35, 0.32], [1.2, 3.6, 0.34], [12.1, 3.5, 0.36], [4.0, 4.95, 0.26], [9.3, 4.95, 0.26]];
  sparkles(fw, 5, 300);
  fitPic(TITLES["xmas:Merry Christmas 2026|& Happy New Year 2027"], 1.2, 1.3, W - 2.4, 3.4, { in: { k: "zoom", s0: 0.85, d: 400, t: 1200 }, loops: [breathe(1.025, 2800)] });
  const up = (d) => ({ k: "rise", d, t: 800, dy: 0.04 });
  rig("kidSanta", { cx: 1.1, bottom: 7.3, h: 1.55, enter: up(700), P: 1 });
  rig("kidSanta", { cx: 2.1, bottom: 7.3, h: 1.45, enter: up(800), P: 2, flip: true });
  rig("kidGuitar", { cx: 3.15, bottom: 7.3, h: 1.5, enter: up(900), P: 3 });
  rig("dog", { cx: 4.35, bottom: 7.27, h: 0.82, enter: up(1000) });
  const gw = 1.0 * aspect("gifts.png");
  pic("gifts.png", 5.5 - gw / 2, 6.28, gw, 1.0, { in: { k: "drop", d: 1100, t: 800 } });
  rig("tree", { cx: W - 1.15, bottom: 7.3, h: 2.6, enter: up(800) });
  rig("snowman", { cx: W - 2.85, bottom: 7.3, h: 2.0, enter: up(900) });
  snow("snowNear", 15000, 0.01);
}

const EV_PROP = { tv: "p_tv", mic: "p_mic", lectern: "p_lectern", bowl: "p_bowl", stage: "p_stage", wallet: "p_wallet", phone: "p_phone", quiz: "p_quiz", camera: "p_camera", santahat: "p_santahat", cash: "p_cash", envelope: "p_envelope", gift: "p_gift" };
let evCount = 0, prevEvProp = null;
function eventSlide(sp) {
  const i = evCount++;
  const left = i % 2 === 0;
  bgImg("bgStage.jpg", 0, "stage");
  twinkles("AB", 1.2);
  topLights("stringLights");
  rig("bunting", { x0: 0, y0: 0.05, k: U, id: "bunting" });
  logos();
  const px = left ? 0.95 : W - 0.95 - 4.0;
  const tx = left ? 5.0 : 0.8, tw = W - 5.0 - 0.8;
  shape("ellipse", { x: px + 0.1, y: 1.75, w: 3.8, h: 3.8, fill: { color: COL.teal, transparency: 55 }, line: { color: COL.gold, width: 2.5, dashType: "dash" } }, { name: "!!spotDisc", loops: [spin(30000)] });
  const same = prevEvProp === sp.prop;
  prevEvProp = sp.prop;
  const ent = same ? undefined : { ...PROP_FX[i % 4], d: 250 };
  rigFit(EV_PROP[sp.prop], px + 0.4, 2.05, 3.2, 3.2, { enter: ent, id: same || EV_PROP[sp.prop] === "p_lectern" ? "evp" : undefined, partIn: sp.prop === "phone" ? { bubble0: { k: "pop", d: 900, t: 500 }, bubble1: { k: "pop", d: 1300, t: 500 }, bubble2: { k: "pop", d: 1700, t: 500 }, bubble3: { k: "pop", d: 2100, t: 500 }, badge: { k: "pop", d: 2500, t: 500 } } : undefined });
  const hasName = !!sp.name;
  const tKey = "event:" + sp.title.join("|");
  const tFx = [{ k: "drop", t: 1000 }, { k: "settle", t: 1000 }, { k: "zoom", s0: 0.85, t: 1000 }][i % 3];
  const tr = fitPic(TITLES[tKey], tx, hasName ? 1.7 : 2.15, tw, hasName ? 2.15 : 3.0, { in: { ...tFx, d: 450 }, loops: [breathe(1.025, 2800)] });
  glints(tr, i + 3);
  if (hasName) {
    const nm = sp.name;
    const fsz = nm.length > 18 ? 34 : 44;
    const nw = Math.min(tw, nm.length * fsz * 0.0105 + 1.3);
    const ny = tr.y + tr.h + 0.12;
    shape("roundRect", { x: tx + (tw - nw) / 2, y: ny, w: nw, h: 0.95, rectRadius: 0.47, fill: { color: COL.cream }, line: { color: COL.ink, width: 2.5 } }, { in: { k: "unfold", d: 1000, t: 700 } });
    text(nm, { x: tx + (tw - nw) / 2, y: ny, w: nw, h: 0.95, fontSize: fsz, color: COL.navy }, { in: { k: "fade", d: 1450, t: 600 } });
  }
  const chars = [["dog", 0.85], ["kidSanta", 1.5], ["snowman", 1.8], ["kidGuitar", 1.5], ["kidGift", 1.45]];
  const [c, h] = chars[i % chars.length];
  rig(c, { cx: left ? W - 1.5 : 1.5, bottom: 7.3, h, flip: !left, P: i, enter: { k: "rise", d: 800, t: 700, dy: 0.04 } });
  const gw = 0.85 * aspect("gifts.png");
  pic("gifts.png", (left ? W - 3.1 : 3.1) - gw / 2, 7.28 - 0.85, gw, 0.85, { in: { k: "drop", d: 1000, t: 700 } });
}

// suasana per bagian (lapisan tipis, gerak lambat – hidup tapi tidak ramai)
function airFor(sp) {
  if (sp.song) return ({
    A: { clouds: 1, mist: 1, bokeh: 1 }, B: { clouds: 1, mist: 1, bokeh: 1 }, C: { clouds: 1, mist: 1, bokeh: 1 },
    D: { clouds: 1, dust: 1, bokeh: 1 }, E: { mist: 1, dust: 1, dustP: 52000 }, F: { rays: 1, dust: 1, bokeh: 1 },
    G: { dust: 1, bokeh: 1 }, H: { clouds: 1, mist: 1, bokeh: 1 },
  })[sp.song];
  if (sp.type === "section") return THEATER.has(sp.n) ? { dust: 1, dustP: 40000, bokeh: 1 } : SEC_BG[sp.n] === "bgF.jpg" ? { rays: 1, dust: 1 } : { clouds: 1, mist: 1, bokeh: 1 };
  if (sp.type === "verse") return { clouds: 1, dust: 1, dustP: 46000 };
  if (sp.type === "liturgy") return { clouds: 1, mist: 1, bokeh: 1 };
  if (sp.type === "event") return { bokeh: 1, dust: 1, dustP: 38000 };
  return { clouds: 1, mist: 1, bokeh: 1, dust: 1 };
}

// ------------------------------------------------------------------ susun
(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "Perayaan Natal Remaja & Naposobulung HKBP Manyar 2026";
  pres.author = "Naposobulung HKBP Manyar";
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  fs.mkdirSync(path.join(__dirname, "out"), { recursive: true });
  let sec = null;
  const SEC = (n) => (n === 1 ? "Pembukaan" : n <= 85 ? "Ibadah Natal" : "Acara");
  const steps = {};
  let songIdx = 0;
  const keys = [];
  slides.forEach((sp) => {
    const st = SEC(sp.n);
    if (st !== sec) { pres.addSection({ title: st }); sec = st; }
    const s = pres.addSlide({ sectionTitle: st });
    s.background = { color: RED ? "3A0509" : "13263A" };
    cur = { s, n: sp.n, k: 0, objs: {} };
    cur.air = airFor(sp);
    cur.hangs = sp.song && "ACGH".includes(sp.song) ? [["hBaubleGold", 0.6], ["hStar", W - 0.6]] : null;
    let key;
    if (sp.song) {
      key = "song" + sp.song;
      const step = (steps[key] = steps[key] == null ? 0 : steps[key] + 1);
      if (sp.type === "song") songSlide(sp, step, songIdx++);
      else if (sp.type === "lyric") lyricSlide(sp, step);
      else interludeSlide(sp, step);
    } else if (sp.type === "section") {
      key = THEATER.has(sp.n) ? "stage" : SEC_BG[sp.n] === "bgVerse.jpg" ? "verse" + (sp.n < 50 ? "Y" : "J") : "sec" + sp.n;
      sectionSlide(sp);
    } else if (sp.type === "verse") {
      key = "verse" + (sp.ref.startsWith("YESAYA") ? "Y" : "J");
      const step = (steps[key] = steps[key] == null ? 0 : steps[key] + 1);
      verseSlide(sp, step);
    } else if (sp.type === "cover") { key = "cover"; coverSlide(); }
    else if (sp.type === "xmas") { key = "xmas"; xmasSlide(); }
    else if (sp.type === "event") { key = "event"; eventSlide(sp); }
    else if (sp.type === "liturgy") { key = "liturgy"; liturgySlide(sp); }
    keys.push(key);
    // transisi: morph dalam satu adegan, fade lewat hitam ke panggung drama, fade halus selain itu
    const prev = keys[keys.length - 2];
    let tr = "fade", dur = 1300;
    if (sp.n === 1) dur = 1500;
    else if (prev === key) { tr = "morph"; dur = sp.song === "E" ? 1800 : 1400; }
    else if (key === "stage") { tr = "black"; dur = 1600; }
    else if (sp.type === "song") dur = 1500;
    if (RED) tr = "none"; // versi merah: pindah slide langsung tanpa animasi transisi
    // versi merah: semua isi langsung tampil saat slide dibuka (tanpa animasi masuk); gerak latar tetap jalan
    if (RED) for (const o of Object.values(cur.objs)) { delete o.in; delete o.text; delete o.ls; }
    ANIM[keys.length] = { tr, dur, objs: cur.objs };
  });
  fs.writeFileSync(path.join(__dirname, "out", "anim.json"), JSON.stringify(ANIM));
  fs.writeFileSync(path.join(__dirname, "out", "slides.json"), JSON.stringify(slides.map((x, i) => ({ n: x.n, type: x.type, key: keys[i], tr: ANIM[i + 1].tr }))));
  await pres.writeFile({ fileName: path.join(__dirname, "out", RED ? "raw_red.pptx" : "raw.pptx") });
  console.log("ok", Object.values(ANIM).reduce((a, m) => a + Object.keys(m.objs).length, 0), "objek");
})();

// Susun PPT versi 1 (warna navy/teal/emas) dari aset + content.js.
// node build.js  ->  out/PPT_NATAL_26_redesign_v1_raw.pptx  (lalu post.py menambah transisi & animasi)
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { slides } = require("./content");

const A = (f) => path.join(__dirname, "assets", f);
const TITLES = JSON.parse(fs.readFileSync(A("titles.json"), "utf8"));
const W = 13.333, H = 7.5, PX = 144; // 1920px = 13.333in
const FONT = "Arial Rounded MT Bold";
const COL = { navy: "172A40", navy2: "0E1E2E", teal: "2F6F74", teal2: "24525A", gold: "F4C14F", gold2: "D8952E", cream: "FBF3E4", white: "FFFFFF", ink: "0B1A21", mint: "8FD6B8", ice: "DBE9F3" };

function dims(file) {
  const b = fs.readFileSync(file);
  if (b.slice(0, 4).toString("hex") === "89504e47") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.slice(0, 3).toString() === "GIF") return [b.readUInt16LE(6), b.readUInt16LE(8)];
  throw new Error("dims? " + file);
}
const has = (f) => fs.existsSync(A(f));
// nama berkas aset: GIF bila ada (bergerak), kalau tidak PNG
const art = (name) => (has(name + ".gif") ? name + ".gif" : has(name + ".png") ? name + ".png" : "prop_" + name + ".png");
// skala px aset: PNG dirender 2x, GIF 1x (ukuran asli viewBox)
function sizeOf(file, scale = 1) {
  const [w, h] = dims(A(file));
  const k = file.endsWith(".gif") ? 1 : 0.5;
  // garland/bunting dirender 0.75x
  const k2 = /garland|bunting/.test(file) ? 1 / 0.75 : 1;
  return [(w * k * k2 * scale) / PX, (h * k * k2 * scale) / PX];
}
// kode animasi disimpan di nama objek; post.py mengubahnya jadi <p:timing>
const fx = (o) => "fx|" + Object.entries(o).map(([k, v]) => `${k}=${v}`).join(";");

function pic(s, file, x, y, w, h, anim, extra = {}) {
  s.addImage({ path: A(file), x, y, w, h, altText: extra.alt || "", objectName: anim ? fx(anim) : "deco", rotate: extra.rot, flipH: extra.flipH });
}
// gambar di posisi (x tengah, y bawah) dgn tinggi tertentu
function placeBottom(s, file, cx, bottom, hIn, anim, extra) {
  const [w0, h0] = sizeOf(file);
  const h = hIn, w = (w0 / h0) * h;
  pic(s, file, cx - w / 2, bottom - h, w, h, anim, extra);
  return { x: cx - w / 2, y: bottom - h, w, h };
}
function fit(s, file, bx, by, bw, bh, anim, align = "c", extra) {
  const [w0, h0] = sizeOf(file);
  const k = Math.min(bw / w0, bh / h0);
  const w = w0 * k, h = h0 * k;
  const x = align === "l" ? bx : align === "r" ? bx + bw - w : bx + (bw - w) / 2;
  const y = by + (bh - h) / 2;
  pic(s, file, x, y, w, h, anim, extra);
  return { x, y, w, h };
}
// ornamen gantung: titik gantung di tengah gambar -> diayun di PowerPoint
function hang(s, name, x, scale = 0.9, delay = 0, rot = 6) {
  const f = name + ".png";
  const [w, h] = sizeOf(f, scale);
  pic(s, f, x - w / 2, -h / 2, w, h, { in: "drop", d: delay, t: 900, loop: "swing", a: rot, p: 1700 + ((x * 97) % 700) }, { rot: -rot / 2 });
}
function sparkles(s, pts, seed = 1) {
  pts.forEach(([x, y, sz], i) => {
    const f = (i + seed) % 3 === 0 ? "sparkleW.png" : "sparkle.png";
    pic(s, f, x - sz / 2, y - sz / 2, sz, sz, { in: "zoom", d: 300 + i * 150, t: 500, loop: "twinkle", p: 900 + ((i * 337 + seed * 91) % 900) });
  });
}
function base(s, bg, opt = {}) {
  s.background = { color: "1D3340" };
  pic(s, bg, 0, 0, W, H, null, { alt: "" });
  pic(s, "snow.gif", 0, 0, W, H, opt.snowIn === false ? null : { in: "fade", d: 0, t: 1200 });
}
function logos(s) {
  s.addShape("roundRect", { x: W / 2 - 0.82, y: 0.1, w: 1.64, h: 0.5, rectRadius: 0.25, fill: { color: COL.cream }, line: { color: COL.ink, width: 1.5 }, objectName: fx({ in: "fade", d: 100, t: 500 }) });
  s.addImage({ path: path.join(__dirname, "logos.png"), x: W / 2 - 0.72, y: 0.14, w: 1.44, h: 1.44 * (84 / 284), altText: "Logo HKBP, Naposobulung HKBP Manyar, Transformasi HKBP", objectName: fx({ in: "fade", d: 100, t: 500 }) });
}
function garland(s, d = 0) {
  const [w, h] = sizeOf("garland.gif");
  pic(s, "garland.gif", 0, 0, W, (W / w) * h, { in: "wipe", d, t: 900 });
}
function bunting(s) {
  const [w, h] = sizeOf("bunting.gif");
  pic(s, "bunting.gif", 0, 0, W, (W / w) * h, { in: "wipe", d: 0, t: 900 });
}
function titleImg(key) {
  const f = TITLES[key];
  if (!f) throw new Error("judul belum dirender: " + key);
  return f;
}
function text(s, runs, o) {
  s.addText(runs, { isTextBox: true, fontFace: FONT, color: COL.white, margin: 0, valign: "middle", align: "center", fit: "none", ...o });
}

// ---------- karakter per lagu (biar tiap lagu punya suasana sendiri) ----------
const SONG = {
  A: { L: [["carolers", 2.0]], R: [["snowman", 2.15]], hangs: ["hBaubleGold", "hStar"] },
  B: { L: [["shepherd", 2.0], ["sheep", 1.05]], R: [["angelTrumpet", 1.75, 0.3]], hangs: ["hBell", "hBaubleTeal"] },
  C: { L: [["kidsWave", 1.95]], R: [["tree", 2.5]], hangs: ["hCandy", "hFlake"] },
  D: { L: [["sheep", 1.05], ["shepherd", 1.95]], R: [["stable", 2.05]], hangs: ["hStar", "hBaubleBlue"] },
  E: { L: [["lantern", 1.25]], R: [["candles", 2.0]], hangs: ["hStarCream", "hBaubleTeal"], moon: true },
  F: { L: [["angelStar", 1.75, 0.35]], R: [["carolers", 1.9]], hangs: ["hBell", "hBaubleGold"] },
  G: { L: [["kidsWave", 1.95]], R: [["dog", 0.95], ["snowman", 2.1]], hangs: ["hFlake", "hBaubleBerry"] },
  H: { L: [["carolers", 1.9]], R: [["candles", 1.9]], hangs: ["hBaubleTeal", "hStar"] },
};
function songDecor(s, key, opts = {}) {
  const d = SONG[key];
  const bottom = 7.32;
  const Ls = opts.noChars ? [] : d.L, Rs = opts.noChars ? [] : d.R;
  let x = 0.18;
  Ls.forEach(([n, h, lift = 0], i) => {
    const f = art(n);
    const [w0, h0] = sizeOf(f);
    const w = (w0 / h0) * h;
    pic(s, f, x, bottom - h - lift, w, h, { in: "rise", d: 250 + i * 150, t: 700 });
    x += w + 0.02;
  });
  x = W - 0.18;
  Rs.forEach(([n, h, lift = 0], i) => {
    const f = art(n);
    const [w0, h0] = sizeOf(f);
    const w = (w0 / h0) * h;
    x -= w;
    pic(s, f, x, bottom - h - lift, w, h, { in: "rise", d: 350 + i * 150, t: 700 });
    x -= 0.02;
  });
  if (!opts.noHangs) {
    hang(s, d.hangs[0], 0.75, 0.85, 400, 7);
    hang(s, d.hangs[1], W - 0.75, 0.85, 550, 6);
  }
  if (d.moon) pic(s, "moon.png", 1.35, 1.0, 1.2, 1.2, { in: "fade", d: 300, t: 900, loop: "bob", a: 0.012, p: 3000 });
}

// ---------- tata letak lirik ----------
function wrapLine(line, max) {
  if (line.length <= max) return [line];
  const words = line.split(" ");
  const n = Math.ceil(line.length / max);
  const target = line.length / n;
  const out = [];
  let cur = "";
  for (const w of words) {
    if (cur && (cur + " " + w).length > target + 4 && out.length < n - 1) { out.push(cur); cur = w; }
    else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
}
function lyricSlide(s, sp) {
  base(s, "bg_lyric.jpg");
  garland(s, 0);
  logos(s);
  songDecor(s, sp.song);
  const disp = sp.lines.flatMap((l) => wrapLine(l, 27));
  const n = disp.length + (sp.reff ? 0.8 : 0);
  const maxc = Math.max(...disp.map((l) => l.length));
  const BW = 10.0, BH = 4.3;
  let size = Math.min(48, (BH * 72) / (n * 1.22), (BW * 72) / (maxc * 0.74));
  size = Math.max(30, Math.floor(size));
  const runs = [];
  if (sp.reff) runs.push({ text: "REFF:", options: { fontSize: Math.round(size * 0.62), color: COL.gold, charSpacing: 4, breakLine: true } });
  disp.forEach((l, i) => runs.push({ text: l, options: { breakLine: i < disp.length - 1 } }));
  text(s, runs, {
    x: (W - BW) / 2, y: 1.55, w: BW, h: BH, fontSize: size, lineSpacingMultiple: 1.05, bold: true,
    shadow: { type: "outer", color: "081520", blur: 6, offset: 2, angle: 90, opacity: 0.55 },
    objectName: fx({ in: "fadeUp", d: 150, t: 600 }),
  });
}

function songSlide(s, sp, idx) {
  base(s, "bg_lyric.jpg");
  garland(s, 0);
  logos(s);
  songDecor(s, sp.song);
  const lw = Math.min(8.2, 0.215 * sp.label.length + 1.2);
  s.addShape("roundRect", { x: (W - lw) / 2, y: 1.62, w: lw, h: 0.66, rectRadius: 0.33, fill: { color: COL.gold }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "pop", d: 200, t: 600 }) });
  text(s, sp.label, { x: (W - lw) / 2, y: 1.62, w: lw, h: 0.66, fontSize: 24, color: COL.navy, charSpacing: 1.5, objectName: fx({ in: "pop", d: 200, t: 600 }) });
  const r = fit(s, titleImg("song:" + sp.title.join("|")), 2.2, 2.45, W - 4.4, sp.note ? 2.45 : 2.75, { in: "drop", d: 450, t: 900, loop: "breathe", p: 2600 });
  if (sp.note) text(s, sp.note, { x: 2.2, y: r.y + r.h + 0.02, w: W - 4.4, h: 0.5, fontSize: 22, color: COL.cream, italic: true, objectName: fx({ in: "fadeUp", d: 900, t: 600 }) });
  // not musik melayang
  [["noteA.png", 2.6, 2.6], ["noteB.png", 10.2, 2.4], ["noteC.png", 10.9, 4.3], ["noteB.png", 2.0, 4.4]].forEach(([f, x, y], i) => {
    const [w0, h0] = sizeOf(f, 0.9);
    pic(s, f, x, y, w0, h0, { in: "zoom", d: 700 + i * 120, t: 500, loop: "bob", a: 0.02, p: 1500 + i * 230 });
  });
  sparkles(s, [[3.4, 1.9, 0.32], [9.9, 1.75, 0.26], [11.4, 3.4, 0.3], [1.6, 3.6, 0.24]], idx);
}

function interludeSlide(s, sp, idx) {
  base(s, "bg_lyric.jpg");
  garland(s, 0);
  logos(s);
  songDecor(s, sp.song, { noChars: true });
  // paduan suara besar di tengah + not beterbangan
  const f = art("carolers");
  placeBottom(s, f, W / 2, 7.25, 3.5, { in: "rise", d: 200, t: 900 });
  placeBottom(s, art("sheep"), 2.0, 7.2, 1.1, { in: "rise", d: 400, t: 700 });
  placeBottom(s, art("snowman"), W - 1.9, 7.3, 2.1, { in: "rise", d: 500, t: 700 });
  const notes = ["noteA.png", "noteB.png", "noteC.png", "noteA.png", "noteB.png", "noteC.png", "noteA.png"];
  notes.forEach((nf, i) => {
    const [w0, h0] = sizeOf(nf, 1.1 + (i % 3) * 0.25);
    const x = 3.3 + i * 1.05, y = 2.0 + ((i * 37) % 5) * 0.32;
    pic(s, nf, x, y, w0, h0, { in: "zoom", d: 500 + i * 180, t: 500, loop: "float", a: 0.06, p: 2200 + i * 260 });
  });
  fit(s, art("star"), W / 2 - 0.8, 1.0, 1.6, 1.4, { in: "zoom", d: 300, t: 700 });
  sparkles(s, [[4.2, 1.7, 0.3], [9.3, 1.6, 0.32], [2.6, 3.0, 0.26], [10.8, 3.2, 0.28], [6.0, 4.1, 0.22]], idx);
}

// ---------- judul bagian ----------
let secCount = 0;
function sectionSlide(s, sp) {
  const left = secCount++ % 2 === 0;
  base(s, "bg_section.jpg");
  // ornamen gantung bergantian
  const sets = [["hBaubleGold", "hBell", "hStar"], ["hStar", "hBaubleTeal", "hCandy"], ["hFlake", "hBaubleBlue", "hBell"], ["hBaubleBerry", "hStarCream", "hBaubleGold"]];
  const set = sets[secCount % sets.length];
  hang(s, set[0], 0.85, 0.6, 300, 7);
  hang(s, set[1], W - 0.85, 0.6, 450, 6);
  hang(s, set[2], left ? W - 2.05 : 2.05, 0.5, 600, 8);
  logos(s);
  const propF = art(sp.prop);
  const px = left ? 0.9 : W - 0.9 - 4.0;
  const tx = left ? 4.95 : 0.75;
  const tw = W - 4.95 - 0.75;
  const pr = fit(s, propF, px, 1.55, 4.0, 3.6, { in: "pop", d: 250, t: 800, loop: "bob", a: 0.012, p: 2400 });
  sparkles(s, [[pr.x + 0.1, pr.y + 0.3, 0.34], [pr.x + pr.w - 0.1, pr.y + 0.1, 0.28], [pr.x + pr.w + 0.05, pr.y + pr.h - 0.6, 0.24]], secCount);
  const hasSub = !!sp.sub;
  const box = { x: tx, y: hasSub ? 1.75 : 2.0, w: tw, h: hasSub ? 2.6 : 3.1 };
  const tr = fit(s, titleImg("section:" + sp.title.join("|")), box.x, box.y, box.w, box.h, { in: "drop", d: 450, t: 900, loop: "breathe", p: 2800 });
  if (hasSub) {
    const cap = /yesaya|YOHANES/.test(sp.sub);
    text(s, sp.sub, { x: tx, y: tr.y + tr.h + 0.05, w: tw, h: 0.95, fontSize: cap ? 34 : 30, color: COL.gold, objectName: fx({ in: "fadeUp", d: 1000, t: 700 }) });
  }
  // bintang jatuh lewat di langit
  const [sw, sh] = sizeOf("shootingStar.png", 0.8);
  pic(s, "shootingStar.png", -sw, 0.9, sw, sh, { in: "none", loop: "fly", dx: 1.25, dy: 0.12, p: 5200, wait: 1500 });
  // domba kecil berjalan di bukit
  const [dw, dh] = sizeOf("sheep.gif", 0.95);
  pic(s, "sheep.gif", left ? W - 3.2 : 2.6, 7.18 - dh, dw, dh, { in: "rise", d: 600, t: 600, loop: "walk", a: 0.05, p: 6000 }, { flipH: !left });
}

// ---------- ayat ----------
function verseSlide(s, sp) {
  base(s, "bg_section.jpg");
  logos(s);
  hang(s, "hStar", 0.9, 0.58, 300, 7);
  fit(s, art("star"), W - 2.0, 0.55, 1.5, 1.5, { in: "zoom", d: 300, t: 700 });
  // rombongan unta berjalan di bukit (Yes 60:6)
  const [cw, ch] = sizeOf("caravan.gif", 0.62);
  pic(s, "caravan.gif", -cw, 6.47 - ch, cw, ch, { in: "none", loop: "fly", dx: (W + cw) / W, dy: 0, p: 38000, wait: 0, lin: 1 });
  const cx = 1.25, cy = 1.35, cwid = W - 2.5, chei = 4.55;
  s.addShape("roundRect", { x: cx, y: cy, w: cwid, h: chei, rectRadius: 0.35, fill: { color: COL.navy2, transparency: 30 }, line: { color: COL.gold, width: 2.25, dashType: "dash" }, objectName: fx({ in: "fade", d: 100, t: 600 }) });
  // pita ref
  const lw = 0.2 * sp.ref.length + 1.0;
  s.addShape("roundRect", { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, rectRadius: 0.3, fill: { color: COL.teal }, line: { color: COL.ink, width: 2 }, objectName: fx({ in: "pop", d: 250, t: 500 }) });
  text(s, sp.ref, { x: W / 2 - lw / 2, y: cy - 0.3, w: lw, h: 0.6, fontSize: 22, color: COL.cream, charSpacing: 2, objectName: fx({ in: "pop", d: 250, t: 500 }) });
  // nomor ayat
  s.addShape("ellipse", { x: cx - 0.35, y: cy + 0.35, w: 1.05, h: 1.05, fill: { color: COL.gold }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "pop", d: 400, t: 600, loop: "breathe", p: 2200 }) });
  text(s, sp.num, { x: cx - 0.35, y: cy + 0.35, w: 1.05, h: 1.05, fontSize: 36, color: COL.navy, objectName: fx({ in: "pop", d: 400, t: 600, loop: "breathe", p: 2200 }) });
  const BW = cwid - 1.5, BH = chei - 0.75;
  let size = 40;
  for (; size > 22; size--) {
    const perLine = (BW * 72) / (size * 0.66);
    const lines = Math.ceil(sp.text.length / perLine) + 1;
    if (lines * size * 1.3 <= BH * 72) break;
  }
  placeBottom(s, art("sheep"), W - 1.4, 7.22, 1.0, { in: "rise", d: 700, t: 600 });
  placeBottom(s, art("shepherd"), W - 2.6, 7.3, 1.6, { in: "rise", d: 800, t: 600 });
  text(s, sp.text, { x: cx + 0.95, y: cy + 0.4, w: BW, h: BH, fontSize: size, align: "left", lineSpacingMultiple: 1.12, objectName: fx({ in: "fadeUp", d: 550, t: 700 }) });
}

// ---------- cover ----------
function coverSlide(s) {
  base(s, "bg_cover.jpg");
  ["hBaubleGold", "hStar", "hBell"].forEach((h, i) => hang(s, h, 0.75 + i * 1.25, 0.58, 1200 + i * 150, 6 + i));
  ["hBaubleTeal", "hStarCream", "hBaubleBlue"].forEach((h, i) => hang(s, h, W - 0.75 - i * 1.25, 0.58, 1250 + i * 150, 6 + i));
  logos(s);
  fit(s, "moon.png", 3.2, 0.75, 1.25, 1.25, { in: "fade", d: 200, t: 900, loop: "bob", a: 0.01, p: 3200 });
  fit(s, art("star"), W - 4.6, 0.65, 1.4, 1.4, { in: "zoom", d: 300, t: 800 });
  const t = fit(s, titleImg("cover:PERAYAAN NATAL"), 1.9, 0.95, W - 3.8, 1.9, { in: "drop", d: 400, t: 1000, loop: "breathe", p: 3000 });
  const by = t.y + t.h + 0.02, bw = 8.4;
  // pita
  s.addShape("rect", { x: (W - bw) / 2 - 0.55, y: by + 0.14, w: 0.8, h: 0.62, fill: { color: COL.teal2 }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "wipe", d: 1100, t: 700 }) });
  s.addShape("rect", { x: (W + bw) / 2 - 0.25, y: by + 0.14, w: 0.8, h: 0.62, fill: { color: COL.teal2 }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "wipe", d: 1100, t: 700 }) });
  s.addShape("roundRect", { x: (W - bw) / 2, y: by, w: bw, h: 0.72, rectRadius: 0.12, fill: { color: COL.teal }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "wipe", d: 1100, t: 700 }) });
  text(s, "REMAJA & NAPOSOBULUNG HKBP MANYAR", { x: (W - bw) / 2, y: by, w: bw, h: 0.72, fontSize: 25, color: COL.cream, charSpacing: 1, objectName: fx({ in: "wipe", d: 1100, t: 700 }) });
  text(s, "“IGNITED BY HIS LIGHT”", { x: 2.5, y: by + 0.85, w: W - 5, h: 0.7, fontSize: 36, color: COL.gold, italic: true, objectName: fx({ in: "fadeUp", d: 1600, t: 800 }) });
  text(s, "YOHANES 1: 5", { x: 2.5, y: by + 1.5, w: W - 5, h: 0.45, fontSize: 22, color: COL.cream, charSpacing: 3, objectName: fx({ in: "fadeUp", d: 1900, t: 700 }) });
  placeBottom(s, art("carolers"), 2.15, 7.3, 2.15, { in: "rise", d: 600, t: 800 });
  placeBottom(s, art("sheep"), 4.55, 7.22, 1.0, { in: "rise", d: 900, t: 600 });
  placeBottom(s, art("dog"), 5.55, 7.25, 0.95, { in: "rise", d: 1000, t: 600 });
  placeBottom(s, art("tree"), W - 1.3, 7.3, 2.95, { in: "rise", d: 700, t: 800 });
  placeBottom(s, art("snowman"), W - 3.35, 7.3, 2.15, { in: "rise", d: 800, t: 800 });
  placeBottom(s, "gifts.png", W - 4.95, 7.28, 1.05, { in: "pop", d: 1000, t: 600 });
  const [sw, sh] = sizeOf("shootingStar.png", 0.9);
  pic(s, "shootingStar.png", -sw, 0.7, sw, sh, { in: "none", loop: "fly", dx: 1.3, dy: 0.15, p: 4800, wait: 2600 });
  sparkles(s, [[2.4, 1.6, 0.34], [10.9, 2.2, 0.3], [1.6, 3.6, 0.26], [11.9, 3.9, 0.3], [6.66, 0.9, 0.22]], 3);
}

function xmasSlide(s) {
  base(s, "bg_cover.jpg");
  garland(s, 0);
  logos(s);
  const t = fit(s, titleImg("xmas:Merry Christmas 2026|& Happy New Year 2027"), 1.2, 1.35, W - 2.4, 3.4, { in: "drop", d: 400, t: 1000, loop: "breathe", p: 2600 });
  // kembang api / percikan
  sparkles(s, [[1.6, 2.0, 0.5], [2.4, 1.5, 0.3], [11.7, 1.9, 0.5], [10.9, 1.4, 0.3], [1.2, 3.6, 0.32], [12.1, 3.5, 0.34], [4.0, 4.9, 0.26], [9.3, 4.9, 0.26]], 5);
  placeBottom(s, art("kidsWave"), 2.0, 7.3, 2.0, { in: "rise", d: 600, t: 800 });
  placeBottom(s, art("dog"), 4.05, 7.25, 0.95, { in: "rise", d: 800, t: 600 });
  placeBottom(s, "gifts.png", 5.2, 7.28, 1.05, { in: "pop", d: 900, t: 600 });
  placeBottom(s, art("tree"), W - 1.3, 7.3, 2.9, { in: "rise", d: 700, t: 800 });
  placeBottom(s, art("snowman"), W - 3.3, 7.3, 2.1, { in: "rise", d: 800, t: 800 });
}

// ---------- acara ----------
let evCount = 0;
function eventSlide(s, sp) {
  const left = evCount++ % 2 === 0;
  base(s, "bg_event.jpg");
  bunting(s);
  logos(s);
  const px = left ? 0.95 : W - 0.95 - 4.0;
  const tx = left ? 5.0 : 0.8, tw = W - 5.0 - 0.8;
  // lingkaran sorot di belakang ikon
  s.addShape("ellipse", { x: px + 0.1, y: 1.65, w: 3.8, h: 3.8, fill: { color: COL.teal, transparency: 55 }, line: { color: COL.gold, width: 2.5, dashType: "dash" }, objectName: fx({ in: "zoom", d: 150, t: 600, loop: "spin", p: 24000, lin: 1 }) });
  const pr = fit(s, art(sp.prop), px + 0.35, 1.9, 3.3, 3.3, { in: "pop", d: 300, t: 800, loop: "bob", a: 0.012, p: 2200 });
  sparkles(s, [[px + 0.2, 1.7, 0.34], [px + 3.9, 2.0, 0.28], [px + 3.7, 5.2, 0.3]], evCount);
  const hasName = !!sp.name;
  const tr = fit(s, titleImg("event:" + sp.title.join("|")), tx, hasName ? 1.65 : 2.1, tw, hasName ? 2.15 : 3.0, { in: "drop", d: 450, t: 900, loop: "breathe", p: 2600 });
  if (hasName) {
    const nm = sp.name;
    const fs = nm.length > 18 ? 34 : 44;
    const nw = Math.min(tw, nm.length * fs * 0.0105 + 1.3);
    const ny = tr.y + tr.h + 0.1;
    s.addShape("roundRect", { x: tx + (tw - nw) / 2, y: ny, w: nw, h: 0.95, rectRadius: 0.47, fill: { color: COL.cream }, line: { color: COL.ink, width: 2.5 }, objectName: fx({ in: "pop", d: 1000, t: 600 }) });
    text(s, nm, { x: tx + (tw - nw) / 2, y: ny, w: nw, h: 0.95, fontSize: fs, color: COL.navy, objectName: fx({ in: "pop", d: 1000, t: 600 }) });
  }
  const chars = [["dog", 1.0], ["kidsWave", 1.9], ["carolers", 1.75], ["snowman", 2.0]];
  const [c, h] = chars[evCount % chars.length];
  placeBottom(s, art(c), left ? W - 1.6 : 1.7, 7.3, h, { in: "rise", d: 700, t: 700 });
  placeBottom(s, "gifts.png", left ? W - 3.6 : 3.7, 7.28, 0.95, { in: "pop", d: 900, t: 600 });
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "Perayaan Natal Remaja & Naposobulung HKBP Manyar 2026";
  pres.author = "Naposobulung HKBP Manyar";
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  fs.mkdirSync(path.join(__dirname, "out"), { recursive: true });
  let sec = null;
  const SEC = (n) => (n === 1 ? "Pembukaan" : n <= 85 ? "Ibadah Natal" : "Acara");
  slides.forEach((sp, i) => {
    const st = SEC(sp.n);
    if (st !== sec) { pres.addSection({ title: st }); sec = st; }
    const s = pres.addSlide({ sectionTitle: st });
    if (sp.type === "cover") coverSlide(s);
    else if (sp.type === "section") sectionSlide(s, sp);
    else if (sp.type === "song") songSlide(s, sp, i);
    else if (sp.type === "lyric") lyricSlide(s, sp);
    else if (sp.type === "interlude") interludeSlide(s, sp, i);
    else if (sp.type === "verse") verseSlide(s, sp);
    else if (sp.type === "xmas") xmasSlide(s);
    else if (sp.type === "event") eventSlide(s, sp);
  });
  fs.writeFileSync(path.join(__dirname, "out", "slides.json"), JSON.stringify(slides.map((x) => ({ n: x.n, type: x.type, prop: x.prop || null }))));
  await pres.writeFile({ fileName: path.join(__dirname, "out", "raw.pptx") });
  console.log("ok");
})();

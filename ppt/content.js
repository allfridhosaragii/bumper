// Isi tiap slide (urutan & teks sama persis dengan PPT_NATAL_26 asli).
// Lirik diambil langsung dari orig-text.json supaya tidak ada salah ketik baru.
const T = require("./orig-text.json");

const flat = (n) => T[n - 1].flat().map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
function lyric(n, song) {
  let lines = flat(n);
  let reff = false;
  if (/^REFF:?$/i.test(lines[0])) { reff = true; lines = lines.slice(1); }
  return { n, type: "lyric", song, reff, lines };
}
const sec = (n, title, prop, extra = {}) => ({ n, type: "section", title, prop, ...extra });
const song = (n, label, title, s, extra = {}) => ({ n, type: "song", label, title, song: s, ...extra });
const inter = (n, s) => ({ n, type: "interlude", song: s });
const verse = (n, ref, num, text) => ({ n, type: "verse", ref, num, text });
const ev = (n, title, prop, name, extra = {}) => ({ n, type: "event", title, prop, name, ...extra });

function verseOf(n) {
  const t = flat(n).join(" ");
  const m = t.match(/^(\d+):\s*(.*)$/);
  return { num: m[1], text: m[2] };
}

const S = [];
S.push({ n: 1, type: "cover" });
S.push(sec(2, ["PROSESI"], "lantern"));
S.push(sec(3, ["LITURGI PROSESI"], "candles"));
S.push(sec(4, ["PANGGILAN", "BERIBADAH"], "church"));
// isi Panggilan Beribadah (ditambahkan koor) – nomor 4.1-4.4 = slide sisipan setelah slide 4
const LIT = [
  [["P", "Jemaat Tuhan yang dikasihi Kristus! Firman itu telah menjadi manusia dan diam di antara kita. Di dalam Kristus, Sang Firman yang kekal, Allah menyatakan terang dan keselamatan-Nya bagi dunia. Terang itu bercahaya dalam kegelapan dan kegelapan tidak menguasainya!"], ["J", "Kristus adalah Terang sejati! Di dalam Dia ada hidup dan keselamatan!"]],
  [["P", "Di dalam Kristus, janji keselamatan Allah digenapi. Kuasa dosa dan maut tidak lagi berkuasa atas umat-Nya. Karena itu, marilah kita hidup sebagai anak-anak terang, berjalan dalam kebenaran dan melakukan kehendak-Nya."], ["J", "Terangilah hidup kami, ya Kristus! Teguhkan kami dalam iman dan kebenaran-Mu!"]],
  [["P", "Sebab Sang Terang telah datang ke dunia, marilah kita menghadap Allah dengan hati penuh syukur, menaikkan pujian dan memuliakan nama-Nya!"], ["J", "Bagi Kristus, Sang Terang dunia, segala hormat, pujian, dan kemuliaan!"]],
  [["P", "Marilah kita memulai Ibadah Perayaan Natal Naposobulung HKBP Manyar. Kita bernyanyi!"]],
];
LIT.forEach((rows, i) => S.push({ n: 4 + (i + 1) / 10, type: "liturgy", rows, step: i }));
S.push(song(5, "BERNYANYI BE 56: 1-2", ["SAI RO MA", "HAMUNA"], "A"));
S.push(lyric(6, "A"));
S.push(lyric(7, "A"));
S.push(inter(8, "A"));
S.push(sec(9, ["JEMAAT", "BERDIRI"], "kidsWave"));
S.push(lyric(10, "A"));
S.push(lyric(11, "A"));
S.push(sec(12, ["VOTUM - INTROITUS", "- DOA"], "dove"));
S.push(song(13, "BERNYANYI", ["GO TELL IT ON", "THE MOUNTAIN"], "B"));
for (let n = 14; n <= 22; n++) S.push(n === 18 ? inter(18, "B") : lyric(n, "B"));
S.push(sec(23, ["EPISTEL"], "bible", { sub: "yesaya 60: 1-6" }));
for (let n = 24; n <= 29; n++) { const v = verseOf(n); S.push(verse(n, "YESAYA 60", v.num, v.text)); }
S.push(song(30, "BERNYANYI BE 575", ["PUJI MA DEBATA", "NA SONGKAL"], "C"));
for (let n = 31; n <= 35; n++) S.push(lyric(n, "C"));
S.push(sec(36, ["DRAMA SEKUENS 1"], "masks", { sub: "“GELAP YANG KITA BIASAKAN”" }));
S.push(sec(37, ["CHOIR 1"], "carolers", { sub: "“HIS LIGHT IN US”" }));
S.push(sec(38, ["PANTOMIM"], "apple", { sub: "“PENCIPTAAN & KEJATUHAN DOSA”" }));
S.push(sec(39, ["CHOIR 2"], "angelTrumpet", { sub: "“O, DATANGLAH, IMMANUEL”" }));
S.push(sec(40, ["DRAMA SEKUENS 2"], "stable", { sub: "“JANJI DAN PALUNGAN”" }));
S.push(song(41, "BERNYANYI BE 53: 1-2", ["DI BETLEHEM", "DO TUBU"], "D"));
S.push(lyric(42, "D"));
S.push(inter(43, "D"));
S.push(lyric(44, "D"));
S.push(sec(45, ["DRAMA", "KELAHIRAN"], "stable"));
S.push(sec(46, ["TARI LILIN &", "PENYALAAN LILIN"], "candles"));
S.push(song(47, "BERNYANYI KJ 92", ["MALAM KUDUS"], "E"));
for (let n = 48; n <= 53; n++) S.push(lyric(n, "E"));
S.push(song(54, "BERNYANYI KJ 99:1", ["GITA SORGA", "BERGEMA"], "F"));
for (let n = 55; n <= 57; n++) S.push(lyric(n, "F"));
S.push(sec(58, ["DRAMA SEKUENS 3"], "lantern", { sub: "“BERJALAN DI DALAM TERANG”" }));
S.push(sec(59, ["CHOIR 3"], "angelTrumpet", { sub: "“HARK THE HERALD”" }));
S.push(song(60, "BERNYANYI", ["“DARI PULAU", "DAN BENUA”"], "G", { note: "BAHASA INGGRIS DAN BATAK" }));
for (let n = 61; n <= 66; n++) S.push(n === 64 ? inter(64, "G") : lyric(n, "G"));
S.push(sec(67, ["KHOTBAH"], "bible", { sub: "YOHANES 1:5" }));
{ const v = verseOf(68); S.push(verse(68, "YOHANES 1", v.num, v.text)); }
S.push(song(69, "BERNYANYI BE 62", ["“HALALAS NI ROHA", "GODANG”"], "H", { note: "(Sambil mengumpulkan Persembahan)" }));
for (let n = 70; n <= 83; n++) {
  if (n === 72 || n === 78) S.push(inter(n, "H"));
  else if (n === 75 || n === 81) S.push(sec(n, ["MUSIK", "MEMUJI TUHAN"], n === 75 ? "guitar" : "drum"));
  else S.push(lyric(n, "H"));
}
S.push(sec(84, ["JEMAAT", "BERDIRI"], "kidsWave"));
S.push(sec(85, ["DOA PENUTUP", "DAN BERKAT"], "dove"));
S.push({ n: 86, type: "xmas" });
S.push(ev(87, ["Video Opening"], "tv"));
S.push(ev(88, ["Opening MC"], "mic"));
S.push(ev(89, ["Sambutan"], "lectern", "ketua Natal"));
S.push(ev(90, ["Sambutan"], "lectern", "ketua Naposo"));
// slide 91 "Sambutan Perwakilan Orang Tua" dihapus (revisi acara)
S.push(ev(92, ["Sambutan"], "lectern", "Dewan Koinonia"));
S.push(ev(93, ["Kata Sambutan", "Pendeta"], "lectern"));
S.push(ev(93.5, ["Doa Makan"], "bowl")); // slide baru: doa makan (dibawakan orang lain)
S.push(ev(94, ["Video Teaser"], "tv"));
S.push(ev(95, ["Penampilan"], "stage", "IKAMABA"));
S.push(ev(96, ["Challenge:"], "wallet", "Saldo Tersedikit"));
S.push(ev(97, ["Penampilan"], "stage", "J-NES Voice"));
S.push(ev(98, ["Challenge:"], "phone", "Unread Message Terbanyak"));
S.push(ev(99, ["Kahoot"], "quiz"));
S.push(ev(100, ["Penampilan 3"], "stage", "MBP"));
S.push(ev(101, ["Challange:"], "camera", "Foto Terbanyak"));
S.push(ev(102, ["Penampilan 4"], "santahat", "Santa Lokal"));
S.push(ev(103, ["Challange:"], "cash", "Cash Terbanyak"));
S.push(ev(104, ["Penampilan 5"], "stage", "KASBARAK"));
S.push(ev(105, ["Doorprize +", "Santa Letter"], "envelope"));
S.push(ev(106, ["Closing MC"], "mic"));
S.push(ev(107, ["Tukar kado"], "gift"));

if (S.some((s, i) => i > 0 && s.n <= S[i - 1].n)) throw new Error("urutan slide tidak cocok");

// semua judul yang dirender jadi huruf gambar
const titles = [];
const addT = (lines, kind) => { const key = kind + ":" + lines.join("|"); if (!titles.find((t) => t.key === key)) titles.push({ key, lines, kind }); };
S.forEach((s) => {
  if (s.type === "section") addT(s.title, "section");
  if (s.type === "song") addT(s.title, "song");
  if (s.type === "event") addT(s.title, "event");
});
addT(["PERAYAAN NATAL"], "cover");
addT(["Merry Christmas 2026", "& Happy New Year 2027"], "xmas");
module.exports = { slides: S, titles };

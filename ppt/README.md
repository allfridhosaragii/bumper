# PPT Natal Naposo & Remaja HKBP Manyar — Redesign v1 (warna asli)

File jadi: **`out/PPT_NATAL_26_redesign_v1.pptx`** (107 slide, ±19 MB)

## Isi
- Warna mengikuti PPT asli: navy/teal gelap, teks putih, aksen emas.
- Konsep whimsical seperti bumper: lampu gantung, ornamen berayun, salju turun,
  anak-anak koor, malaikat, gembala & domba, kandang Betlehem, kafilah unta, dll.
- Semua teks/lirik diambil persis dari PPT asli (ejaan asli dipertahankan).
- Animasi bergerak: karakter & salju (GIF), ornamen berayun, bintang berkelip,
  bintang jatuh, kafilah lewat, teks masuk bertahap, transisi antar-slide
  (tirai untuk drama/choir, pintu untuk section, dorong untuk judul lagu, fade untuk lirik).

## Catatan pemakaian
- Animasi & GIF hanya jalan saat **Slide Show** di PowerPoint (bukan saat edit).
- Font: *Arial Rounded MT Bold* (bawaan Office). Judul berupa gambar lettering.
- Nama pengisi acara (slide 87–107) bisa diedit langsung di pil krem.
- Slide 68 tertulis ayat "15" sesuai PPT asli (kemungkinan maksudnya ayat 5).

## Build ulang
```
npm install            # pptxgenjs + playwright
node export.js         # render aset dari art.html
python3 make_gifs.py   # rakit GIF + salju
node build.js          # out/raw.pptx
python3 post.py out/raw.pptx out/PPT_NATAL_26_redesign_v1.pptx   # animasi, transisi, dedupe media
```

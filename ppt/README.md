# PPT Natal Naposo & Remaja HKBP Manyar — Redesign v1 (warna asli)

> **Versi aktif: MERAH** (`out/PPT_NATAL_26_redesign_v2_merah.pptx`). Revisi berikutnya hanya untuk versi merah;
> versi biru (`..._v1.pptx`) dibekukan dan tidak diubah lagi.
> Build versi merah: `THEME=red node export.js` (bila aset berubah), lalu
> `THEME=red node build.js && python3 post.py out/raw_red.pptx out/PPT_NATAL_26_redesign_v2_merah.pptx`


File jadi: **`out/PPT_NATAL_26_redesign_v1.pptx`** (107 slide, ±19 MB)

## Isi (revisi 2)
- Warna tetap mengikuti PPT asli: navy/teal gelap, teks putih, aksen emas.
- **Tanpa GIF.** Semua gerak memakai animasi asli PowerPoint (putar, skala, keyframe, fade), jadi
  halus mengikuti refresh rate layar (120 fps di layar 120 Hz, 60 fps di proyektor 60 Hz).
- Karakter & properti dipecah per bagian (kepala, lengan, sayap, api lilin, halaman Alkitab, ...),
  jadi bisa bernyanyi, melambai, mengepak, menyala, dan sebagainya.
- Tiap lagu punya adegan sendiri yang **bercerita** lewat transisi Morph:
  - Sai Ro Ma Hamuna: rombongan anak berjalan menuju gereja.
  - Go Tell It: gembala mendaki gunung, lalu malaikat datang.
  - Puji Ma Debata: anak-anak berkumpul satu per satu di pohon Natal.
  - Di Betlehem: kafilah unta mendekati kandang.
  - **Malam Kudus**: malam sunyi, bintang bercahaya ke Betlehem, gembala & domba tertidur,
    tujuh lilin menyala satu per satu, teks krem bercahaya dengan animasi pelan.
  - Gita Sorga: malaikat bertambah.
  - Dari Pulau dan Benua: planet berputar, anak dari berbagai pulau berdatangan.
  - Halalas: tumpukan kado persembahan makin tinggi.
- Lirik: animasi masuk bergiliran (naik, per kata, sapuan, kiri/kanan, zoom, per huruf, turun, dari
  tengah); dua slide berurutan tidak pernah sama.
- Alkitab (Epistel/Khotbah): halamannya membalik terus-menerus.
- Transisi kalem: Morph dalam satu lagu/adegan; fade halus 1,3–1,5 detik antar-bagian;
  fade lewat hitam masuk ke panggung drama/choir. Tidak ada lagi efek pintu/tirai/dorong.

## Catatan pemakaian
- Animasi hanya jalan saat **Slide Show** di PowerPoint (bukan saat edit).
- Morph butuh PowerPoint 2019 / Microsoft 365 / PowerPoint web; versi lebih lama otomatis memakai fade.
- Font: *Arial Rounded MT Bold* (bawaan Office). Judul berupa gambar lettering.
- Nama pengisi acara (slide 87–107) bisa diedit langsung di pil krem.
- Slide 68 tertulis ayat "15" sesuai PPT asli (kemungkinan maksudnya ayat 5).

## Build ulang
```
npm install            # pptxgenjs + playwright
node export.js         # render aset + rig per bagian dari art.html / rigs.js / scenes.js
node build.js          # out/raw.pptx + out/anim.json
python3 post.py out/raw.pptx out/PPT_NATAL_26_redesign_v1.pptx   # animasi, transisi, dedupe media
```

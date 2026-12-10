# bumper

Bumper **Natal Naposo & Remaja HKBP Manyar 2026**, untuk ditayangkan di layar gereja.

Terinspirasi dari bumper "Natal Nabasa" (yang dikirim koor):
- ada bingkai elips yang tergambar lalu terhapus,
- ada bintang yang berkelip,
- kepingan salju besar berputar pelan.

Dibuat dalam versi baru dengan warna dasar merah.

## Isi / perintilan
- **Warna dasar merah** (merah tua ke marun), dengan aksen emas.
- **Pita motif ulos/gorga Batak** (merah–putih–hitam–emas) di atas dan bawah, lengkap dengan rambu (rumbai) ulos. Polanya bergeser pelan.
- **Bintang Betlehem** emas di puncak bingkai, berdenyut dan bercahaya.
- **Bingkai elips ganda** dengan manik-manik berkelip. Bingkai ini tergambar seperti dilukis di awal loop dan terhapus di akhir.
- **Ornamen spiral gorga** (simeol-eol), daun holly, dan buah beri.
- **Pita merah** di bawah bingkai.
- **Teks:**
  - "Perayaan" dalam huruf sambung.
  - **NATAL** dalam huruf emas besar, dengan kilau yang menyapu 2× per loop.
  - "NAPOSO & REMAJA".
  - Tahun "2026".
  - "HKBP MANYAR".
- **Kepingan salju besar** yang berputar, salju turun, bintang berkelip, bokeh, dan sinar cahaya berputar di belakang.

## File
| File | Fungsi |
|---|---|
| `output/bumper-natal-naposo-remaja-loop.mp4` | Video 1920×1080, 30fps, **12 detik, loop mulus**. Putar dengan mode *repeat/loop*. |
| `index.html` | Versi animasi langsung di browser. Buka file ini, klik dua kali untuk layar penuh. |
| `render.js` | Script untuk merender ulang video setelah teks diubah. |

## Ganti teks
Ubah bagian `CONFIG` di `index.html`:

```js
const CONFIG = {
  script: "Perayaan",
  main: "NATAL",
  sub: "NAPOSO & REMAJA",
  church: "HKBP MANYAR",
  year: "2026",
};
```

Lalu render ulang dengan `node render.js`. Butuh Node.js, `playwright` dan `ffmpeg`.

Script ini menghasilkan dua file:
- versi loop 12 detik,
- versi ±1 menit (`output/bumper-natal-naposo-remaja-1menit.mp4`).

Cek cepat beberapa frame tanpa merender video:

```
node render.js --stills 1,4,8
```

Font: Cinzel, Cinzel Decorative, Great Vibes, Cormorant Garamond (SIL Open Font License).

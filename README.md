# bumper

Bumper **Natal Naposo & Remaja HKBP Manyar**, untuk ditayangkan di layar gereja.

Gayanya *whimsical*: lucu, seperti ilustrasi buku cerita, dengan garis yang sedikit "bergetar" seperti animasi gambar tangan. Warna dasarnya merah.

## Elemen & animasi
- **Kabel lampu natal** berayun. Lampunya menyala bergelombang dan sesekali berkedip.
- **Hiasan gantung** berayun, dan sesekali "tersenggol" sehingga berayun lebih kencang. Isinya bola natal, lonceng, permen tongkat, dan bintang berwajah senyum.
- **Dua malaikat kecil** terbang melayang membentuk angka 8 sambil mengepakkan sayap:
  - satu memegang bintang,
  - satu meniup terompet sampai keluar not lagu.
- **Tulisan "Natal"**: tiap huruf bergoyang, lalu melompat bergantian (squash & stretch). Sesudahnya "Naposo & Remaja" memantul, dan garis di samping "HKBP Manyar" berombak.
- **Kandang Betlehem**: bayi Yesus bercahaya, kilauan naik dari palungan, dan bintang Betlehem berdenyut.
- **Domba-domba**:
  - satu berjalan bolak-balik dengan kaki melangkah,
  - yang lain melompat kecil, berkedip, dan bilang "Mbeee~" / "Mbe!".
- **Gereja kecil** dengan lonceng berayun ("ding!") dan jendela berkelip.
- **Pohon natal**: bergoyang, bola hiasnya berkedip, dan bintangnya berwajah.
- **Kado**: tumpukannya bergoyang, lalu tutupnya terbuka dan meletuskan confetti.
- **Langit dan latar**:
  - burung kecil berselendang terbang melintas,
  - tiga bintang jatuh lewat per loop,
  - salju turun, salju di tanah berkilau,
  - doodle di latar ikut berkelip.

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
  main: "Natal",
  sub: "Naposo & Remaja",
  church: "HKBP Manyar",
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

Font: Caprasimo dan Playpen Sans (SIL Open Font License).

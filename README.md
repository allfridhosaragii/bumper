# bumper

Bumper **Natal Naposo & Remaja HKBP Manyar**, untuk ditayangkan di layar gereja.

Gayanya *whimsical*: lucu, seperti ilustrasi buku cerita, dengan garis yang sedikit "bergetar" seperti animasi gambar tangan. Warna dasarnya merah.

## Elemen
- **Lampu natal warna-warni** yang berkedip bergantian.
- **Hiasan gantung yang berayun**: bola natal, lonceng, permen tongkat, dan bintang berwajah senyum.
- **Dua malaikat kecil** yang terbang naik-turun sambil mengepakkan sayap:
  - satu memegang bintang,
  - satu meniup terompet sampai keluar not lagu.
- **Kandang Betlehem** dengan bayi Yesus di palungan yang bercahaya, plus bintang Betlehem di atasnya.
- **Domba-domba lucu** yang melompat kecil dan berkedip.
- **Gereja kecil** di atas bukit salju, jendelanya berkelip.
- **Pohon natal** dengan bintang berwajah. Di sebelahnya ada tumpukan kado yang tutupnya terbuka sendiri.
- **Salju turun** dan **bintang jatuh** yang lewat sekali per loop.
- **Teks**: "Natal" (tiap huruf bergoyang, dengan daun holly), "Naposo & Remaja", dan "HKBP Manyar".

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

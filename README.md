# bumper

Bumper **Natal Naposo & Remaja HKBP Manyar**, untuk ditayangkan di layar gereja.

Gayanya *whimsical*: lucu, seperti ilustrasi buku cerita, dengan garis yang sedikit "bergetar" seperti animasi gambar tangan. Warna dasarnya merah.

## Elemen & animasi
Bumpernya dibuat seperti satu desa kecil yang sedang merayakan Natal. Semuanya bergerak, dan ada efek kamera (parallax) yang pelan, jadi tiap lapisan bergeser dengan kecepatan berbeda dan terasa ada kedalaman.

**Langit & latar**
- Pancaran sinar hand-drawn yang berputar pelan.
- Coretan doodle yang berkelip.
- Awan lucu (ada yang berwajah) melayang di bawah para malaikat.
- Bukit jauh dengan siluet **rumah bolon Batak** dan cemara.
- **Tiga orang Majus naik unta** berjalan melintasi bukit menuju bintang.
- Bintang Betlehem berdenyut. Tiga bintang jatuh lewat, dan seekor burung kecil terbang melintas.

**Desa (bukit tengah)**
- Rumah-rumah dengan cerobong berasap dan jendela yang menyala.
- **Rumah bolon berwarna** dengan gorga merah-putih-hitam dan lampu natal.
- Gereja dengan lonceng berayun ("ding!").
- Domba kecil yang berjalan dan bilang "Mbe!".

**Depan**
- **Empat anak naposo bernyanyi natal**: mulutnya bergerak, badan bergoyang, mata berkedip, dan not lagu beterbangan.
  - satu memegang buku lagu,
  - satu memetik gitar,
  - satu membawa lilin yang apinya bergoyang,
  - dua memakai **syal ulos**.
- Anak anjing yang menggoyangkan ekor, memiringkan kepala, dan menggonggong "Guk!".
- **Manusia salju berselendang ulos** yang melambai.
- Gembala yang menatap bintang.
- Domba yang bilang "Mbeee~".
- Kandang Betlehem dengan bayi Yesus yang bercahaya.
- Pohon natal yang bergoyang dengan bola hias berkedip.
- Kado yang meletuskan confetti.

**Dekorasi atas & bingkai**
- Lampu natal yang menyala bergelombang.
- **Bendera segitiga motif ulos** yang berkibar.
- Hiasan gantung yang berayun.
- Dahan cemara bersalju di sudut atas.
- Semak salju dengan holly, permen tongkat, dan lentera di sudut bawah.

**Teks**
- **"Natal"**: ada salju di atas tiap huruf, dan hurufnya melompat bergantian.
- **"Naposo & Remaja"**: di atas pita banner hijau yang berkibar.
- **"HKBP Manyar"**.

## File
| File | Fungsi |
|---|---|
| `output/bumper-natal-naposo-remaja-loop.mp4` | Video 1920×1080, 30fps, **24 detik, loop mulus**. Putar dengan mode *repeat/loop*. |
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
- versi loop 24 detik,
- versi panjang 72 detik (`output/bumper-natal-naposo-remaja-panjang.mp4`).

Cek cepat beberapa frame tanpa merender video:

```
node render.js --stills 1,4,8
```

Font: Caprasimo dan Playpen Sans (SIL Open Font License).

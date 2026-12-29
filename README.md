# Firtuzam — Hiu Berzirah

Dua versi game hiu lapar:

- **Firtuzam 3D (Unity + C#)** — ada di folder [`unity/`](unity/README.md). Model, efek, dan suara dibuat lewat kode C#. Buka folder `unity/` dengan Unity 2022.3 LTS, lalu pakai menu **Firtuzam → Build Windows 64-bit**. Langkah lengkap ada di [unity/README.md](unity/README.md).
- **Firtuzam 2D (browser)** — versi web di root repo ini (HTML + Canvas 2D). Cara main ada di bawah.

## Versi web 2D

Game hiu 2D di browser. Makan ikan dan kepiting sebelum waktu makan habis, hindari ranjau dan ubur-ubur, dan jangan biarkan hiu kamu mati kelaparan.

![Tangkapan layar menu Firtuzam](assets/hero.png)

### Aturan main

- **Waktu makan 60 detik.** Setiap ikan, kepiting, atau ikan emas yang dimakan langsung mengisi ulang waktu makan menjadi 60 detik. Kalau tidak makan selama 60 detik, permainan selesai.
- **3 nyawa.** Ranjau meledak dan ubur-ubur menyengat. Setiap tabrakan mengurangi 1 nyawa dan memberi kebal singkat.
- **Kombo.** Makan lagi dalam 3,4 detik untuk menaikkan pengali poin hingga x5. Tabrakan mereset kombo.
- **Mangsa:** ikan (10 poin), kepiting (25 poin), ikan emas (40 poin, lebih cepat).
- **Skor terbaik** disimpan di browser (localStorage).

### Kontrol

| Aksi | Keyboard | Layar sentuh / mouse |
| --- | --- | --- |
| Berenang | `W A S D` atau panah | D-pad kiri bawah, atau seret/tahan di arena |
| Lunjang | `Spasi` atau `Shift` | Tombol **LUNJANG** kanan bawah |
| Jeda | `P` atau `Esc` | Tombol jeda di kanan atas |
| Suara | `M` | Tombol speaker di kanan atas |

### Menjalankan

Tidak perlu build atau instalasi. Game ini hanya memakai HTML, CSS, JavaScript, dan satu gambar.

```bash
python3 -m http.server 3000
```

Lalu buka `http://localhost:3000`.

Untuk mencoba rilis statis di GitHub Pages, aktifkan Pages dari branch `main` (folder root).

### Isi folder

```
index.html          Struktur halaman, HUD, menu, dan tombol hiu
styles.css          Mengimpor tiga berkas tampilan di bawah
styles-base.css     Dasar, HUD, dan tata letak responsif
styles-menu.css     Menu utama dan ilustrasi pembuka
styles-play.css     Arena, kontrol hiu, jeda, dan layar hasil
js/01-core.js       Konfigurasi, state, penyimpanan, dan suara Web Audio
js/02-world.js      Latar laut, kehidupan ambien, dan pemunculan mangsa
js/03-fx.js         Partikel dan efek ledakan
js/04-flow.js       Alur permainan, HUD, jeda, dan akhir permainan
js/05-player.js     Gerakan hiu, lunjang, makan, dan skor
js/06-update.js     Gerak mangsa, rintangan, tabrakan, dan pembaruan
js/07-art-bg.js     Gambar cahaya dan latar bergerak
js/08-art-shark.js  Gambar hiu berbaju baja
js/09-art-prey.js   Gambar ikan, kepiting, ranjau, dan ubur-ubur
js/10-art-fx.js     Gambar partikel dan peringatan lapar
js/11-main.js       Render, input, loop, dan pembantu debug
assets/hero.png     Ilustrasi menu
favicon.svg         Ikon situs
unity/              Proyek Unity 3D (C#) — lihat unity/README.md
```

### Catatan teknis

- Tanpa library atau aset eksternal saat bermain. Suara dibuat dengan Web Audio API.
- Arena dan sprite digambar langsung di Canvas 2D.
- Ukuran total repo jauh di bawah 60 MB.
- Tambahkan `#debug` pada URL untuk membuka pembantu uji `window.__firtuzamDebug`.

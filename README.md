# Firtuzam — Hiu Lapar

Game hiu 2D di browser. Makan ikan dan kepiting sebelum waktu makan habis, hindari ranjau dan ubur-ubur, dan jangan biarkan hiu kamu mati kelaparan.

![Tangkapan layar menu Firtuzam](assets/hero.webp)

## Aturan main

- **Waktu makan 60 detik.** Setiap ikan, kepiting, atau ikan emas yang dimakan langsung mengisi ulang waktu makan menjadi 60 detik. Kalau tidak makan selama 60 detik, permainan selesai.
- **3 nyawa.** Ranjau meledak dan ubur-ubur menyengat. Setiap tabrakan mengurangi 1 nyawa dan memberi kebal singkat.
- **Kombo.** Makan lagi dalam 3,4 detik untuk menaikkan pengali poin hingga x5. Tabrakan mereset kombo.
- **Mangsa:** ikan (10 poin), kepiting (25 poin), ikan emas (40 poin, lebih cepat).
- **Skor terbaik** disimpan di browser (localStorage).

## Kontrol

| Aksi | Keyboard | Layar sentuh / mouse |
| --- | --- | --- |
| Berenang | `W A S D` atau panah | D-pad kiri bawah, atau seret/tahan di arena |
| Lunjang | `Spasi` atau `Shift` | Tombol **LUNJANG** kanan bawah |
| Jeda | `P` atau `Esc` | Tombol jeda di kanan atas |
| Suara | `M` | Tombol speaker di kanan atas |

## Menjalankan

Tidak perlu build atau instalasi. Game ini hanya memakai HTML, CSS, JavaScript, dan satu gambar.

```bash
python3 -m http.server 3000
```

Lalu buka `http://localhost:3000`.

Untuk mencoba rilis statis di GitHub Pages, unggah seluruh isi repo lalu aktifkan Pages dari branch utama (folder root).

## Isi folder

```
index.html          Struktur halaman, HUD, menu, dan tombol hiu
styles.css          Tampilan responsif (desktop, ponsel, lanskap)
game.js             Logika game, render Canvas 2D, dan suara Web Audio
assets/hero.webp     Ilustrasi menu
favicon.svg         Ikon situs
```

## Catatan teknis

- Tanpa library atau aset eksternal saat bermain. Suara dibuat dengan Web Audio API.
- Arena dan sprite digambar langsung di Canvas 2D.
- Ukuran total repo jauh di bawah 60 MB.
- Tambahkan `#debug` pada URL untuk membuka pembantu uji `window.__firtuzamDebug`.

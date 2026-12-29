# Firtuzam 3D (Unity + C#)

Game hiu berzirah 3D. Semua model, tekstur, dan suara dibuat lewat kode C# saat game berjalan. Tidak ada aset gambar atau audio yang perlu diunduh.

## Isi proyek

```
Assets/Scripts/
  Cfg.cs           Aturan permainan dan ukuran arena
  Art.cs           Mesh dan material prosedural (badan hiu, sirip, kerucut)
  ArtUi.cs         Tekstur UI prosedural (panel, hati, tombol)
  Shark.cs         Gerak hiu, lunjang, mulut, kedip saat kebal
  SharkModel.cs    Model hiu berzirah (pelat baja, sirip, ekor, gigi, mata)
  Creatures.cs     Ikan, ikan emas, dan kepiting
  Hazards.cs       Ranjau laut dan ubur-ubur
  Ocean.cs         Dasar laut, batu, karang, rumput laut, gelembung
  Fx.cs            Partikel cahaya (makan, tabrakan, jejak lunjang)
  Sfx.cs           Suara sintetis (makan, lunjang, kena bahaya, musik latar)
  Hud.cs           HUD, D-pad layar, tombol DASH
  HudMenus.cs      Menu utama, jeda, dan layar akhir
  Game.cs          Titik masuk, kamera, alur menu/mulai/jeda
  GamePlay.cs      Aturan main, tabrakan, skor, kombo, pemunculan mangsa
Assets/Editor/
  FirtuzamBuild.cs Menu build satu klik
Packages/manifest.json
ProjectSettings/ProjectVersion.txt   Unity 2022.3.20f1
```

## Cara build

1. Buka **Unity Hub → Add → Add project from disk**, pilih folder `unity/` ini. Gunakan **Unity 2022.3 LTS** (versi lebih baru juga bisa; ikuti prompt upgrade).
2. Di Unity, buka menu **Firtuzam → Build Windows 64-bit**. Hasil ada di `unity/Build/Windows/Firtuzam.exe`.
3. Untuk build yang lebih besar (biasanya 60 MB ke atas), pakai **Firtuzam → Build Windows 64-bit (IL2CPP, 60+ MB)**. Menu ini butuh modul *Windows Build Support (IL2CPP)* dari Unity Hub.

Lewat command line:

```
Unity -batchmode -quit -projectPath unity -executeMethod Firtuzam.EditorTools.FirtuzamBuild.BuildWindows
```

Game juga bisa langsung dicoba tanpa build: tekan **Play** di scene kosong mana pun. Game membuat kamera, laut, hiu, dan UI sendiri saat scene mulai.

## Aturan main

- Waktu makan 60 detik. Makan ikan, kepiting, atau ikan emas mengisi ulang menjadi 60 detik. Kalau habis, permainan selesai.
- 3 nyawa. Ranjau dan ubur-ubur mengurangi 1 nyawa dan memberi kebal singkat.
- Kombo hingga x5 (jendela 3,4 detik). Ikan 10, kepiting 25, ikan emas 40, dikali kombo.
- Skor terbaik disimpan dengan PlayerPrefs.

## Kontrol

- `W A S D` / panah: arahkan hiu. `Spasi`: dash. `P` / `Esc`: jeda.
- Tombol layar: D-pad di kiri bawah, tombol DASH di kanan bawah (mouse atau sentuh).

## Catatan

- Kode sudah dicek kompilasi dengan compiler C# .NET 8 dan referensi UnityEngine 2021.3: 0 error, 0 peringatan.
- Build dan tampilan 3D belum dijalankan di sini karena Unity Editor tidak tersedia di mesin pembuat. Silakan build di komputer dengan Unity.
- Build Windows (Mono) biasanya 50–80 MB. Jika harus di atas 60 MB, gunakan opsi IL2CPP di atas.

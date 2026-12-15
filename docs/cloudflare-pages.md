# Publikasi Konterku di Cloudflare Pages

Proyek Pages terhubung langsung ke repositori GitHub `ryzakka/konterku`.
Di **Workers & Pages → konterku → Settings**, gunakan pengaturan berikut.

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Automatic production deployments | Aktif |
| Framework preset | None |
| Build command | `node scripts/build-pages.mjs` |
| Build output directory | `dist` |
| Root directory | Kosong (akar repositori) |

Gunakan Node.js bawaan Pages versi 22 atau lebih baru. Gim ini tidak memerlukan
instalasi paket, token API, atau alur GitHub Actions tambahan.

Setelah menyimpan perubahan, buka **Deployments** dan pilih **Retry deployment**
pada commit terbaru dari `main`. Selanjutnya setiap push ke `main` akan memicu
deploy otomatis. Periksa statusnya di Pages atau di pemeriksaan commit GitHub.

## Uji hasil build di komputer

Jalankan dari akar repositori dengan Node.js dan Python terpasang.

```sh
node scripts/build-pages.mjs
python -m http.server 3000 --directory dist
```

Buka http://localhost:3000/ dan coba mulai permainan dari salah satu slot.
Folder `dist` dibuat ulang setiap build. Simpan perubahan di berkas sumber.
Beranda langsung memuat gim. Halaman lama `mainkan.html`, `denah.html` dan
`samping.html` tetap tersedia. Folder `docs` dan `tests` tidak ikut disalin.

Gunakan alamat produksi yang sama saat melanjutkan permainan. Simpanan tersimpan
di peramban untuk masing-masing alamat situs. Localhost dan URL pratinjau memiliki
simpanan terpisah dari https://konterku.pages.dev/.

## Masuk ke adegan untuk pengujian

Di beranda, ketuk atau klik tulisan **Versi** di kanan bawah lima kali dalam empat detik. Pilih Alya atau Arga lalu pilih adegan. **Jelajah bebas** menerima lokasi, hari 1–360 dan jam 06:30–23:00. Hari menentukan kalender dan jadwal warga. Progres usaha dimulai dari awal, tanpa menyimulasikan hari sebelumnya.

Adegan khusus menyiapkan kondisi cerita sementara. Misalnya, **Janji kencan** menempatkan pemain di dekat pasangan yang dipilih. Sapa dia untuk memulai. **Nara cemburu soal bunga** langsung membuka percakapan di lapangan.

Penanda **Uji** muncul di dekat jam. Gunakan **Jeda → Pilih ulang adegan** untuk memulai sesi baru atau **Jeda → Kembali ke judul** untuk keluar. Dari konter, kembali ke gang dahulu. Mengganti adegan lewat Jeda, keluar atau memuat ulang halaman menghapus progres uji. Kedua slot permainan tetap terpisah.

Untuk memeriksa pemisahan slot secara otomatis, jalankan `node scripts/cek-uji-coba.cjs` saat hasil build tersedia di port 3000. Pemeriksaan opsional ini memakai Playwright dan Chromium dalam profil sementara. Variabel `CHROMIUM_PATH` dapat menunjuk ke Chromium lokal.

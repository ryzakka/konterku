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

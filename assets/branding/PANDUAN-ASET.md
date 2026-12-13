# Aset identitas Konterku

- `logo-konterku.png` memuat wordmark transparan.
- `ikon-play-store-512.png` berukuran 512 × 512 piksel untuk listing Google Play.
- `ikon-192.png` dan `favicon-32.png` adalah versi kecil untuk antarmuka web.
- `layar-pembuka.jpg` adalah ilustrasi 1920 × 1080 untuk layar judul atau splash dalam gim.
- `android/res/` berisi lapisan foreground dan background 432 × 432 serta XML adaptive icon untuk Android 8.0 ke atas. Salin direktori sumber daya tersebut ke modul Android dan arahkan `android:icon` ke `@mipmap/ic_konterku`. Proyek Android yang masih mendukung versi sebelum Android 8.0 memerlukan ikon cadangan pada direktori mipmap yang sesuai.

Aset layar pembuka adalah gambar layar gim. Ia dapat ditampilkan setelah aplikasi mulai dan berbeda dari splash sistem Android.

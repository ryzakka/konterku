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

Buka http://localhost:3000/ untuk memainkan Kebun Kenanga. Pilih **Mulai Baru**, isi nama petani dan nama kebun, lalu pilih penampilan. Gunakan panah di samping **Acak** untuk melihat petani dari empat arah. Tekan **Mulai Berkebun** untuk menyimpan karakter. Pilih sabit lalu ketuk jagung matang. Buka tas untuk menjual panen. Ketuk jam untuk tidur.

**Lanjutkan** membuka kebun yang sudah ada atau menampilkan daftar jika ada lebih dari satu kebun. Ketiga slot tersimpan di peramban ini. Simpanan lama memakai slot pertama. Jika semua slot terisi, pilih slot dan konfirmasi penggantian setelah membuat karakter. Untuk mengganti nama atau penampilan tanpa kehilangan progres, buka **Menu → Ubah Petani** di kebun. **Menu → Beranda** mengembalikan pemain ke halaman judul.

Jalankan `node scripts/cek-beranda.cjs` untuk menguji pembuatan petani, pergantian slot, konfirmasi dan simpanan lama. Atur `PREVIEW_DIR` ke direktori yang sudah ada untuk menyimpan pratinjau desktop dan ponsel.

Jalankan `node scripts/cek-kebun.cjs` dengan Playwright dan Chromium untuk menguji alur kebun. Konterku klasik tersedia di `klasik.html` dengan slot simpanan terpisah.

Jalankan `node scripts/cek-antarmuka.cjs` untuk menguji tampilan desktop dan ponsel serta pembelian benih. Gunakan `PREVIEW_DIR` untuk menyimpan tangkapan layar ke folder yang sudah ada. Skrip menggunakan profil uji dengan barang dan pertemanan contoh.

Uji inventaris dengan `node scripts/cek-tas.cjs`. Tekan **I** atau ketuk tas untuk memilih alat dan benih. Tab **Peti** menyimpan barang secara terpisah. Hanya barang di tas yang dapat dijual, diberikan kepada warga, ditanam, atau digunakan untuk membangun. Fitur irigasi ada di **Tas → Kebunku**.

Uji lahan dengan `node scripts/cek-lahan.cjs` dan jalankan `node scripts/cek-desa.cjs` untuk memeriksa pembangunan, hadiah warga, pergantian tahun, dan bonus musiman. Tes desa menggunakan simpanan sementara berisi bahan dan koin untuk empat proyek. Setel `PREVIEW_DIR` ke direktori yang sudah ada untuk menyimpan tangkapan layar awal musim gugur, dingin, dan semi.

Ketuk papan **Hutan** di depan rumah atau tekan **J** untuk memilih kawasan jelajah. Ketuk tanah untuk berjalan, atau pilih batuan, bahan berkilau dan riak air agar petani mendekat. Gunakan tombol arah atau WASD untuk berjalan dan **E** untuk berinteraksi. Tekan **M** untuk memperbesar peta, **I** untuk membuka bekal, dan **Esc** untuk pulang. Peta besar bisa diketuk untuk menuju penanda. Buku Kebun juga bisa mengarahkan pemain ke bahan musiman.

Buat beliung, bubu dan perahu di bengkel. Tambang dua batu di lantai terdalam yang sudah terbuka untuk membuka tangga berikutnya. Uji perjalanan dengan `node scripts/cek-jelajah.cjs` dan jalur setiap musim dan lantai dengan `node --test tests/wilayah.test.cjs`.

Di **Desa**, ketuk bangunan untuk masuk, atau tekan **M** untuk memilih tujuan pada peta. **Jadwal** atau **T** menampilkan kegiatan harian enam warga. Tekan **Temui** untuk berjalan ke lokasi mereka. Gunakan **+1 jam** untuk menunggu. Ketuk pemilik untuk mengobrol dan **Meja layanan** untuk bertransaksi saat pemilik bekerja. Gunakan **Keluar** atau **Esc** untuk kembali ke jalan.

Uji denah, jam kerja, pertemanan lama dan biaya layanan dengan `node --test tests/kampung.test.cjs`. Jalankan `node scripts/cek-kampung.cjs` untuk menguji kunjungan dan transaksi dalam Chromium. Skrip memakai simpanan uji terpisah dengan tenaga dan bahan contoh untuk klinik dan pandai besi.

Untuk merekam animasi enam warga, jalankan `node scripts/rekam-desa.cjs` dengan Playwright, Chromium dan FFmpeg. Skrip membuka gim di `http://localhost:3000` atau `KONTERKU_URL` menggunakan profil sementara. Kamera hanya merekam kanvas permainan. Skrip mengatur jam pada simpanan uji untuk menampilkan pagi hingga malam dan menyimpan MP4 tanpa suara serta GIF singkat di `pratinjau` atau `PREVIEW_DIR`. Gunakan `CHROMIUM_PATH` untuk memilih Chromium lokal.

Dengan pengaturan yang sama, jalankan `node scripts/rekam-aksi.cjs` untuk merekam `Kenanga-Aksi-Petani.mp4`. Skrip menyiapkan petak, beliung dan ternak dalam profil sementara. Setiap adegan menggunakan kontrol gim dan memeriksa tenaga atau barang yang dihasilkan. Nama aksi di pojok kiri bawah hanya muncul di video.

Saat bermain, ketuk petak atau sasaran dan tunggu petani mendekat. Perubahan tersimpan segera saat aksi berhasil. Petak dan batuan di layar berubah saat alat menyentuh sasaran. Pemain bisa langsung bergerak lagi untuk memotong animasi. Di kandang atau padang, pilih hewan dan gunakan tombol perawatan.

### Kehidupan sosial dan keluarga

Buka **Kalender → Relasi warga** untuk melihat hadiah favorit, tanggal lahir dan hati enam warga. Pilih potret untuk menemui mereka. Obrolan menambah 1 hati dan hadiah favorit menambah 2 hati. Masing-masing bisa dilakukan sekali sehari. Bunga dan buket memakai jatah hadiah yang sama. Saat ulang tahun, hadiah memberi 2 hati tambahan dan meniup lilin bersama menambah 1 hati. Tahun berikutnya dimulai setelah 28 hari.

Pilih **Cerita & hati** saat mengobrol. Adegan pribadi terbuka pada 3 dan 8 hati. Pilihan di adegan pertama memengaruhi dialog berikutnya. Keduanya bisa dimainkan sebagai sahabat.

- Setelah cerita pertama dan 5 hati, pilih **Ungkapkan perasaan** untuk berpacaran dengan satu warga. Kencan di kebun bunga, dermaga atau malam lampion memakan satu jam dan menambah 2 hati. Mulai paling lambat pukul 20.00, sekali sehari.
- Setelah dua kencan, kedua cerita dan 10 hati, siapkan cincin kecubung atau rubi lewat resep atau beli saat melamar. Cincin terpakai dan pilihan pasangan terkunci saat **Berikan cincin** ditekan. Mulai esok harinya, temui pasangan dan pilih **Hadiri pernikahan**.
- Pasangan berada di rumah sebelum pukul 07.00 dan mulai pukul 19.00 (Sari mulai 20.00). Ketuk pasangan atau buka **Perabot → Keluarga** untuk menyapa dan makan bersama. Dua hari setelah menikah, kalian bisa mengadopsi dan menamai satu anak. Gendong bayi setiap hari. Setelah tiga hari ia tumbuh menjadi balita dan bisa diajak bermain.

Jalankan `node --test tests/hubungan.test.cjs` untuk memeriksa aturan hubungan dan `node scripts/cek-hati.cjs` untuk menguji layar sentuh serta muat ulang. Dengan konfigurasi Playwright dan FFmpeg di atas, `node scripts/rekam-hati.cjs` merekam [perjalanan bersama Nara](../pratinjau/Kenanga-Hati.mp4). Rekaman dimulai dengan satu hati, satu tomat dan satu cincin rubi pada hari ulang tahun Nara. Semua perubahan hubungan dan pergantian hari selanjutnya memakai kontrol gim.

### Profil, keahlian dan mutu hasil

Ketuk bar EXP atau potret di kiri atas, pilih **Profil petani** dari menu, atau tekan **P** di kebun. Profil memakai nama dan penampilan petani di slot aktif. Simpanan lama dimulai dari level 1 tanpa mengubah barang, koin, atau lahan. Pengalaman sebelum pembaruan tidak dihitung surut.

Bertani, beternak, memancing, menambang dan memasak punya bar EXP masing-masing. Jumlah EXP kelimanya menentukan level petani. Level pertama membutuhkan 30 EXP untuk naik dan setiap ambang berikutnya bertambah 15 EXP. Level tertinggi adalah 10. Merawat ternak dihitung sekali per hewan per jenis perawatan per hari. Percobaan gagal atau dibatalkan tidak menghasilkan EXP.

| Mutu | Level keahlian | Level jika tepat | Bonus harga jual |
| --- | --- | --- | --- |
| Biasa | 1 | 1 | 0% |
| Perak ★ | 3 | 2 | 25% |
| Emas ★★ | 6 | 5 | 50% |
| Premium ★★★ | 9 | 8 | 100% |

Untuk mendapat mutu lebih awal, lakukan tanam dan siram tepat, panen tepat, elus hewan sebelum mengambil hasil, lakukan semua tarikan atau pukulan dengan sempurna, atau angkat masakan di zona hijau. Bintang di slot tas dan peti menandai mutu tertinggi. Pilih barang untuk melihat rinciannya. Penjualan, pesanan dan transfer mengambil mutu tertinggi lebih dulu. Bahan masakan dan hadiah memakai mutu terendah lebih dulu. Harga musim dihitung sebelum bonus mutu, lalu pesanan menambahkan bonus 50%.

Buka **Upgrade alat** dari profil, bengkel atau layanan pandai besi Jati. Kumpulkan bahan di tas dan periksa biaya sebelum menekan **Tempa**. Setiap alat memiliki tingkat sendiri. Palu dan beliung berbagi tingkat, namun pemain tetap perlu membuat beliung untuk menambang.

| Tingkat | Biaya untuk naik ke tingkat ini | Jangkauan cangkul atau penyiram | Tambahan lebar zona hijau sabit, kapak, palu dan pancing |
| --- | --- | --- | --- |
| Kayu | Alat awal | 1 petak | 0% |
| Tembaga | 55 koin, 3 kayu, 2 batu | 3 petak | 10% |
| Besi | 120 koin, 2 batangan besi, 5 kayu | 5 petak | 20% |
| Emas | 240 koin, 2 batangan emas, 1 batangan besi | 7 petak | 30% |
| Mithril | 480 koin, 3 batangan perak, 1 berlian | 9 petak | 40% |

Satu aksi area memakai satu tenaga. Penyiraman tambahan membasahi tanaman yang belum matang dan masih kering. Bonus ketepatan berlaku untuk petak utama. Cangkul hanya mengolah petak kosong yang bebas halangan.

Jalankan `node --test tests/keahlian.test.cjs` dan `node scripts/cek-profil.cjs` untuk memeriksa perkembangan, harga, perpindahan barang serta kontrol sentuh. Rekam ulang [video profil dan upgrade alat](../pratinjau/Kenanga-Profil.mp4) melalui `node scripts/rekam-profil.cjs`. Skrip memakai simpanan contoh dengan tanaman siap panen, EXP mendekati ambang level, penyiram emas, bahan tempa dan koin. Panen, penempaan, penyiraman dan penjualan dilakukan lewat kontrol gim.


### Dari benih ke pesanan warga

Pilih alat lalu ketuk petak untuk bekerja cepat. Untuk membidik bonus, dekati petak lalu tekan **E** atau tombol aksi. Pilih jenis benih di bilah alat sebelum menanam.

- Jatuhkan benih saat sejajar dengan lubang. Saat menyiram, tahan tombol lalu lepaskan di zona hijau. Bisa juga mengetuk sekali untuk menuang dan sekali lagi untuk berhenti.
- Tanam tepat dan siram tepat setidaknya sekali untuk mendapat satu hasil tambahan. Tanda emas menunjukkan perawatan yang sudah tercatat. Tetes air berarti tanaman perlu disiram dan kilau menandai panen.
- Panen saat lingkaran berubah hijau untuk mendapat satu lagi. Maksimal tiga hasil per tanaman dalam sekali panen. Jika meleset atau memilih **Cepat**, hasil dasar tetap masuk tas. Tutup sebelum aksi selesai untuk membatalkannya.
- Pilih **Pasar → Masak sendiri** atau buka dapur rumah. Masukkan bahan satu per satu lalu angkat di zona hijau agar satu set bahan menghasilkan dua porsi. Memasak dengan cara ini memakai 30 menit waktu gim. Sewa dapur desa 5 koin per masak sampai kompor rumah terpasang.
- Ketuk hasil di pasar untuk menentukan jumlah yang dijual. **Pesanan warga** menyediakan tiga pesanan sehari dengan bonus 50% dari harga pasar, dibulatkan ke atas. Setiap pesanan hanya dibayar sekali dan berganti setelah tidur.

Jalankan `node --test tests/hasil.test.cjs` untuk menguji aturan hasil dan transaksi, lalu `node scripts/cek-panen.cjs` untuk mencoba kontrol serta penyimpanan di Chromium. Buat ulang [video panen dan pesanan](../pratinjau/Kenanga-Panen.mp4) dengan `node scripts/rekam-panen.cjs`. Rekaman memakai kebun baru selama empat hari dalam gim dan mencakup suara permainan.

### Waktu, cuaca dan tombol aksi

Setelah tidur, petani bangun pukul 06.00. Sepuluh detik bermain memajukan jam sepuluh menit di semua area. Waktu yang dibutuhkan untuk melakukan pekerjaan tetap berlaku. Jam otomatis menjeda saat dialog, minigame, prolog, tata lahan atau Mode Santai dibuka dan saat tab disembunyikan. Jam berhenti di 23.50 sampai pemain memilih tidur.

Ketuk gambar langit di dekat jam untuk melihat prakiraan hari ini dan menunggu satu jam atau sampai perubahan berikutnya. TV di rumah menampilkan prakiraan besok. Kalender musim menentukan hari hujan. Gerimis dan hujan membasahi petak, tanah tetap basah saat langit cerah kembali. Badai disertai kilat dan suara guntur yang menyusul. Pengaturan **Kurangi gerakan** di perangkat mematikan kilat.

Ketuk kolam atau pohon untuk mendekat. Tekan **E** atau tombol **Pancing** atau **Tebang pohon** di dekat bilah alat. Dengan alat yang tepat di tangan, ketuk langsung objeknya. Saat tidak ada sasaran di dekat petani, tekan **E** atau **Pilih objek** lalu ketuk tujuan. Tombol aksi juga mengikuti tahap pengolahan petak dan jenis rintangan. Di kawasan jelajah, gunakan **E** atau tombol aksi untuk berinteraksi dengan objek terdekat.

Jalankan `node scripts/cek-cuaca.cjs` untuk menguji waktu, guntur dan interaksi lewat Chromium. Jalankan `node scripts/rekam-cuaca.cjs` untuk membuat [pratinjau cuaca](../pratinjau/Kenanga-Cuaca.mp4). Perekam menggunakan profil uji pada hari 1 dan 4, membersihkan jalur menuju pohon contoh dan memakai tombol tunggu untuk mempercepat perubahan cahaya. Aset audio cuaca bisa dibuat ulang dengan `python3 scripts/cuaca.py` menggunakan NumPy, SciPy dan FFmpeg.

### Suara dan suasana saat bermain

Buka **Menu → Pengaturan suara** atau tekan **V** untuk mengatur musik musim, suara alam, dan efek aktivitas secara terpisah. Pengaturan tersimpan pada peramban yang sama untuk semua slot kebun. Audio mulai setelah interaksi pertama dan berhenti sementara saat tab disembunyikan.

Setiap musim memiliki komposisi orisinal yang diputar berulang. Lagu berganti ketika masuk musim baru. Suara lingkungan mengikuti lokasi, cuaca dan jam. Musik merendah selama percakapan. Mode Santai tetap memiliki rekaman alam sendiri.

Jalankan `node scripts/cek-suara.cjs` untuk menguji Web Audio di Chromium. Untuk membuat [video empat musim](../pratinjau/Kenanga-Suara.mp4), jalankan `node scripts/rekam-suara.cjs` dengan Playwright dan FFmpeg. Skrip memakai slot sementara pada hari 1, 8, 17 dan 24 serta merender audio gim pada jam animasi yang sama dengan video.

Aset di `assets/suara/` sudah siap dipakai dalam build. Untuk membuat ulang dari sumber, jalankan `python3 scripts/musik-musim.py` dan `python3 scripts/suara-kebun.py` dengan NumPy, SciPy dan FFmpeg. Berkas `aksi.json` menyimpan posisi dan panjang setiap bunyi dalam sampel pada 24 kHz.

### Menebang pohon

Di lahan, pilih **Kapak** dan ketuk pohon. Di Hutan Kenanga, ketuk tanda kapak pada batang. Pohon buah yang ditanam sendiri perlu konfirmasi sebelum ditebang. Kayu lepas bisa diambil tanpa minigame.

Saat jarum melewati zona hijau, ketuk **Ayun!** atau gambar pohon. Di papan ketik, gunakan **Spasi**, **E** atau **Enter**. Zona berpindah setiap ayunan. Makin besar pohonnya, makin cepat jarum bergerak dan makin sempit zona hijau.

| Ukuran | Ayunan tepat | Kayu | Kayu jika semua ayunan sempurna |
| --- | --- | --- | --- |
| Kecil | 1 | 3 | 4 |
| Sedang | 2 | 5 | 6 |
| Besar | 4 | 9 | 10 |

Bidik bagian tengah zona tanpa meleset untuk bonus satu kayu. Kayu masuk ke tas setelah pohon mendarat. Lahan yang sudah bersih bisa dicangkul. Pohon hutan yang ditebang bisa dilalui dan muncul lagi setelah tidur.

Jika dua kali meleset atau melewatkan tiga lintasan jarum, pohon tetap berdiri dan bisa dicoba lagi. Satu percobaan yang selesai menghabiskan 1 tenaga dan 30 menit dalam gim. Tekan **Esc** atau tombol silang saat membidik untuk membatalkan tanpa biaya.

Uji aturan dengan `node --test tests/tebang.test.cjs`, lalu periksa kontrol dan simpanan dengan `node scripts/cek-tebang.cjs`. Jalankan `node scripts/rekam-tebang.cjs` untuk merekam tiga ukuran pohon di kebun dan hutan menggunakan profil sementara. Video tersimpan di `pratinjau/Kenanga-Menebang.mp4`.

### Memancing

Pilih alat **Pancing** dan ketuk kolam kebun untuk berlatih dengan nila. Di kawasan jelajah, ketuk riak air dan pilih ikan sesuai musim, jam dan cuaca. Contohnya, koi emas muncul pada pagi hari musim semi di kolam Hutan Kenanga.

Tunggu tanda seru, lalu ketuk layar atau tekan **Spasi**, **E** atau **Enter** saat jarum berada dalam zona hijau. Jarum memantul di ujung bilah. Setiap tarikan punya waktu 5 detik. Ikan umum perlu satu tarikan, sedang dua, dan langka tiga. Pada tarikan berikutnya zona berpindah dan jarum mulai dari sisi seberang. Jika semua tarikan mengenai bagian tengah yang lebih terang, hasilnya bertanda **Sempurna**.

Satu percobaan menghabiskan 1 tenaga dan 30 menit dalam gim, termasuk saat meleset atau waktu habis. Tekan **Esc** atau tombol silang untuk membatalkan sebelum hasil keluar tanpa biaya. Tarikan yang berhasil selalu memberi ikan. Batasnya satu ikan pancing dan satu hasil bubu per hari. Bubu tetap memakai peluang tangkapan tersendiri.

Jalankan `node --test tests/pancing.test.cjs` untuk memeriksa aturan dan `node scripts/cek-pancing.cjs` untuk menguji tombol, sentuhan serta simpanan di Chromium. Rekam cuplikan lengkap dengan bilah pancing memakai `node scripts/rekam-pancing.cjs`. Video tersimpan di `pratinjau/Kenanga-Memancing.mp4` secara bawaan.

### Menambang di Tambang Bara

Buat **Beliung** di bengkel, lalu ketuk batu di dalam tambang. Saat cincin emas menyusut ke zona hijau, ketuk batu atau tombol **Pukul!**. Di papan ketik, gunakan **Spasi**, **E** atau **Enter**. Bidik garis tengah untuk pukulan sempurna. Jika semua pukulan sempurna tanpa meleset, satu batu memberi dua mineral.

| Lantai | Pukulan tepat per batu | Batu langka atau istimewa dari 48 batu |
| --- | --- | --- |
| 1–5 | 1 | 0 |
| 6–12 | 2 | 4–16 |
| 13–19 | 3 | 18–30 |
| 20 | 4 | 32, termasuk 3 berlian |

Di setiap lantai berikutnya, cincin bergerak lebih cepat dan zona hijau menyempit. Nyalakan **Lilin tambang** untuk memperlebar zona sebesar 30% di lantai itu. Pecahkan dua batu di lantai terdalam yang sudah terbuka dalam satu hari untuk membuka tangga berikutnya. Setelah tidur, batu muncul kembali dan lantai yang sudah terbuka tetap bisa dikunjungi.

Dua pukulan meleset atau tiga putaran tanpa memukul mengakhiri percobaan. Batu yang belum pecah bisa dicoba lagi. Satu percobaan yang selesai memakai 1 tenaga dan 30 menit dalam gim, berapa pun jumlah pukulannya. Saat membidik, tekan **Esc** atau tombol silang untuk membatalkan tanpa biaya.

Jalankan `node --test tests/tambang.test.cjs` untuk memeriksa aturan dan `node scripts/cek-tambang.cjs` untuk menguji kontrol serta simpanan di Chromium. Jalankan `node scripts/rekam-tambang.cjs` untuk merekam lantai 1, 8 dan 20 dengan simpanan uji terpisah. Hasilnya tersimpan di `pratinjau/Kenanga-Menambang.mp4`.

Folder `dist` dibuat ulang setiap build. Simpan perubahan di berkas sumber.
Beranda langsung memuat gim. Halaman lama `mainkan.html`, `denah.html` dan
`samping.html` tetap tersedia. Folder `docs` dan `tests` tidak ikut disalin.

Gunakan alamat produksi yang sama saat melanjutkan permainan. Simpanan tersimpan
di peramban untuk masing-masing alamat situs. Localhost dan URL pratinjau memiliki
simpanan terpisah dari https://konterku.pages.dev/.

## Masuk ke adegan untuk pengujian di klasik.html

Di beranda, ketuk atau klik tulisan **Versi** di kanan bawah lima kali dalam empat detik. Pilih Alya atau Arga lalu pilih adegan. **Jelajah bebas** menerima lokasi, hari 1–360 dan jam 06:30–23:00. Hari menentukan kalender dan jadwal warga. Progres usaha dimulai dari awal, tanpa menyimulasikan hari sebelumnya.

Adegan khusus menyiapkan kondisi cerita sementara. Misalnya, **Janji kencan** menempatkan pemain di dekat pasangan yang dipilih. Sapa dia untuk memulai. **Nara cemburu soal bunga** langsung membuka percakapan di lapangan.

Penanda **Uji** muncul di dekat jam. Gunakan **Jeda → Pilih ulang adegan** untuk memulai sesi baru atau **Jeda → Kembali ke judul** untuk keluar. Dari konter, kembali ke gang dahulu. Mengganti adegan lewat Jeda, keluar atau memuat ulang halaman menghapus progres uji. Kedua slot permainan tetap terpisah.

Untuk memeriksa pemisahan slot secara otomatis, jalankan `node scripts/cek-uji-coba.cjs` saat hasil build tersedia di port 3000. Pemeriksaan opsional ini memakai Playwright dan Chromium dalam profil sementara. Variabel `CHROMIUM_PATH` dapat menunjuk ke Chromium lokal.

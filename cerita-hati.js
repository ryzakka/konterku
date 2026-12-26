// Two friendship chapters per resident. The second recalls the player's first choice.
export const chapters = [
  {
    title: "Ukiran di bangku tua",
    place: 0,
    intro:
      "Kakekmu mengajariku memahat di bangku ini. Lihat bekas pahat yang miring itu? Aku masih gugup waktu itu.",
    ask: "Aku mau menambahkan ukiran kecil di sampingnya. Kamu pilih yang mana?",
    choices: ["Ukir sehelai daun", "Ukir burung pipit"],
    echoes: [
      "Daun kecil itu sudah punya urat. Setiap selesai bekerja, kutambah satu garis.",
      "Kemarin seekor pipit hinggap di samping ukiran kita. Kukira ia sedang bercermin.",
    ],
    trust:
      "Dulu aku ingin menghapus bekas pahat pertamaku. Sekarang aku suka melihat seberapa jauh tanganku belajar.",
    gift: "Jagung manis! Nanti kubakar di bara belakang bengkel.",
    date: "Aku sudah mengukur bangku itu. Cukup untuk kita berdua, bahkan kalau kamu membawa termos besar.",
    home: "Aku membuat dua cangkir kayu dari sisa papan bangku itu. Coba pegang, pas di tanganmu?",
    vow: "Aku mau membangun rumah yang selalu membuatmu ingin pulang.",
  },
  {
    title: "Benih dari gerobak",
    place: 0,
    intro:
      "Ingat gerobak Kakek? Ada amplop benih terselip di bawah tempat kita dulu bersembunyi.",
    ask: "Tulisan di amplopnya sudah pudar. Di mana kita menaburnya?",
    choices: ["Di dekat sumur", "Di tepi pagar"],
    echoes: [
      "Benih di dekat sumur sudah mekar. Setiap kali menimba air, aku teringat kamu.",
      "Bunga di tepi pagar mengundang kupu-kupu sampai ke lapakku.",
    ],
    trust:
      "Aku pernah takut benih terakhir itu tak akan tumbuh. Senang sekali waktu melihat dua daun kecilnya bersamamu.",
    gift: "Tomat semerah ini! Aku mau menyisihkan bijinya untuk musim depan.",
    date: "Aku bawa dua biji bunga dalam saku. Satu untukmu, satu untukku.",
    home: "Dua daun kecil di ambang jendela itu tumbuh dari benih gerobak Kakek. Lihat, sudah ada kuncupnya.",
    vow: "Kalau nanti rambut kita memutih, ayo tetap menanam sesuatu setiap musim.",
  },
  {
    title: "Lonceng si kecil",
    place: 1,
    intro:
      "Anak sapi pertamaku takut bunyi loncengnya sendiri. Semalam aku menemaninya sampai tertidur.",
    ask: "Besok aku mau mencoba sesuatu yang lebih lembut. Ada ide?",
    choices: ["Senandungkan lagu", "Ikat pita di lonceng"],
    echoes: [
      "Sekarang ia berjalan mengikutiku tiap kali aku bersenandung. Untung dia tak peduli suaraku fals.",
      "Pita itu meredam bunyinya. Sekarang si kecil yang pertama berlari ke padang.",
    ],
    trust:
      "Kadang aku juga butuh ditemani sebentar, seperti dia. Terima kasih sudah mau mendengarkanku.",
    gift: "Telur segar! Aku tahu betul berapa banyak perhatian yang dibutuhkan seekor ayam.",
    date: "Kutitipkan kawanan pada Rafi. Kali ini kita bisa duduk sampai langit berganti warna.",
    home: "Ada anak sapi yang selalu menunggu kita di ujung pagar. Besok kita sapa bersama, yuk.",
    vow: "Sejak bertemu kamu, pagi paling sibuk pun terasa ringan.",
  },
  {
    title: "Jeda di luar klinik",
    place: 2,
    intro:
      "Aku menyimpan buku gambar di bawah meja periksa. Selama sebulan ini baru satu halaman yang terisi.",
    ask: "Malam ini aku punya waktu. Apa yang sebaiknya kugambar?",
    choices: ["Cahaya lampion", "Bayangan pepohonan"],
    echoes: [
      "Gambar lampion kita kutaruh di ruang tunggu. Anak-anak suka menghitung titik cahayanya.",
      "Di bawah bayangan pohon itu kugambar dua orang yang sedang mengobrol. Coba tebak siapa.",
    ],
    trust:
      "Aku selalu menyuruh orang lain beristirahat. Kamu yang pertama mengingatkanku untuk melakukannya juga.",
    gift: "Wortel renyah! Bekal jaga malamku jadi lengkap.",
    date: "Hari ini buku gambarku sengaja kutinggal. Aku ingin mengingat wajahmu tanpa melihat kertas.",
    home: "Buku gambarku hampir penuh. Masih ada satu halaman untuk melukis kita di rumah ini.",
    vow: "Di hari baik dan hari berat, mari saling menyediakan waktu.",
  },
  {
    title: "Bunyi yang hilang",
    place: 2,
    intro:
      "Dengar angin itu? Dulu ada lonceng kecil di depan tungku. Pengaitnya patah saat badai.",
    ask: "Masih ada dua potong logam di kotakku. Mana yang mau kita pakai?",
    choices: ["Tembaga kemerahan", "Perak berkilau"],
    echoes: [
      "Lonceng tembaga itu bernada rendah. Aku bisa membedakannya di tengah dentang palu.",
      "Perak pilihanmu berbunyi jernih. Kemarin Sari mengira ada tamu di depan kedainya.",
    ],
    trust:
      "Setiap mendengar lonceng itu, aku ingat kita pernah duduk diam berdua. Jarang ada yang betah dengan keheninganku.",
    gift: "Ikan nila! Akan kupanggang saat tungku mulai dingin.",
    date: "Aku mematikan tungku lebih awal. Seharian tadi aku menunggu waktu kita berdua.",
    home: "Dengar lonceng di pintu tadi? Dari suaranya saja, aku sudah tahu kalau kamu yang pulang.",
    vow: "Semoga lonceng di pintu kita selalu menyambut kepulanganmu.",
  },
  {
    title: "Resep di balik nota",
    place: 1,
    intro:
      "Kutemukan tulisan Ibu di balik nota kedai. Resep roti ini kehilangan satu baris terakhir.",
    ask: "Bagaimana kalau kita menulis akhir resepnya sendiri?",
    choices: ["Oleskan madu", "Taburkan kayu manis"],
    echoes: [
      "Madu di atas roti itu meleleh sampai ke jari. Semua pelanggan minta sepotong lagi.",
      "Harum kayu manis membuat orang berhenti di depan pintu. Rotinya habis sebelum siang.",
    ],
    trust:
      "Aku menulis nama kita di bawah resep Ibu. Rasanya seperti mengenalkanmu kepadanya.",
    gift: "Susu segar! Besok pagi rotiku pasti lebih lembut.",
    date: "Biasanya aku sibuk mengisi cangkir orang lain. Hari ini tehku masih hangat saat kuminum bersamamu.",
    home: "Bisa cicipi rotinya? Resep Ibu sekarang punya satu baris tambahan. Sajikan hangat untuk berdua.",
    vow: "Di meja makan kita nanti, selalu ada tempat untuk cerita harimu.",
  },
];

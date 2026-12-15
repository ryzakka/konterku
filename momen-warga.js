// Urutan dalam lembar potret mengikuti gambar asli. 0 di kiri, 1 di kanan.
// Sepasang teks dalam satu langkah mengikuti pilihan pemain di titik cabang.
const streetMoments = {
  bayu: {
    label: "Bayu, selang di depan kost itu bocor, ya?",
    askAt: 1,
    answers: ["Kerannya biar kututup!", "Arahkan ke pot bunga dulu!"],
    beats: [
      ["bayu1", 0, "Iya. Saya cuma mau nyiram satu pot sambil nunggu teman lari. Sambungannya malah copot."],
      ["bayu1", 1, "Waduh! Yang kesiram malah saya. Tolong sebentar, bisa?"],
      ["bayu2", 0, ["Sudah berhenti. Terima kasih. Kaus sama kemeja saya sampai bisa diperas begini.",
        "Potnya sudah penuh! Nah, kerannya sudah saya tutup. Untung jemuran sebelah selamat."]],
      ["bayu2", 1, "Biasanya orang panggil saya kalau ada yang bocor. Kali ini tolong rahasiakan siapa pelakunya, ya."],
    ],
    recall: ["Kerannya sudah saya cek dua kali. Tadi kamu sigap sekali menutupnya.",
      "Saya masih kepikiran pot yang kita siram. Untung ada lubang di bawahnya."],
  },
  rangga: {
    label: "Rangga, awas gelas di ujung meja!",
    askAt: 0,
    answers: ["Ini tisu. Kopinya panas, nggak?", "Wah, motif kaus baru dari kafe?"],
    beats: [
      ["rangga1", 0, "Aduh! Baru kulepas celemek sebentar… kopi satu gelas pindah semua ke kaus."],
      ["rangga1", 1, ["Makasih. Untung es kopi. Es batunya malah masuk saku.",
        "Edisi terbatas. Satu-satunya kaus yang aromanya bisa kamu pesan juga."]],
      ["rangga2", 0, "Eh, jangan injak yang itu. Masih ada es batu di dekat sepatumu."],
      ["rangga2", 1, ["Nodanya mirip pulau kecil, ya? Makasih sudah nanyain aku duluan. Gelasnya bisa menunggu.",
        "Kalau kucuci, motifnya hilang. Tapi namanya kusimpan buat menu baru. Kopi Ujung Meja."]],
    ],
    recall: ["Tisu yang waktu itu kamu kasih masih kusimpan satu di saku. Buat jaga-jaga.",
      "Kopi Ujung Meja… makin dipikir, makin cocok buat nama menu, ya?"],
  },
};

function streetMomentFor(id, visit) {
  const story = streetMoments[id];
  if (!story || !visit.moment || visit.social || visit.counterStop || loveRecord(id).issue) return {};
  if (id === "bayu" && (!canCourt(id) || romanceLevel(id) < 3)) return {};
  const record = giftProgress.residents[id];
  if (record.momentDay === gameClock.day) return { recall: story.recall[record.momentChoice] };
  return { moment: story };
}

function finishStreetMoment(id, choice, line) {
  const record = giftProgress.residents[id];
  record.momentDay = gameClock.day;
  record.momentChoice = choice;
  // Berbagi batas keakraban harian dengan obrolan biasa.
  const result = answerSmallTalk(id, line);
  if (!result.effect) saveShift();
  return result;
}

// Undangan malam terpisah dari jadwal jalan dan ingatan obrolan di luar.
const eveningStories = {
  bayu: {
    invitation: "Baru selesai lari. Boleh mampir ke kost? Saya bawa lagu yang dulu kita dengar di warung.",
    greeting: "Tadi saya hampir bilang mau cek lampu. Padahal saya cuma kangen. Masih mau dengar lagunya?",
    label: "Mau. Duduk dekat aku, ya.",
    askAt: 0,
    music: "assets/cerita/bayu/sebelah.mp3",
    answers: ["Boleh aku bersandar di bahumu?", "Ceritakan kenapa kamu suka lagu ini."],
    beats: [
      ["bayu3", 0, "Nah, ini lagunya. Ingat petikan gitar yang dulu kamu tirukan pakai sendok di warung?"],
      ["bayu3", 1, ["Sini. Eh, dingin juga anginnya. Sebentar, saya pakai kemeja dulu. Jangan jauh-jauh, ya.",
        "Waktu di warung, kamu ikut nyanyi pelan sekali. Sekarang kalau lagunya diputar, yang saya tunggu malah suaramu."]],
    ],
    // Jalur bersandar saja yang berlanjut. Pemain bisa memilih berhenti di tiap langkah.
    encore: [
      {
        art:"lagu", line:"Tadinya saya mau pasangin earphone ini. Tapi dari tadi mata saya malah ke bibirmu. Boleh saya cium kamu?",
        yes:"Boleh. Pelan-pelan, ya.", no:"Aku mau dipeluk saja.",
        reply:"Sini, bersandar lagi. Kalau saya ikut nyanyi, jangan ketawa, ya.",
      },
      {
        art:"kecup", line:"Tanganmu dingin… Sini. Kalau kamu usap pipi saya begitu, saya ingin lebih dekat lagi.",
        yes:"Cium aku lagi. Matikan lampunya, ya.", no:"Sampai di sini dulu, ya.",
        reply:"Iya. Sini, bahu saya masih kosong. Kita dengar lagunya sampai habis.",
      },
      {
        art:"tatap", lightsOff:true,
        line:"Tunggu… Rambut saya basah, jatuh terus ke mata. Padahal saya mau lihat senyummu.",
        yes:"Sini, biar aku usap rambutmu.", no:"Genggam tanganku saja.",
        outcome:4, alternate:"genggam", alternateOutcome:3,
      },
      {
        art:"usap", line:"Mm… Sebentar lagi, ya. Saya suka waktu jarimu menyusuri rambut saya begini.",
        next:"Genggam tangannya",
      },
      {
        art:"genggam", line:"Seharian pegang kabel sekecil apa pun, tangan saya tenang. Sekarang malah gemetar. Kerasa, ya?",
        next:"Bersandar lebih dekat",
      },
      {
        art:"temaram", line:"Lagunya sudah habis dari tadi. Yang kamu dengar itu… jantung saya. Masih berdebar begini gara-gara kamu.",
      },
    ],
    recall: ["Bahu saya masih kosong kalau nanti kamu ingin mendengarkan lagu lagi.",
      "Pagi ini lagunya diputar di warung. Saya ikut nyanyi bagianmu.",
      "Tadi di warung, sendok saya ikut mengetuk meja lagi. Begitu gitarnya masuk, saya ingat bisikanmu waktu lampunya padam.",
      "Pagi ini tangan saya sudah nggak gemetar. Tapi kalau kamu genggam lagi, saya nggak janji.",
      "Baru pakai helm, rambut saya sudah berantakan lagi. Jadi kangen tanganmu yang merapikannya semalam."],
  },
  yusuf: {
    invitation: "Boleh ke kost malam ini? Ada sesuatu yang dari tadi kusimpan di saku seragam.",
    greeting: "Aku sudah latihan ngomong sepanjang jalan. Sekarang malah lupa kalimat pertama. Boleh aku duduk di sini?",
    label: "Sini, aku mau dengar.",
    askAt: 1,
    encoreAt: 2,
    answers: ["Bacakan pelan-pelan, ya.", "Boleh kusimpan dan kubaca besok pagi?"],
    beats: [
      ["yusuf1", 0, "Aku tulis di belakang struk belanja. Jangan ketawa kalau ada harga sabun di baliknya."],
      ["yusuf1", 1, "Isinya daftar hal kecil yang bikin aku jatuh hati sama kamu. Mau tahu yang pertama?"],
      ["yusuf2", 0, "Boleh. Aku selipkan di dekat bantalmu. Rasanya besok aku yang bakal bangun duluan, nunggu balasanmu."],
      ["yusuf2", 1, "Satu bocoran saja. Yang terakhir kutulis tadi, waktu kamu bilang mau menemuiku."],
    ],
    encore: [
      {
        art:"seragam",
        line:"“Satu. Kamu selalu menunggu aku selesai bicara.” Yusuf melepas kemeja seragamnya. Pipinya memerah saat mata kalian bertemu. “Gerah, ya? Boleh aku lepas kaus dan duduk lebih dekat?”",
        yes:"Boleh. Sini, di sebelahku.", no:"Aku mau dengar sisa suratnya dulu.",
        reply:"“Kalau begitu, gantian. Aku baca satu baris, kamu bisikkan satu hal yang kamu suka dariku.” Sampai struknya habis, kalian masih bergantian berbisik.",
      },
      {
        art:"kaus",
        line:"Kaus putihnya tersangkut sebentar di dagu. Dari balik kain, matanya masih menatapmu. “Kamu masih dengar, kan?”",
        next:"“Dengar. Teruskan, Suf.”",
      },
      {
        art:"struk",
        line:"Kausnya jatuh di kaki kasur. Yusuf menaruh jam di samping struk. “Dua. Senyummu kalau aku mulai salah tingkah.” Ia melirikmu. “Biasanya kamu yang malu kalau kutatap lama-lama.”",
        next:"“Coba lihat siapa yang berkedip duluan.”",
      },
      {
        art:"dekat",
        line:"Yusuf mendekat sampai kamu bisa melihat titik kecil di bawah mata kirinya. Ia berkedip. “Aku kalah.” Pandangannya turun ke bibirmu. “Boleh aku cium kamu?”",
        yes:"Boleh. Aku juga mau.", no:"Genggam tanganku saja, ya.",
        alternate:"baca-bersama", alternateOutcome:2,
      },
      {
        art:"bayang", lightsOff:true,
        line:"Kamu menarik pelan tengkuknya. Ciuman pertama nyaris putus karena kalian tersenyum. Yang kedua lebih lama. Di dinding, dua bayangan merapat saat Yusuf membelai pipimu.",
        next:"Bisikkan namanya.",
      },
      {
        art:"dekat",
        line:"“Panggil aku begitu lagi.” Bibirnya menyentuh pelipismu. Ia berhenti, napasnya masih hangat di pipimu. “Aku ingin lebih dari ciuman malam ini. Kamu juga?”",
        yes:"Iya. Pelan-pelan, tetap pegang tanganku.", no:"Cukup sampai di sini. Temani aku, ya.",
        alternate:"baca-bersama", alternateOutcome:3,
      },
      {
        art:"bayang",
        line:"Kamu mengangguk dan membawanya rebah bersamamu. Di atas bantal, bayangan kalian menyatu. Tirai mengembang, menutup sisa cahaya dari gang. “Aku di sini,” bisiknya.",
        next:"Genggam tangannya lebih erat.",
      },
      {
        art:"genggam", lightsOff:true,
        line:"Jemari kalian bertaut di lipatan seprai. Yusuf membalas remasanmu dua kali. Beberapa saat kemudian, saat napas kalian mulai tenang, ia masih menggenggam tanganmu.",
        next:"Berbaring di sisinya.",
      },
      {
        art:"telentang",
        line:"Yusuf telentang, hanya mengenakan boxer biru tua. Sehelai rambut menempel di dahinya. “Tadi aku remas tanganmu dua kali. Kamu tahu artinya?”",
        yes:"“Aku sayang kamu.” Benar, kan?", no:"Tulis di belakang struk. Aku mau menyimpannya.",
        outcome:4, alternate:"catatan", alternateOutcome:5,
      },
      {
        art:"dekat",
        line:"“Benar.” Yusuf mengecup buku jarimu satu per satu. “Tapi aku mau bilang langsung juga.” Kali ini ia menatapmu tanpa berkedip. “Aku sayang kamu.”",
        end:true,
      },
      {
        id:"catatan", art:"struk",
        line:"Yusuf meraih bolpoin. Di bawah tanda hati, ia menulis, “Dua kali genggam artinya aku sayang kamu.” Kamu melipat struk itu, lalu menjawabnya dengan dua remasan kecil.",
        end:true,
      },
      {
        id:"baca-bersama", art:"genggam",
        line:"“Sini, tanganku buat kamu.” Yusuf menyelipkan jemarinya di antara jemarimu. Sesekali ia mengusap punggung tanganmu sambil membacakan sisa suratnya sampai habis.",
      },
    ],
    recall: ["Nomor dua di daftar itu caramu tersenyum waktu aku mulai salah tingkah.",
      "Sudah baca surat kecilku? Aku baru sadar ada satu hal lagi yang ingin kutambahkan.",
      "Tadi aku baca ulang daftarku. Sekarang ada nomor tiga. Caramu menggandeng tanganku sambil menyimak sampai habis.",
      "Aku kalah adu tatap lagi pagi ini. Baru lihat fotomu sudah ingat senyummu di sela ciuman kita.",
      "Kalau kamu mampir ke swalayan, ulurkan tanganmu sebentar, ya. Aku mau bilang aku sayang kamu tanpa kedengaran satu toko.",
      "Struknya simpan di tempat teduh, ya. Tintanya cepat pudar. Kalau hilang, sini, aku tulis lagi sambil menggenggam tanganmu."],
  },
  gilang: {
    invitation: "Hari ini aku sudah ketemu banyak orang. Sekarang aku cuma pengin ketemu kamu. Boleh mampir ke kost?",
    greeting: "Di lapangan aku bisa ngomong di depan semua orang. Giliran berdua begini malah deg-degan. Mau temani aku sebentar?",
    label: "Iya. Malam ini kita santai saja.",
    askAt: 2,
    answers: ["Sini, peluk aku sebentar.", "Pegang tanganku saja, ya."],
    fadeAt: 6,
    beats: [
      ["gilang1-mulainakalmelepas", 0, "Kemejaku basah kena gerimis. Boleh kutaruh di sandaran kursi?"],
      ["gilang1-mulainakalmelepas", 1, "Tahu nggak, biasanya aku sengaja lewat depan konter sehabis latihan. Padahal jalan pulangku lebih dekat lewat pos."],
      ["gilang2", 0, "Aku selalu berharap kamu masih di sana. Sekarang aku di sini… boleh lebih dekat?"],
      ["gilang2", 1, ["Sini… Dengar nggak? Waktu peluit pertandingan bunyi pun jantungku nggak pernah sekencang ini.",
        "Boleh. Aku senang kamu bilang apa yang bikin kamu nyaman."]],
      ["gilang3", 0, "Eh, ada yang jatuh di bawah meja. Ini foto bangku di taman itu, kan? Kamu masih simpan?"],
      ["gilang3", 1, ["Ingat aku bolak-balik nyetel kamera? Aku sengaja lama. Setiap aku duduk lagi, kamu geser sedikit lebih dekat.",
        "Di bangku ini kelingking kita sempat bersentuhan. Sepanjang jalan pulang aku nyesel nggak sekalian menggenggam tanganmu."]],
      ["gilang1-selesailegamemakai", 1, ["Kemejaku sudah kering. Kupakai lagi, ya. Angin dari jendelamu mulai dingin.",
        "Kemejaku sudah kering. Kok bisa, ya, tahu-tahu sudah waktunya pulang?"]],
      ["gilang1-selesailegamemakai", 0, ["Geser sedikit, dong. Aku mau duduk di sebelahmu. Iya, di tepi kasur itu. Kali ini giliranku yang mendekat.",
        "Makasih sudah genggam tanganku. Besok jalan berdua ke taman lagi, yuk."]],
    ],
    encore: [
      {
        art:"tepi-kasur",
        line:"Kasur melesak di sebelahmu. Lutut Gilang menyentuh lututmu. “Kalau kamu terus lihat aku begitu, ketahuan deh aku merah sampai telinga. Boleh kuredupkan lampunya?”",
        yes:"Redupkan. Duduk lebih dekat, ya.", no:"Biarkan menyala. Peluk aku sebentar lagi.",
        alternate:"pelukan", alternateOutcome:0,
      },
      {
        art:"redup", lightsOff:true,
        line:"Lampu meredup. Gilang membuka telapak tangannya di atas selimut. Kamu menyambutnya. Ibu jarinya mengusap pelan sela jemarimu. “Ada yang nggak jadi kubilang di bangku itu.”",
        next:"Bisikkan padaku, Lang.",
      },
      {
        art:"bisik",
        line:"Ujung rambutnya menggelitik pipimu. “Waktu kamu suruh aku senyum, yang kupikirkan malah bibirmu.” Napasnya hangat di telingamu. “Sekarang juga. Aku boleh cium kamu?”",
        yes:"Boleh. Pelan-pelan, ya.", no:"Aku mau bersandar saja.",
        alternate:"pelukan", alternateOutcome:3,
      },
      {
        art:"kecupan",
        line:"Bibirnya menyentuh bibirmu, ringan sekali. Kamu merasakan senyumnya sebelum sempat membuka mata. Saat ia mundur sedikit, ujung hidung kalian masih bersentuhan.",
        next:"Kok senyum, Lang?",
      },
      {
        art:"bisik",
        line:"“Tadinya kupikir satu kecupan cukup.” Suaranya sedikit serak. “Terus kamu balas cium aku begitu…” Ia melirik bantal di belakangmu. “Boleh aku rebahan di sampingmu?”",
        yes:"Sini. Kita berbagi bantal.", no:"Di sini saja. Peluk aku.",
        alternate:"pelukan", alternateOutcome:2,
      },
      {
        art:"bantal",
        line:"Kalian berbaring berhadapan. Kamu menyibakkan rambut yang jatuh di matanya. Gilang memiringkan kepala mengikuti belaianmu. “Kalau aku pejamkan mata, kamu tahu aku lagi nunggu apa?”",
        yes:"Tahu. Sekarang giliranku menciummu.", no:"Aku mau mengusap rambutmu saja.",
        outcome:5, alternateOutcome:4,
        reply:"“Kalau begitu, sebentar lagi, ya.” Matanya terpejam. Setiap kali jemarimu berhenti, ia menyundul pelan telapak tanganmu, sampai kalian berdua tertawa di bantal yang sama.",
      },
      {
        art:"kecupan",
        line:"Kamu mendekat. Kali ini ciuman kalian lebih lama. Jemarinya merapat di pinggangmu, lalu mengendur saat kalian berhenti untuk menarik napas. “Tunggu… aku lupa tadi mau bilang apa.”",
        next:"Usap pipinya. “Lang…”",
      },
      {
        art:"bantal",
        line:"Ada bekas lipatan bantal di pipinya. Gilang mencium ujung jarimu yang menelusuri garis itu. “Besok kalau aku mampir ke konter, jangan panggil aku begitu di depan anak-anak latihan.”",
        next:"“Begitu gimana, Lang?”",
      },
      {
        art:"bisik", end:true,
        line:"“Nah, itu.” Saat kalian bangun, ia mendekat untuk berbisik di telingamu. “Kalau kamu panggil aku sepelan itu, aku pasti pengin balik ke bantal tadi.”",
      },
      {
        art:"pelukan",
        line:"Gilang merangkulmu. Di balik kemejanya, detak yang tadi berkejaran pelan-pelan melambat. “Biasanya aku yang hitung putaran. Sekarang kamu yang hitung detak jantungku, ya?”",
      },
    ],
    recall: ["Tadi aku lewat pos. Rasanya pengin putar balik ke konter buat menagih pelukan.",
      "Aku lewat taman tadi. Bangku tempat kita foto masih kosong. Jadi ingat tanganmu di tanganku.",
      "Tadi benar-benar lewat depan konter. Mau menyapa, tapi ingat kecupan semalam dan malah senyum sendiri. Foto bangkunya masih kamu simpan, kan?",
      "Bahu kiriku tadi kena gerimis. Baru sadar, semalam kamu bersandar di sisi itu. Hari ini aku bawa payung buat berdua.",
      "Baru bangun sudah nyari tanganmu di rambutku. Gawat. Sekarang aku harus ke kostmu tiap kali susah tidur?",
      "Tadi seisi lapangan teriak “Lang!” dan aku biasa saja. Coba kirim pesan suara. Aku mau dengar kamu memanggilku seperti di bantal semalam."],
  },
  bima: {
    portrait:62,
    invitation:"Baru selesai latihan. Pegangan raket birumu sudah kuganti. Boleh kuantar ke kost? Aku juga kangen pemiliknya.",
    greeting:"Raketnya kutaruh di dekat jendela, ya. Kausku basah banget. Boleh kulepas sebentar? Aku bawa ganti di tas.",
    label:"Boleh. Sini, aku ambilkan handuk.",
    encore:[
      {
        art:"jersey",
        line:"Bima menarik kausnya melewati kepala. Rambutnya mencuat ke segala arah. “Kamu tadi bilang mau ambil handuk, kan? Dari tadi kok berdiri di situ?”",
        next:"“Aku lagi menghitung.”",
      },
      {
        art:"delapan",
        line:"“Oh, ya? Sampai berapa?” Bima sengaja meregangkan kedua bahunya. Di bawah cahaya lampu, empat pasang otot perutnya menegang. Matanya mengikuti arah pandanganmu.",
        yes:"“Delapan. Sini, biar kulap.”", no:"“Rahasia.” Berikan handuknya.",
        reply:"Bima menutupi wajah dengan handuk, tapi tawanya terdengar jelas. “Besok aku mampir lagi. Penasaran sama hasil hitunganmu.”",
      },
      {
        art:"handuk",
        line:"Ia duduk di tepi kasur dan menunduk agar kamu bisa mengeringkan pelipisnya. Saat handuk menyapu lehernya, ia memejamkan mata. “Tadi aku sok tenang, ya? Coba rasakan sendiri.”",
        yes:"Tempelkan telapak tangan ke dadanya.", no:"“Aku percaya. Duduk sini saja, ya.”",
        alternateOutcome:1,
        reply:"Bima memberi ruang di sampingnya. Kalian duduk bahu-membahu sambil merapikan rambutnya yang tetap mencuat seberapa sering pun kamu menyisirnya dengan jari.",
      },
      {
        art:"debar",
        line:"Kulitnya hangat. Di bawah telapak tanganmu, jantungnya berdegup begitu cepat sampai kamu kehilangan hitungan. Bima mendekat. “Kalau aku cium kamu sekarang, bisa mulai dari satu lagi?”",
        yes:"“Satu…” Dekatkan bibirmu.", no:"“Peluk aku saja, Bim.”",
        alternate:"rangkulan", alternateOutcome:2,
      },
      {
        art:"cium",
        line:"Bima menangkup pipimu. Kecupan pertama singkat. Saat kamu membalasnya, lengannya melingkari pinggangmu. Ia baru menjauh sedikit ketika kamu berbisik, “Dua.”",
        next:"“Kamu masih mau aku hitung?”",
      },
      {
        art:"rebah", lightsOff:true,
        line:"Lampu meredup. Bima merebahkan diri, satu lengan di balik kepala. Ia mengulurkan tangan. “Jujur? Aku berharap kamu lupa hitungannya. Sini, mau rebahan sama aku?”",
        yes:"Sambut tangannya dan rebah di sisinya.", no:"“Aku mau duduk di sini dulu.”",
        alternateOutcome:3,
        reply:"Ia bergeser supaya kamu leluasa duduk. Ujung kelingkingnya mengait kelingkingmu. “Dua dulu, ya. Yang ketiga kusimpan buat besok.”",
      },
      {
        art:"debar",
        line:"Kepalamu bersandar di bahunya. Ujung jarimu mengikuti lekuk otot perutnya. Bima menahan napas, lalu tertawa pelan. “Kalau kamu menggoda aku begini, aku susah diam.”",
        yes:"“Kalau begitu, cium aku lagi.”", no:"“Mendekat sini. Peluk aku.”",
        outcome:5, alternate:"rangkulan", alternateOutcome:4,
      },
      {
        art:"cium",
        line:"Bima memiringkan tubuh ke arahmu. Bibirnya menyentuh sudut bibirmu, lalu kembali lebih lama. Ketika ia mengusap tengkukmu, satu-satunya kata yang terucap di sela ciuman itu cuma namanya.",
        next:"Bisikkan, “Aku lupa hitungannya.”",
      },
      {
        art:"rangkulan",
        line:"Bima merapatkan pelukannya. Pipimu menempel di dadanya yang hangat. Di luar, bunyi motor terakhir menjauh dari gang. “Tahu nggak, dari tadi aku mau minta satu hal lagi…”",
        next:"“Apa, Bim?”",
      },
      {
        art:"rebah",
        line:"“Besok kalau aku datang tanpa bawa raket, bukain pintu juga, ya?” Bima tersenyum malu. “Pegangan biru itu sudah kuganti minggu lalu. Tadi aku cuma cari alasan buat ketemu kamu.”",
      },
    ],
    recall:[
      "Aku sudah menebak tiga kali. Jangan-jangan kamu menghitung berapa detik aku bisa tahan malu?",
      "Rambutku masih mencuat di tempat yang kamu rapikan semalam. Tadi sengaja kubiarkan.",
      "Kamu sempat hitung detak jantungku waktu kupeluk? Aku sendiri cuma bisa dengar kamu menghela napas di dadaku.",
      "Pagi. Aku ingat janjiku. Kecupan ketiga masih kusimpan buat kamu.",
      "Tadi pas peregangan aku geli sendiri. Masih ingat jarimu di perutku sebelum kita berpelukan.",
      "Semalam kita berhenti di angka berapa? Aku ingat sekali caramu memanggil namaku. Sisanya kita hitung ulang, yuk.",
    ],
  },
  "mas-fikri": {
    invitation:"Baru beres lembur. Masih belepotan cat, tapi saya kangen. Boleh saya jemput di kost? Kita jalan sebentar.",
    greeting:"Saya taruh helm di tikungan dekat proyek. Temani saya ambil, ya? Ada yang mau saya tanyakan sejak kamu lewat tadi siang.",
    label:"Ayo, Mas. Lewat gang belakang, ya.",
    encore:[
      {
        art:"sudut",
        line:"Di pojok gang, Fikri bersandar di tembok dan melepas sarung tangan. “Tadi kamu lewat tiga kali. Suka warna catnya, ya?”",
        next:"“Aku suka yang ngecat.”",
      },
      {
        art:"sudut",
        line:"Ia nyengir sambil menanggalkan sarung tangan satunya. “Dari jauh berani sekali. Coba bilang lagi dari sini.”",
        yes:"Tarik kausnya. “Aku suka Mas.”", no:"“Nanti dulu. Jalan saja, yuk.”",
        alternate:"pulang", alternateOutcome:0,
      },
      {
        art:"kerah",
        line:"Handuknya jatuh di atas helm. Kaus singlet bernoda semen mengerut dalam genggamanmu. “Waduh. Saya kira cuma mau bisik-bisik.”",
        yes:"“Sekarang giliran Mas. Berani?”", no:"“Iya, sini. Dekatkan telinga Mas.”",
        alternateOutcome:1,
        reply:"Kamu membisikkan tiga kata tadi tepat di telinganya. Ujung telinga itu merah sampai kalian tiba di depan kost.",
      },
      {
        art:"tembok",
        line:"Kamu bersandar di dinding. Tapak tangannya mendarat di samping kepalamu. “Saya mau cium kamu.” Tatapannya turun ke bibirmu. “Boleh?”",
        yes:"“Boleh. Jangan tanggung-tanggung, Mas.”", no:"“Peluk saja dulu, ya.”",
        alternateOutcome:2,
        reply:"“Sini.” Ia membuka kedua lengan. Kamu menyusup ke pelukannya dan mendengar jantungnya berdebum di balik kaus tipis itu.",
      },
      {
        art:"bara",
        line:"Ia merengkuh pinggangmu dan menarikmu rapat ke dadanya. Bibirnya menyambar bibirmu. Jemarinya menyusup ke rambutmu saat kamu membalas sama sengitnya.",
        next:"Tarik napas di sela ciuman.",
      },
      {
        art:"pijar", lightsOff:true,
        line:"Bohlam di atas kalian meredup. Sorot motor menyapu tembok. Dua bayangan nyaris menyatu. Fikri berbisik di telingamu, “Masih berani?”",
        yes:"“Sini. Sekarang Mas yang bersandar.”", no:"“Antar aku pulang, Mas.”",
        alternate:"pulang", alternateOutcome:3,
      },
      {
        art:"kerah",
        line:"Kamu menariknya berputar sampai punggungnya menyentuh bata. Gespernya berdenting. Baru kali ini kamu melihat Fikri kehabisan kata.",
        next:"“Kok diam? Tadi galak sekali.”",
      },
      {
        art:"tembok",
        line:"Ia mencondongkan badan, ujung hidungnya menggesek hidungmu. “Saya lagi menunggu.” Senyumnya miring. “Katanya giliran kamu?”",
        yes:"Tarik tengkuknya dan cium dia.", no:"Kecup pipinya, lalu ajak pulang.",
        outcome:5, alternate:"pulang", alternateOutcome:4,
      },
      {
        art:"bara",
        line:"Kali ini kamu yang menciumnya lebih dulu. Ia membalas sampai jarimu terlepas dari kausnya. Saat kalian akhirnya menjauh, napasnya masih memburu.",
        next:"“Jadi, besok aku boleh lewat lagi?”",
      },
      {
        art:"pijar",
        line:"“Besok saya kerja di dalam.” Ia mendekat ke telingamu. “Tapi kalau kamu panggil sekali saja, saya keluar.”",
        next:"“Mas…”",
      },
      {
        art:"pulang", id:"panggil", end:true,
        line:"Baru dua langkah, Fikri sudah menoleh. “Saya bilang besok.” Ia tertawa, tapi ibu jarinya mengusap punggung tanganmu. “Aduh, kalau kamu manggilnya begitu, kapan kita sampai kost?”",
      },
      {
        art:"pulang",
        line:"Fikri mengaitkan helm di pinggang dan mengulurkan tangan. “Kita lewat jalan yang agak jauh, ya?” Ia melirikmu sambil tertawa. “Biar saya bisa pegang tanganmu lebih lama.”",
      },
    ],
    recall:[
      "Pagi. Tadi saya sengaja jalan lewat gang belakang lagi. Lebih enak kalau ada kamu di sebelah saya.",
      "Tadi mandor tanya kenapa saya senyum sendiri. Masa saya ceritakan apa yang kamu bisikkan di telinga saya?",
      "Di bahu bajumu ada bekas cat, ya? Bawa ke sini. Saya tahu cara membersihkannya. Sekalian saya minta peluk lagi.",
      "Tadi saya ganti bohlam di tikungan. Pas menyala, saya ingat ciuman kita. Hampir saja saya redupkan lagi.",
      "Kamu sengaja mengecup pipi saya persis di pinggir plester, ya? Tadi pas mau ganti, saya jadi senyum sendiri.",
      "Kerah kaus saya melar sebelah. Kalau nanti lewat, panggil saya, ya. Mau saya tunjukkan ulah siapa.",
    ],
  },
};

const eveningStart = 19 * 60 + 30;

function eveningInvitation(id) {
  const { partner, date, visit } = giftProgress.social;
  if (!eveningStories[id] || partner !== id || !canCourt(id) || romanceLevel(id) !== 5) return null;
  if (gameClock.minutes < eveningStart || gameClock.minutes >= latestHour ||
      date?.day === gameClock.day || visit?.day === gameClock.day ||
      loveRecord(id).evening?.day === gameClock.day) return null;
  return eveningStories[id];
}

function eveningMemory(id) {
  const last = loveRecord(id).evening;
  if (!last || !eveningStories[id] || giftProgress.social.partner !== id || !canCourt(id)) return "";
  if (last.choice === null) return last.day === gameClock.day ? "Oke, istirahat dulu, ya. Kita cari waktu lain." : "";
  if (last.day === gameClock.day) return "Sudah sampai rumah. Makasih untuk waktu kita malam ini.";
  if (last.day === gameClock.day - 1) return eveningStories[id].recall[last.choice];
  return "";
}

function recordEvening(id, choice) {
  if (!eveningInvitation(id)) return;
  const p = loveRecord(id);
  giftProgress.social.guest = null;
  p.evening = { day: gameClock.day, choice };
  if (choice !== null) p.contact = gameClock.day;
  saveShift();
}

// Everything the game says: crimes, Mak's lines, hit reactions and punishments. Edit freely.

export const CRIMES = [
  { c: 'Pecahkan pasu bunga kesayangan Mak', l: 'Siapa pecahkan pasu Mak?!' },
  { c: 'Habiskan kuih raya dalam tin biskut', l: 'Mana pergi kuih raya dalam tin tu?!' },
  { c: 'Balik rumah lepas Maghrib', l: 'Dah Maghrib baru nampak muka?!' },
  { c: 'Main hujan pakai baju sekolah', l: 'Baju sekolah tu Mak baru gosok!' },
  { c: 'Guna duit tabung beli top-up game', l: 'Duit tabung mana pergi?!' },
  { c: 'Ponteng kelas mengaji', l: 'Ustazah call Mak tadi tau!' },
  { c: 'Conteng dinding ruang tamu', l: 'Siapa lukis atas dinding ni?!' },
  { c: 'Bagi kucing makan ikan goreng Ayah', l: 'Ikan goreng Ayah mana?!' },
  { c: 'Tukar password WiFi rumah', l: 'Kenapa WiFi tak boleh connect?!' },
  { c: 'Pakai tudung Mak jadi jubah superhero', l: 'Tudung Mak tu baru beli!' },
  { c: 'Cakap "kejap" lima kali', l: 'KEJAP KAU DAH SEJAM!' },
];
export const MAK_LINES = [
  'BALIK SEKARANG!',
  'Mak kira sampai tiga! SATU!',
  'Kau ingat Mak tak nampak?!',
  'Tunggu Ayah kau balik!',
  'Jangan lari! Mak tak marah... SANGAT!',
  'Selipar Mak ni ada GPS tau!',
  'Kawan kau semua dah balik!',
  'Esok tak payah minta duit belanja!',
  'Jiran semua tengok ni!',
  'Mak dah lari tiga taman ni!',
  'Mak tak kira, malam ni tak ada WiFi!',
  'Siapa ajar kau lari macam ni?!',
];
export const MAK_TIRED_LINES = ['Mak penat dah ni...', 'Tunggu... Mak minum air kejap...', 'Kaki Mak dah kebas!'];
export const MAK_THROW = ['Ambik ni!', 'SELIPAR TERBANG!', 'Rasakan!', 'Jurus selipar maut!', 'Tak kena takpe, Mak ada dua!'];
export const MAK_HIT = ['HA! Kena pun!', 'Nak lari mana?!', 'Padan muka!', 'Dekat dah ni!'];
export const HIT_LINES = {
  rider: ['Order sampai!', 'Eh, abang!'],
  burger: ['Burger special!', 'Sos lebih!'],
  basikal: ['Tumpang lalu!', 'Kring kring!'],
  myvi: ['King jalan raya!', 'Bagi signal dulu!'],
  mercun: ['POM!', 'Terkejut aku!'],
  durian: ['Aduh, duri!', 'Musang King!'],
  ayam: ['KOK! KOK!', 'Ayam jiran!'],
  pasu: ['Pasu lagi?!', 'Alamak, pasu!'],
  kucing: ['MEOWW!', 'Sorry Comel!'],
  tong: ['Busuk!!', 'Aduh, tong sampah!'],
  longkang: ['PLUP!', 'Kasut basah!'],
  jemuran: ['Kain Mak!', 'Tersangkut!'],
  selipar: ['PAP!', 'ADUH!'],
};
export const PUNISH = [
  [80, 'Tak sempat keluar pagar pun. Kena cubit kat lengan. 🤏'],
  [250, 'Kena tarik telinga sampai rumah. Satu taman tengok. 👂'],
  [500, 'Kena basuh pinggan seminggu. Periuk nasi sekali. 🍽️'],
  [900, 'Kena sapu sampah satu kampung. Ketua kampung tepuk tangan. 🧹'],
  [1500, 'Mak tak larat marah. Kau kena urut kaki Mak sampai Isyak. 🦶'],
  [Infinity, 'Mak dah maafkan kau... tapi WiFi kena potong sebulan. 📵'],
];

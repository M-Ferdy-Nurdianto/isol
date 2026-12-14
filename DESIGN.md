# Kohi Sekai: Design Direction v2

Menggantikan v1 (coffee zine). Berlaku untuk semua halaman publik dan user. Untuk Light Mode, dokumen ini menang atas `docs/COLOR-PALETTE.md` dan `docs/UI-GUIDELINES.md` (sesuaikan keduanya). Admin di luar cakupan.

## 1. Siapa Kohi Sekai
- Idol group asal Yogyakarta, berdiri 19 Juni 2019, manajemen Bedaunik. "Kohi Sekai" = dunia kopi.
- Dea (Kohi Latte, leader), Faatin (Kohi Macchiato), Vinci (Kohi Affogato).
- Fans: **Barista**.
- Motto: "Seperti kopi, kami hadir untuk beri tambahan energi."
- Musik J-pop ceria. Contoh rilisan: Ingin Kamu, Close Friend, Ternyata Kamu, Sunny Day! (2026).

## 2. Konsep: "Tambahan Energi"
Ini website **idol**, bukan website kedai kopi. Panggung, wajah, dan lagu jadi pusat. Kopi hadir lewat warna, nama rasa, dan satu efek cairan.

Rasa yang dikejar: cerah, hidup, bersih, percaya diri. Simple tapi megah.

## 3. Dilarang
- Ilustrasi biji kopi, cincin cangkir, uap, pembatas gelombang, stempel roastery, tekstur kraft.
- Template zine/majalah, bento, card bertumpuk di setiap section, label kecil di atas tiap judul.
- Meniru layout muses.id, noize.web.id, kiminosei.com.
- Data karangan. Semua rilisan, jadwal, dan angka dari CMS.

## 4. Tetap
- Navbar pill: struktur, posisi, gaya.
- Dark Mode: nilai token di `.dark, [data-theme='dark']` tidak diubah.
- API, data, auth, alur order.

## 5. Warna (Light)
| Token | Hex | Pakai |
|---|---|---|
| Susu | `#FFFBF7` | Background utama |
| Espresso | `#231310` | Teks, section jadwal, footer |
| Karamel | `#C85A17` | Aksi utama |
| Latte | `#F3DFC6` | Dea |
| Macchiato | `#E8892F` | Faatin |
| Affogato | `#8E4B9E` | Vinci |
| Pink panggung | `#F0447D` | Highlight live |
| Biru panggung | `#43B8F0` | Highlight sekunder |

Warna member dan panggung adalah usulan desain, bukan warna resmi. Konfirmasi ke manajemen. Satu layar hanya memakai satu warna member sebagai warna dominan.

## 6. Tipografi
- Display: **M PLUS Rounded 1c** 800/900 (bulat, mendukung huruf Jepang).
- Body: **Plus Jakarta Sans**.
- Hero `clamp(3.5rem, 13vw, 12rem)`, judul `clamp(2.25rem, 5vw, 4.5rem)`, body min 16px.

## 7. Bentuk
Ikuti navbar: tombol pill, card radius 28px, input 16px. Foto lebih sering full-bleed daripada dimasukkan card. Whitespace lega.

## 8. Susunan Home
Acuan urutan menu situs idol Jepang (mis. FRUITS ZIPPER: Information, Schedule, Profile, Video, Discography, Goods, Contact). Hanya strukturnya, bukan tampilannya.

1. **Hero panggung**: foto grup satu layar penuh, "KOHI SEKAI" raksasa, motto, satu tombol, chip live terdekat.
2. **Jadwal**: live terdekat besar (section espresso), sisanya daftar ringkas.
3. **Tiga Rasa**: sticky satu layar per member. Foto besar, nama, rasa, tombol profil dan cheki. Warna latar berganti sesuai member.
4. **Musik**: single terbaru + MV, lalu deretan cover yang bisa digeser.
5. **News**: 3 item, daftar bersih dengan foto.
6. **Cheki & Merch**: foto produk besar, harga jelas.
7. **Untuk Barista**: ajakan gabung + Top Cheki.
8. **Kanal resmi, kontak, footer**.

FAQ pindah ke About.

## 9. Halaman Lain
- **About**: cerita sejak 2019, timeline rilisan, FAQ.
- **Profil member**: hero full warna member, biodata, galeri, cheki.
- **Music**: cover besar, daftar lagu, link streaming.
- **Shop**: filter per member, grid produk, cart drawer.
- **Profil user**: kartu member "Barista" berisi badge dan riwayat.
- **Login, checkout**: tenang, tanpa efek berat. Checkout mobile wizard 3 langkah, tanpa bottom nav, satu sticky bar.

## 10. Motion
- `lenis`: `<ReactLenis root options={{ autoRaf: false }}>`, digerakkan frame loop `motion`, import `lenis/dist/lenis.css`.
- `motion/react`: intro hero (huruf naik berurutan), parallax foto, pergantian member, geser cover, transisi halaman, feedback add to cart.
- `data-lenis-prevent` pada modal, drawer, dan list scroll.
- Tidak semua elemen fade-up.

## 11. Three.js (satu efek saja)
- `three` + `@react-three/fiber`.
- Transisi foto di Tiga Rasa: distorsi cairan seperti susu dituang ke kopi, dikendalikan scroll.
- Tidak ada objek 3D cangkir atau biji kopi.
- Lazy load, DPR maks 1.5, berhenti saat di luar layar.
- Fallback crossfade biasa jika WebGL gagal, perangkat lemah, atau reduced motion.

## 12. Background
Susu polos dengan grain halus. Gerak hanya di hero dan Tiga Rasa: gradasi cairan lembut yang bergerak pelan. Tidak ada ornamen melayang.

## 13. Responsive
Mobile didesain sendiri, bukan desktop yang dikecilkan. Tiga Rasa jadi swipe. Uji 360, 390, 768, 1280, 1440px. Tanpa scroll horizontal.

## 14. Copy
Bahasa Indonesia santai, tanpa em dash, tanpa kata marketing AI.

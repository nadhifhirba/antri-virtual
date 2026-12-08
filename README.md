# Antri Virtual

Papan antrean untuk loket layanan publik, dibaca seperti jam stasiun: satu dial besar di setiap
halaman menunjukkan sisa menit menuju giliran, jarum hitam menunjuk sisa tunggu, jarum oranye
berjalan tiap detik. Pengunjung mengambil nomor dari ponsel, petugas memanggil dari halaman loket.

![Papan antrean dengan jam antrean](public/readme/hero.png)

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # produksi
npm start
```

## Halaman

- `/` papan semua loket aktif dengan jam antrean terdekat, nomor yang dipanggil, dan sisa antrean.
- `/create` menambah loket baru.
- `/queue/[id]` pengunjung mengambil nomor; nomor disimpan di `localStorage` per loket.
- `/manage/[id]` petugas memanggil, melewati, atau mereset antrean, dan bisa membuka tampilan
  pengunjung untuk loket yang sama.

## Identitas

- Kertas `#f5f4f0`, tinta `#1b1916`, satu aksen amber `#d97706`. Amber hanya dipakai sebagai isi
  (tombol, jarum detik, penanda), tidak pernah sebagai teks di atas kertas karena kontrasnya 2,9:1.
- Judul: Barlow Condensed. Teks dan angka: JetBrains Mono dengan angka tabular agar kolom nomor
  rata.
- Jam membaca satu putaran 60 menit. Jarum menunjuk `sisa nomor × menit per orang`, jadi tunggu 98
  menit berarti jarum di menit 38.
- Tanpa gradien, kaca, atau kartu bersudut bulat; pemisahnya garis tipis dan bidang kertas.

## Status

Prototipe portofolio. Data antrean hidup di memori peramban (Zustand + `localStorage`), tanpa
backend, tanpa autentikasi, dan tanpa sinkronisasi antar perangkat; memuat ulang halaman
mengembalikan daftar loket ke data awal. Nomor yang sudah diambil tetap tersimpan per peramban.

Aksesibilitas: satu `h1` per halaman, landmark `main`/`nav`, tautan lompat ke konten, label pada
setiap kolom formulir, `aria-live` untuk status nomor, dial punya label teks, seluruh kontrol punya
gaya `:focus-visible`, dan animasi dimatikan saat `prefers-reduced-motion` aktif.

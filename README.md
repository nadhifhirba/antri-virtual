# ANTRI

Papan antrean digital untuk loket layanan publik: bank, klinik, samsat, kantor kelurahan.
Petugas memanggil nomor dari tampilan admin, pengunjung mengambil nomor dari ponsel dan melihat
posisi serta perkiraan tunggu.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # produksi
npm start
```

## Isi

- `/` papan semua loket aktif, dengan nomor yang sedang dipanggil dan sisa antrean.
- `/create` menambah loket baru.
- `/queue/[id]` pengunjung mengambil nomor; nomor disimpan di `localStorage`.
- `/manage/[id]` petugas memanggil, melewati, atau mereset antrean.

## Status

Prototipe portofolio. Data antrean hidup di memori peramban (Zustand + `localStorage`), tanpa backend,
tanpa autentikasi, dan tanpa sinkronisasi antar perangkat; memuat ulang halaman mengembalikan data awal.
Nomor yang sudah diambil tetap tersimpan per peramban.

Aksesibilitas: satu `h1`, landmark `main`/`nav`, tautan lompat ke konten, gaya `:focus-visible` di semua
kontrol, dan animasi dimatikan saat `prefers-reduced-motion` aktif.

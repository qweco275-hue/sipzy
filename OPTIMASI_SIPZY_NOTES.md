# SIPZY – Catatan Optimasi Tahap 1

## Perubahan
- Memperbaiki referensi ikon PWA agar sesuai dengan lokasi aset sebenarnya di `/images/`.
- Memperbarui service worker ke cache version `sipzy-pwa-v2`, dengan cache shell dan fallback offline yang lebih toleran.
- Mengonversi foto utama JPG menjadi WebP dan memperbarui referensi aplikasi agar ukuran unduhan lebih ringan. File JPG asli tetap dipertahankan sebagai sumber.
- Menghapus data transaksi, pesanan, favorit, dan promo klaiman palsu yang sebelumnya otomatis muncul pada pengguna baru.
- Memperbaiki alur login agar kata sandi benar-benar diverifikasi dan tidak disimpan sebagai teks biasa pada prototipe lokal.

## Batasan penting
- Google Sheets BELUM terhubung. Proyek ini belum memiliki backend API untuk membaca/menulis data ke spreadsheet. Integrasi tersebut harus dibuat setelah struktur kolom spreadsheet dan kredensial service account dikonfirmasi.
- Autentikasi saat ini masih prototipe berbasis `localStorage`. PBKDF2 menghindari penyimpanan password mentah, tetapi bukan pengganti autentikasi server-side untuk aplikasi produksi.
- Pesanan, poin, reward, promo, favorit, dan profil masih disimpan lokal di browser. Belum tersinkron antar perangkat atau pengguna.
- Pembayaran masih simulasi; tidak ada payment gateway yang terhubung.
- Offline PWA hanya untuk shell dan aset yang sudah tersimpan. Transaksi dan sinkronisasi database tetap membutuhkan internet.

## Uji build
Build belum dapat diverifikasi di lingkungan pemeriksaan karena instalasi dependency Vite/Rolldown pada arsip tidak memiliki native binding Linux yang diperlukan. Setelah mengekstrak proyek di komputer, jalankan:

```bash
npm install
npm run build
```

Jika build berhasil, deploy folder proyek ke Vercel. Jangan unggah `.env` atau kredensial Google ke GitHub.

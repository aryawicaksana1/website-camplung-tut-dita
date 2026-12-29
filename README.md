# Camplung Asri Lovina Dolphin Tour — Web App Booking

Web app pemesanan tur lumba-lumba di Lovina, Bali Utara, yang dirancang sesuai profil resmi Instagram [`@camplungasrilovina_dolphintour`](https://www.instagram.com/camplungasrilovina_dolphintour/), lengkap dengan panel data pemesanan dan integrasi **Google Sheets, Google Calendar, Gmail, Google Drive & Google Maps** melalui **Google Apps Script**.

## Struktur File
- [`index.html`](./index.html) — Halaman utama (Customer Booking) & Panel Admin (`Data Pemesanan`)
- [`styles.css`](./styles.css) — Tampilan responsif (desktop, tablet, HP) & format cetak bukti booking (`@media print`)
- [`config.js`](./config.js) — **File pengaturan utama**: nomor WhatsApp, alamat, daftar paket, harga, add-ons, mata uang, PIN admin, dan URL Google Apps Script
- [`app.js`](./app.js) — Logika dwibahasa (`ID/EN`), kalkulasi harga otomatis (`Private/Sharing`), kode booking unik, integrasi WhatsApp/Google Calendar, ekspor CSV/JSON, dan sinkronisasi Google Apps Script
- [`assets/`](./assets/) — Logo & ilustrasi SVG tajam (bisa diganti kapan saja dengan foto asli dari Instagram)
- [`google-apps-script/Code.gs`](./google-apps-script/Code.gs) — Backend Google Apps Script siap pakai
- [`google-apps-script/SETUP_GUIDE.md`](./google-apps-script/SETUP_GUIDE.md) — Panduan langkah demi langkah menghubungkan ke Google Sheets, Calendar, Gmail & Drive
- [`google-apps-script/bookings-template.csv`](./google-apps-script/bookings-template.csv) — Template header 31 kolom Google Sheets

## Cara Menjalankan Lokal
Cukup buka `index.html` di browser (klik dua kali), atau jalankan server lokal:
```powershell
npx serve .
```
Untuk menghubungkan ke Google Sheets dan aplikasi Google lainnya, ikuti panduan di [`google-apps-script/SETUP_GUIDE.md`](./google-apps-script/SETUP_GUIDE.md).

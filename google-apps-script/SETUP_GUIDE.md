# Panduan Sinkronisasi Google Sheets, Calendar, Gmail & Drive (Apps Script)

Web app **Camplung Asri Lovina Dolphin Tour** sudah dilengkapi backend siap pakai di file `Code.gs` yang dapat langsung menghubungkan semua data pemesanan ke ekosistem **Google Workspace** secara gratis.

---

## Langkah 1 — Buat Google Spreadsheet
1. Buka [sheets.google.com](https://sheets.google.com) dan buat spreadsheet baru.
2. Beri nama misalnya: `Database Booking — Camplung Asri Lovina`.
3. *(Opsional)* Kamu juga bisa mengimpor `bookings-template.csv`, namun sebenarnya fungsi `setupDatabase()` di `Code.gs` sudah otomatis membuat semua sheet (`Bookings`, `Rekap_Harian`, `Sync_Logs`), dropdown status, warna otomatis, dan rumus omzet!

## Langkah 2 — Pasang Google Apps Script (`Code.gs`)
1. Di menu Google Sheets, klik **Extensions (Ekstensi) → Apps Script**.
2. Hapus seluruh teks bawaan di `Code.gs`, lalu salin & tempel seluruh isi file [`Code.gs`](./Code.gs).
3. Sesuaikan bagian `SETTINGS` di bagian paling atas jika diperlukan:
   - `ADMIN_EMAIL`: email penerima notifikasi booking baru (kosongkan untuk memakai email Google pemilik spreadsheet).
   - `ENABLE_CALENDAR`: `true` untuk membuat event jadwal tur otomatis di Google Calendar (lengkap dengan pengingat H-1 dan 1 jam sebelumnya).
   - `CALENDAR_ID`: `'primary'` untuk kalender utama, atau masukkan ID kalender khusus tim kapten/boat.
   - `ENABLE_EMAIL_GUEST`: `true` untuk kirim email konfirmasi HTML otomatis (ID/EN) ke tamu.
   - `ENABLE_DRIVE_RECEIPT`: ubah ke `true` jika ingin mengarsipkan file bukti booking ke folder Google Drive (`Camplung Asri - Bukti Booking`).
   - `API_TOKEN`: opsional, isi teks acak (mis. `"camplung2026rahasia"`) jika ingin membatasi akses URL Apps Script.
4. Klik tombol **Save (Simpan)**.

## Langkah 3 — Inisialisasi Database (`setupDatabase`)
1. Pada dropdown fungsi di toolbar atas Apps Script, pilih **`setupDatabase`**.
2. Klik **Run (Jalankan)**.
3. Saat muncul jendela **Authorization required**:
   - Klik **Review permissions → Pilih akun Google kamu → Advanced → Go to [nama project] (unsafe) → Allow**.
4. Kembali ke tab Google Sheets: kamu akan melihat 3 tab baru otomatis terbuat:
   - **`Bookings`** — seluruh data pemesanan lengkap 31 kolom (dengan dropdown status & warna otomatis).
   - **`Rekap_Harian`** — ringkasan otomatis jumlah booking, total pax, estimasi omzet, dan rekap per paket.
   - **`Sync_Logs`** — riwayat sinkronisasi & error jika ada.

## Langkah 4 — Deploy sebagai Web App
1. Klik **Deploy → New deployment** di pojok kanan atas Apps Script.
2. Klik ikon gir (**Select type**) → pilih **Web app**.
3. Isi konfigurasi:
   - **Description**: `Camplung Asri Booking API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Klik **Deploy** → salin **Web app URL** yang berakhiran `/exec`.

> ⚠️ Jika suatu saat kamu mengedit `Code.gs`, jangan lupa lakukan **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy** agar perubahan aktif.

## Langkah 5 — Hubungkan ke Webapp Booking
Ada 2 cara mudah:
- **Cara Cepat (Lewat Browser):** Buka webapp → klik menu **Data Pemesanan** → bagian **Integrasi Google Workspace** → tempel URL Web App Apps Script → klik **Simpan & Uji Koneksi**.
- **Cara Permanen (Untuk Publik/Tamu):** Buka file [`../config.js`](../config.js) → tempel URL pada properti `googleSync.appsScriptUrl`:
  ```js
  googleSync: {
    appsScriptUrl: "https://script.google.com/macros/s/AKfycb.../exec",
    apiToken: "", // samakan jika diisi di Code.gs
    autoSyncOnSubmit: true
  }
  ```

## Langkah 6 — Hubungkan ke Aplikasi Google Lainnya
Dengan data rapi di Google Sheets `Bookings`, kamu bisa langsung memperluas otomatisasi ke:
- **Google Calendar** — otomatis aktif lewat `Code.gs` (`ENABLE_CALENDAR: true`). Bagikan kalender khusus `Jadwal Perahu Lovina` ke tim kapten agar semua kapten bisa melihat jam berangkat & jumlah tamu dari HP.
- **Gmail** — otomatis aktif lewat `Code.gs` untuk kirim bukti booking HTML dwibahasa (ID/EN) ke tamu dan alert booking baru ke admin.
- **Google Drive** — aktifkan `ENABLE_DRIVE_RECEIPT: true` untuk arsip HTML kwitansi per booking di folder otomatis.
- **Google Maps** — setiap pemesanan menyimpan nama hotel/titik kumpul & link navigasi cepat ke `Pantai Celuk Agung, Anturan, Lovina`.
- **Looker Studio** — sambungkan spreadsheet `Bookings` ke Looker Studio untuk grafik bulanan tamu domestik vs asing, paket terlaris, dan sumber trafik (Instagram vs TikTok).
- **Google Forms / AppSheet** — tab `Bookings` sudah memakai header standar 1 baris sehingga dapat langsung dijadikan aplikasi mobile Android/iOS tanpa coding lewat **AppSheet**!

## Tips Deploy Online Gratis
Agar bisa dipasang di bio Instagram (`linktr.ee/camplungasrilovina`) dan diakses tamu dari mana saja:
1. Upload seluruh folder project (kecuali `google-apps-script/` jika tidak ingin terlihat) ke **GitHub Pages**, **Netlify Drop** (`app.netlify.com/drop`), atau **Vercel**.
2. Pastikan `config.js` sudah berisi `appsScriptUrl`, `whatsappNumber`, dan `adminPin` (disarankan mengisi PIN 4–6 digit sebelum dipublikasikan).

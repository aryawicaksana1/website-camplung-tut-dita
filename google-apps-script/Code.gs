/**
 * ============================================================================
 * CAMPLUNG ASRI LOVINA DOLPHIN TOUR — Google Apps Script Backend
 * Integrasi otomatis ke:
 *   1. Google Sheets (Database Pemesanan + Rekap Harian + Formatting)
 *   2. Google Calendar (Jadwal Tur Otomatis + Pengingat H-1 & 1 Jam)
 *   3. Gmail (Email Konfirmasi HTML ke Tamu & Notifikasi ke Admin)
 *   4. Google Drive (Opsional: Arsip Bukti Pemesanan HTML per Booking)
 * ============================================================================
 *
 * Cara memasang:
 * 1. Buat Google Spreadsheet baru (atau buka yang sudah ada).
 * 2. Klik Extensions (Ekstensi) -> Apps Script.
 * 3. Hapus semua kode bawaan, lalu paste seluruh isi file ini.
 * 4. Sesuaikan bagian SETTINGS di bawah jika perlu.
 * 5. Pilih fungsi `setupDatabase` di toolbar lalu klik Run (beri izin akses).
 * 6. Klik Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 7. Salin URL Web App (`https://script.google.com/macros/s/.../exec`)
 *    ke file `config.js` atau menu "Data Pemesanan -> Pengaturan Google" di webapp.
 */

const SETTINGS = {
  TIMEZONE: 'Asia/Makassar', // WITA (Bali UTC+8)
  SHEET_BOOKINGS: 'Bookings',
  SHEET_SUMMARY: 'Rekap_Harian',
  SHEET_LOGS: 'Sync_Logs',
  BRAND_NAME: 'Camplung Asri Lovina Dolphin Tour',
  WHATSAPP_DISPLAY: '+62 813-3855-8248',
  MEETING_POINT: 'Pantai Celuk Agung, Banjar Munduk, Anturan, Lovina, Bali 81119',
  ADMIN_EMAIL: '', // Kosongkan = otomatis memakai email pemilik Google Sheet ini
  ENABLE_CALENDAR: true,
  CALENDAR_ID: 'primary', // Atau isi ID kalender khusus (mis. abc123@group.calendar.google.com)
  ENABLE_EMAIL_GUEST: true,
  ENABLE_EMAIL_ADMIN: true,
  ENABLE_DRIVE_RECEIPT: false, // Ubah ke true jika ingin menyimpan arsip HTML bukti booking di Google Drive
  DRIVE_FOLDER_NAME: 'Camplung Asri - Bukti Booking',
  API_TOKEN: '' // Opsional: isi token rahasia yang sama persis dengan config.js untuk keamanan tambahan
};

const HEADERS = [
  'bookingId',
  'createdAt',
  'status',
  'tourDate',
  'timeSlot',
  'packageId',
  'packageName',
  'boatType',
  'adults',
  'children',
  'infants',
  'totalPax',
  'customerName',
  'whatsapp',
  'email',
  'country',
  'language',
  'pickupType',
  'hotelName',
  'addons',
  'swimmingLevel',
  'dietaryOrNotes',
  'paymentMethod',
  'paymentStatus',
  'currency',
  'estimatedTotal',
  'source',
  'calendarEventId',
  'emailSent',
  'driveReceiptUrl',
  'updatedAt'
];

const HEADER_LABELS = [
  'Booking ID',
  'Waktu Pesan',
  'Status',
  'Tanggal Tur',
  'Jam',
  'ID Paket',
  'Nama Paket',
  'Tipe Perahu',
  'Dewasa',
  'Anak',
  'Bayi',
  'Total Pax',
  'Nama Pemesan',
  'WhatsApp',
  'Email',
  'Negara / Asal',
  'Bahasa',
  'Penjemputan',
  'Hotel / Alamat',
  'Add-ons',
  'Kemampuan Renang',
  'Catatan / Alergi',
  'Metode Bayar',
  'Status Bayar',
  'Mata Uang',
  'Estimasi Total (IDR)',
  'Sumber Info',
  'Calendar Event ID',
  'Email Terkirim',
  'Arsip Google Drive',
  'Terakhir Diubah'
];

/**
 * Jalankan fungsi ini SATU KALI untuk membuat struktur sheet, header, dropdown status,
 * format warna, dan tab Rekap_Harian secara otomatis.
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Sheet Bookings
  let bookingSheet = ss.getSheetByName(SETTINGS.SHEET_BOOKINGS);
  if (!bookingSheet) {
    bookingSheet = ss.insertSheet(SETTINGS.SHEET_BOOKINGS);
  }
  if (bookingSheet.getLastRow() === 0) {
    bookingSheet.getRange(1, 1, 1, HEADER_LABELS.length).setValues([HEADER_LABELS]);
  }
  const headerRange = bookingSheet.getRange(1, 1, 1, HEADER_LABELS.length);
  headerRange
    .setBackground('#0B2D48')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  bookingSheet.setRowHeight(1, 34);
  bookingSheet.setFrozenRows(1);
  bookingSheet.setFrozenColumns(3);

  // Data validation dropdown untuk kolom Status (col 3) & Status Bayar (col 24)
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Baru', 'Menunggu DP', 'Terkonfirmasi', 'Selesai', 'Dibatalkan'], true)
    .setAllowInvalid(false)
    .build();
  bookingSheet.getRange(2, 3, 500, 1).setDataValidation(statusRule);

  const payRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Belum Bayar', 'DP', 'Lunas', 'Refund'], true)
    .setAllowInvalid(false)
    .build();
  bookingSheet.getRange(2, 24, 500, 1).setDataValidation(payRule);

  // Format angka rupiah pada Estimasi Total (col 26)
  bookingSheet.getRange(2, 26, 500, 1).setNumberFormat('#,##0');

  // Auto-fit beberapa kolom utama
  const widths = [160, 155, 130, 115, 105, 120, 210, 95, 70, 65, 65, 80, 180, 145, 200, 120, 75, 125, 220, 210, 130, 220, 140, 115, 85, 145, 130, 180, 105, 200, 155];
  widths.forEach((w, idx) => bookingSheet.setColumnWidth(idx + 1, w));

  // Conditional formatting warna status
  const statusRange = bookingSheet.getRange('C2:C500');
  const rules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Baru').setBackground('#E0F2FE').setFontColor('#0369A1').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Menunggu DP').setBackground('#FEF3C7').setFontColor('#92400E').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Terkonfirmasi').setBackground('#DCFCE7').setFontColor('#166534').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Selesai').setBackground('#E2E8F0').setFontColor('#334155').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Dibatalkan').setBackground('#FEE2E2').setFontColor('#991B1B').setRanges([statusRange]).build()
  ];
  bookingSheet.setConditionalFormatRules(rules);

  // 2. Sheet Rekap_Harian (Formula otomatis dari tab Bookings)
  let summarySheet = ss.getSheetByName(SETTINGS.SHEET_SUMMARY);
  if (!summarySheet) {
    summarySheet = ss.insertSheet(SETTINGS.SHEET_SUMMARY);
  }
  summarySheet.clear();
  summarySheet.getRange('A1:D1').merge().setValue('REKAPITULASI — CAMPLUNG ASRI LOVINA DOLPHIN TOUR')
    .setBackground('#0B2D48').setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(13).setHorizontalAlignment('center');
  summarySheet.setRowHeight(1, 36);

  summarySheet.getRange('A3:B8').setValues([
    ['Metrik', 'Nilai'],
    ['Total Booking (Semua)', '=COUNTA(Bookings!A2:A)'],
    ['Booking Baru / Menunggu DP', '=COUNTIF(Bookings!C2:C,"Baru")+COUNTIF(Bookings!C2:C,"Menunggu DP")'],
    ['Booking Terkonfirmasi', '=COUNTIF(Bookings!C2:C,"Terkonfirmasi")'],
    ['Total Peserta (Aktif)', '=SUMIFS(Bookings!L2:L,Bookings!C2:C,"<>Dibatalkan")'],
    ['Estimasi Omzet (Aktif, IDR)', '=SUMIFS(Bookings!Z2:Z,Bookings!C2:C,"<>Dibatalkan")']
  ]);
  summarySheet.getRange('A3:B3').setBackground('#0E7490').setFontColor('#FFFFFF').setFontWeight('bold');
  summarySheet.getRange('B8').setNumberFormat('"Rp "#,##0');
  summarySheet.setColumnWidth(1, 260);
  summarySheet.setColumnWidth(2, 180);

  summarySheet.getRange('A10').setValue('Rekap per Paket Tur').setFontWeight('bold').setFontSize(11);
  summarySheet.getRange('A11:C11').setValues([['Nama Paket', 'Jumlah Booking', 'Total Pax']])
    .setBackground('#0E7490').setFontColor('#FFFFFF').setFontWeight('bold');
  summarySheet.getRange('A12').setFormula('=QUERY(Bookings!G2:L,"SELECT G, COUNT(G), SUM(L) WHERE G <> \'\' GROUP BY G LABEL COUNT(G) \'\', SUM(L) \'\'",0)');
  summarySheet.setColumnWidth(3, 140);

  // 3. Sheet Sync_Logs
  let logSheet = ss.getSheetByName(SETTINGS.SHEET_LOGS);
  if (!logSheet) {
    logSheet = ss.insertSheet(SETTINGS.SHEET_LOGS);
    logSheet.getRange(1, 1, 1, 4).setValues([['Waktu', 'Aksi', 'Booking ID', 'Detail']])
      .setBackground('#334155').setFontColor('#FFFFFF').setFontWeight('bold');
    logSheet.setFrozenRows(1);
    logSheet.setColumnWidth(1, 160);
    logSheet.setColumnWidth(2, 140);
    logSheet.setColumnWidth(3, 160);
    logSheet.setColumnWidth(4, 380);
  }

  SpreadsheetApp.flush();
  return 'Setup database Camplung Asri selesai!';
}

/**
 * Handler GET: untuk test koneksi (`?action=ping`) atau membaca daftar booking (`?action=list`).
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || 'ping';

    if (SETTINGS.API_TOKEN && params.token !== SETTINGS.API_TOKEN) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid API token' });
    }

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        service: SETTINGS.BRAND_NAME,
        sheetConnected: true,
        calendarEnabled: SETTINGS.ENABLE_CALENDAR,
        emailGuestEnabled: SETTINGS.ENABLE_EMAIL_GUEST,
        driveReceiptEnabled: SETTINGS.ENABLE_DRIVE_RECEIPT,
        timestamp: nowWita_()
      });
    }

    if (action === 'list') {
      const bookings = getAllBookings_();
      return jsonResponse({ ok: true, count: bookings.length, bookings: bookings });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/**
 * Handler POST: menerima booking baru, update status, batch sync, atau hapus booking.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const body = parseBody_(e);

    if (SETTINGS.API_TOKEN && body.token !== SETTINGS.API_TOKEN) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid API token' });
    }

    ensureSheetsReady_();
    const action = body.action || 'createBooking';

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        service: SETTINGS.BRAND_NAME,
        sheetConnected: true,
        timestamp: nowWita_()
      });
    }

    if (action === 'createBooking') {
      const result = upsertBooking_(body.booking, true);
      return jsonResponse({ ok: true, action: action, result: result });
    }

    if (action === 'updateBooking') {
      const result = upsertBooking_(body.booking, false);
      return jsonResponse({ ok: true, action: action, result: result });
    }

    if (action === 'batchSync') {
      const list = Array.isArray(body.bookings) ? body.bookings : [];
      const results = [];
      list.forEach((b) => {
        results.push(upsertBooking_(b, false));
      });
      logEvent_('BATCH_SYNC', '-', 'Disinkronkan: ' + results.length + ' booking');
      return jsonResponse({ ok: true, count: results.length, results: results });
    }

    if (action === 'deleteBooking') {
      const deleted = deleteBookingById_(body.bookingId);
      return jsonResponse({ ok: true, deleted: deleted, bookingId: body.bookingId });
    }

    return jsonResponse({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    logEvent_('ERROR', '-', String(err));
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/**
 * Tambah atau perbarui baris booking berdasarkan `bookingId`.
 */
function upsertBooking_(b, triggerNotifications) {
  if (!b || !b.bookingId) {
    throw new Error('Data bookingId tidak ditemukan.');
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_BOOKINGS);
  const existingRow = findRowByBookingId_(sheet, b.bookingId);
  const isNew = existingRow === -1;

  let calendarEventId = b.calendarEventId || '';
  let emailSent = b.emailSent || 'Tidak';
  let driveReceiptUrl = b.driveReceiptUrl || '';

  // Ambil nilai lama jika sudah ada
  if (!isNew) {
    const oldVals = sheet.getRange(existingRow, 1, 1, HEADERS.length).getValues()[0];
    if (!calendarEventId) calendarEventId = oldVals[HEADERS.indexOf('calendarEventId')] || '';
    if (!b.emailSent) emailSent = oldVals[HEADERS.indexOf('emailSent')] || 'Tidak';
    if (!driveReceiptUrl) driveReceiptUrl = oldVals[HEADERS.indexOf('driveReceiptUrl')] || '';
  }

  // 1. Google Calendar Event (saat booking baru atau belum punya event)
  if (SETTINGS.ENABLE_CALENDAR && !calendarEventId && b.status !== 'Dibatalkan') {
    try {
      calendarEventId = createCalendarEvent_(b);
    } catch (calErr) {
      logEvent_('CALENDAR_ERR', b.bookingId, String(calErr));
    }
  }

  // 2. Google Drive HTML Receipt (opsional)
  if (SETTINGS.ENABLE_DRIVE_RECEIPT && !driveReceiptUrl && isNew) {
    try {
      driveReceiptUrl = saveDriveReceipt_(b);
    } catch (drvErr) {
      logEvent_('DRIVE_ERR', b.bookingId, String(drvErr));
    }
  }

  // 3. Gmail Konfirmasi ke Tamu & Notifikasi ke Admin (khusus booking baru)
  if (triggerNotifications && isNew) {
    if (SETTINGS.ENABLE_EMAIL_GUEST && b.email) {
      try {
        sendGuestEmail_(b);
        emailSent = 'Ya';
      } catch (mailErr) {
        logEvent_('MAIL_GUEST_ERR', b.bookingId, String(mailErr));
      }
    }
    if (SETTINGS.ENABLE_EMAIL_ADMIN) {
      try {
        sendAdminEmail_(b, driveReceiptUrl);
      } catch (admErr) {
        logEvent_('MAIL_ADMIN_ERR', b.bookingId, String(admErr));
      }
    }
  }

  const rowValues = [
    b.bookingId,
    b.createdAt || nowWita_(),
    b.status || 'Baru',
    b.tourDate || '',
    b.timeSlot || '',
    b.packageId || '',
    b.packageName || '',
    b.boatType || 'Private',
    Number(b.adults || 0),
    Number(b.children || 0),
    Number(b.infants || 0),
    Number(b.totalPax || (Number(b.adults || 0) + Number(b.children || 0) + Number(b.infants || 0))),
    b.customerName || '',
    "'" + String(b.whatsapp || ''),
    b.email || '',
    b.country || '',
    (b.language || 'id').toUpperCase(),
    b.pickupType || 'Meeting Point',
    b.hotelName || '',
    Array.isArray(b.addons) ? b.addons.join(', ') : (b.addons || ''),
    b.swimmingLevel || '',
    b.dietaryOrNotes || '',
    b.paymentMethod || '',
    b.paymentStatus || 'Belum Bayar',
    b.currency || 'IDR',
    Number(b.estimatedTotal || 0),
    b.source || 'Instagram',
    calendarEventId,
    emailSent,
    driveReceiptUrl,
    nowWita_()
  ];

  if (isNew) {
    sheet.appendRow(rowValues);
    logEvent_('CREATE', b.bookingId, b.customerName + ' — ' + b.packageName + ' (' + b.tourDate + ')');
  } else {
    sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([rowValues]);
    logEvent_('UPDATE', b.bookingId, 'Status: ' + b.status + ' | Bayar: ' + b.paymentStatus);
  }

  return {
    bookingId: b.bookingId,
    isNew: isNew,
    calendarEventId: calendarEventId,
    emailSent: emailSent,
    driveReceiptUrl: driveReceiptUrl
  };
}

function getAllBookings_() {
  ensureSheetsReady_();
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_BOOKINGS);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  return rows
    .filter((r) => r[0])
    .map((r) => {
      const obj = {};
      HEADERS.forEach((h, i) => {
        obj[h] = r[i] instanceof Date ? Utilities.formatDate(r[i], SETTINGS.TIMEZONE, 'yyyy-MM-dd') : r[i];
      });
      // Normalisasi addons menjadi array & whatsapp tanpa tanda kutip
      obj.whatsapp = String(obj.whatsapp || '').replace(/^'/, '');
      obj.addons = obj.addons ? String(obj.addons).split(',').map((s) => s.trim()).filter(Boolean) : [];
      obj.language = String(obj.language || 'id').toLowerCase();
      obj.sheetSyncStatus = 'synced';
      return obj;
    })
    .reverse();
}

function deleteBookingById_(bookingId) {
  if (!bookingId) return false;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_BOOKINGS);
  const row = findRowByBookingId_(sheet, bookingId);
  if (row === -1) return false;
  sheet.deleteRow(row);
  logEvent_('DELETE', bookingId, 'Baris dihapus via Web App');
  return true;
}

/**
 * Buat event jadwal tur di Google Calendar lengkap dengan pengingat H-1 dan 1 jam sebelumnya.
 */
function createCalendarEvent_(b) {
  if (!b.tourDate) return '';
  const calendar = SETTINGS.CALENDAR_ID === 'primary'
    ? CalendarApp.getDefaultCalendar()
    : CalendarApp.getCalendarById(SETTINGS.CALENDAR_ID);
  if (!calendar) return '';

  const timeMatch = String(b.timeSlot || '05:30').match(/(\d{1,2}):(\d{2})/);
  const hh = timeMatch ? Number(timeMatch[1]) : 5;
  const mm = timeMatch ? Number(timeMatch[2]) : 30;
  const parts = String(b.tourDate).split('-').map(Number);
  const start = new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 0);
  const durationHrs = Number(b.durationHours || 3);
  const end = new Date(start.getTime() + durationHrs * 60 * 60 * 1000);

  const title = '🐬 [' + (b.boatType || 'Private') + '] ' + (b.packageName || 'Dolphin Tour') + ' — ' + b.customerName + ' (' + b.totalPax + ' pax)';
  const desc = [
    'Booking ID: ' + b.bookingId,
    'Nama: ' + b.customerName,
    'WhatsApp: ' + b.whatsapp,
    'Email: ' + (b.email || '-'),
    'Peserta: ' + b.adults + ' Dewasa, ' + b.children + ' Anak, ' + b.infants + ' Bayi',
    'Penjemputan: ' + b.pickupType + (b.hotelName ? ' (' + b.hotelName + ')' : ''),
    'Add-ons: ' + (Array.isArray(b.addons) ? b.addons.join(', ') : (b.addons || '-')),
    'Pembayaran: ' + b.paymentMethod + ' (' + b.paymentStatus + ')',
    'Estimasi Total: Rp ' + Number(b.estimatedTotal || 0).toLocaleString('id-ID'),
    'Catatan: ' + (b.dietaryOrNotes || '-')
  ].join('\n');

  const event = calendar.createEvent(title, start, end, {
    location: b.pickupType === 'Hotel Pickup' && b.hotelName ? b.hotelName : SETTINGS.MEETING_POINT,
    description: desc
  });
  event.addPopupReminder(60 * 12); // Pengingat H-1 (12 jam sebelumnya)
  event.addPopupReminder(60);      // Pengingat 1 jam sebelumnya
  return event.getId();
}

/**
 * Kirim email konfirmasi HTML ke tamu (menyesuaikan bahasa ID atau EN).
 */
function sendGuestEmail_(b) {
  const isEn = String(b.language || 'id').toLowerCase() === 'en';
  const subject = isEn
    ? 'Booking Received — ' + b.bookingId + ' | ' + SETTINGS.BRAND_NAME
    : 'Konfirmasi Pemesanan — ' + b.bookingId + ' | ' + SETTINGS.BRAND_NAME;

  const html = buildReceiptHtml_(b, isEn);
  MailApp.sendEmail({
    to: b.email,
    subject: subject,
    htmlBody: html,
    name: SETTINGS.BRAND_NAME
  });
}

/**
 * Kirim email notifikasi booking baru ke admin / pemilik usaha.
 */
function sendAdminEmail_(b, driveReceiptUrl) {
  const adminEmail = SETTINGS.ADMIN_EMAIL || Session.getActiveUser().getEmail();
  if (!adminEmail) return;
  const subject = '[BOOKING BARU] ' + b.bookingId + ' — ' + b.customerName + ' (' + b.tourDate + ')';
  const body =
    'Ada pemesanan baru di ' + SETTINGS.BRAND_NAME + '!\n\n' +
    'Booking ID : ' + b.bookingId + '\n' +
    'Paket      : ' + b.packageName + ' (' + b.boatType + ')\n' +
    'Jadwal     : ' + b.tourDate + ' | ' + b.timeSlot + '\n' +
    'Peserta    : ' + b.totalPax + ' pax (' + b.adults + ' Dewasa, ' + b.children + ' Anak, ' + b.infants + ' Bayi)\n' +
    'Nama       : ' + b.customerName + '\n' +
    'WhatsApp   : ' + b.whatsapp + '\n' +
    'Email      : ' + (b.email || '-') + '\n' +
    'Hotel      : ' + (b.hotelName || b.pickupType) + '\n' +
    'Add-ons    : ' + (Array.isArray(b.addons) ? b.addons.join(', ') : (b.addons || '-')) + '\n' +
    'Total Est. : Rp ' + Number(b.estimatedTotal || 0).toLocaleString('id-ID') + '\n' +
    'Catatan    : ' + (b.dietaryOrNotes || '-') + '\n' +
    (driveReceiptUrl ? 'Bukti Drive: ' + driveReceiptUrl + '\n' : '');

  MailApp.sendEmail(adminEmail, subject, body);
}

/**
 * Simpan arsip bukti booking sebagai file HTML rapi di Google Drive.
 */
function saveDriveReceipt_(b) {
  const folders = DriveApp.getFoldersByName(SETTINGS.DRIVE_FOLDER_NAME);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(SETTINGS.DRIVE_FOLDER_NAME);
  const html = buildReceiptHtml_(b, String(b.language || 'id').toLowerCase() === 'en');
  const file = folder.createFile(b.bookingId + '_' + (b.customerName || 'Guest') + '.html', html, MimeType.HTML);
  return file.getUrl();
}

function buildReceiptHtml_(b, isEn) {
  const totalFormatted = 'Rp ' + Number(b.estimatedTotal || 0).toLocaleString('id-ID');
  const addonsText = Array.isArray(b.addons) && b.addons.length ? b.addons.join(', ') : (b.addons || '-');
  return '' +
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;">' +
      '<div style="background:#0B2D48;color:#fff;padding:24px;text-align:center;">' +
        '<h2 style="margin:0;font-size:20px;letter-spacing:0.5px;">🐬 ' + SETTINGS.BRAND_NAME + '</h2>' +
        '<p style="margin:6px 0 0;color:#7dd3fc;font-size:13px;">' + (isEn ? 'Booking Summary & Confirmation' : 'Ringkasan & Konfirmasi Pemesanan') + '</p>' +
      '</div>' +
      '<div style="padding:24px;color:#0f172a;font-size:14px;line-height:1.6;">' +
        '<p>' + (isEn ? 'Hello ' : 'Halo ') + '<strong>' + escapeHtml_(b.customerName) + '</strong>,</p>' +
        '<p>' + (isEn
          ? 'Thank you for booking with us! Our team will confirm boat availability and exact meeting details via WhatsApp.'
          : 'Terima kasih telah memesan bersama kami! Tim kami akan mengonfirmasi ketersediaan perahu & detail titik kumpul melalui WhatsApp.') + '</p>' +
        '<table style="width:100%;border-collapse:collapse;margin:16px 0;background:#f8fafc;border-radius:8px;">' +
          rowHtml_('Booking ID', '<strong>' + escapeHtml_(b.bookingId) + '</strong>') +
          rowHtml_(isEn ? 'Package' : 'Paket', escapeHtml_(b.packageName) + ' (' + escapeHtml_(b.boatType) + ')') +
          rowHtml_(isEn ? 'Date & Time' : 'Tanggal & Jam', escapeHtml_(b.tourDate) + ' • ' + escapeHtml_(b.timeSlot)) +
          rowHtml_(isEn ? 'Guests' : 'Peserta', b.totalPax + ' pax (' + b.adults + 'D / ' + b.children + 'A / ' + b.infants + 'B)') +
          rowHtml_(isEn ? 'Meeting / Pickup' : 'Titik Kumpul / Jemput', escapeHtml_(b.pickupType) + (b.hotelName ? ' — ' + escapeHtml_(b.hotelName) : '')) +
          rowHtml_('Add-ons', escapeHtml_(addonsText)) +
          rowHtml_(isEn ? 'Estimated Total' : 'Estimasi Total', '<strong>' + totalFormatted + '</strong>') +
        '</table>' +
        '<p style="font-size:13px;color:#475569;"><strong>Meeting Point:</strong> ' + SETTINGS.MEETING_POINT + '<br>' +
        '<strong>WhatsApp:</strong> ' + SETTINGS.WHATSAPP_DISPLAY + '</p>' +
        '<div style="margin-top:18px;padding:12px;background:#ecfeff;border-left:4px solid #0891b2;font-size:12px;color:#155e75;">' +
          (isEn
            ? 'Tip: Please arrive 15 minutes before departure, bring a zoom camera for dolphins, and pack personal medication if needed.'
            : 'Tips: Hadir 15 menit sebelum berangkat, bawa kamera zoom agar tidak mengganggu lumba-lumba, dan siapkan obat pribadi bila perlu.') +
        '</div>' +
      '</div>' +
    '</div>';
}

function rowHtml_(label, value) {
  return '<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#475569;width:40%;">' + label + '</td>' +
         '<td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">' + value + '</td></tr>';
}

function ensureSheetsReady_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SETTINGS.SHEET_BOOKINGS)) {
    setupDatabase();
  }
}

function findRowByBookingId_(sheet, bookingId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(bookingId)) {
      return i + 2;
    }
  }
  return -1;
}

function logEvent_(action, bookingId, detail) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_LOGS);
    if (sheet) {
      sheet.appendRow([nowWita_(), action, bookingId, detail]);
    }
  } catch (_) {}
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  return JSON.parse(e.postData.contents);
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function nowWita_() {
  return Utilities.formatDate(new Date(), SETTINGS.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function escapeHtml_(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

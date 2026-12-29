(function () {
  'use strict';

  const CFG = window.CAMPLUNG_CONFIG;
  const STORAGE_KEY_BOOKINGS = 'camplung_asri_bookings_v1';
  const STORAGE_KEY_SYNC = 'camplung_asri_google_sync_v1';
  const STORAGE_KEY_ADMIN_AUTH = 'camplung_asri_admin_unlocked';

  // State
  const state = {
    lang: CFG.ui.defaultLang || 'id',
    currency: CFG.ui.defaultCurrency || 'IDR',
    selectedPackageId: CFG.packages.find((p) => p.popular)?.id || CFG.packages[0].id,
    bookings: loadBookings(),
    syncConfig: loadSyncConfig(),
    syncMeta: { connected: false, calendarEnabled: false, emailGuestEnabled: false, driveReceiptEnabled: false },
    lastCreatedBooking: null,
    editingBookingId: null,
    adminUnlocked: !CFG.ui.adminPin || sessionStorage.getItem(STORAGE_KEY_ADMIN_AUTH) === '1'
  };

  // i18n Dictionary
  const I18N = {
    id: {
      navPackages: 'Paket Tur',
      navBooking: 'Pemesanan',
      navTips: 'Tips Tur',
      navLocation: 'Lokasi & FAQ',
      navAdmin: 'Data Pemesanan',
      heroEyebrow: '🐬 Lovina, North Bali • 5+ Tahun Pengalaman',
      heroTitle: 'Nikmati Pagi Ajaib Bersama <span>Lumba-Lumba Lovina</span>',
      heroSubtitle: 'Tur perahu jukung tradisional untuk menyaksikan sunrise dolphin watching, berenang bersama lumba-lumba, snorkeling terumbu karang, sunset plankton, hingga memancing di perairan tenang Bali Utara.',
      heroCtaBook: 'Pesan Sekarang',
      heroCtaPackages: 'Lihat Paket & Harga',
      trust1Title: 'Jukung Tradisional',
      trust1Sub: 'Kapten lokal & pelampung lengkap',
      trust2Title: 'Wisata Bertanggung Jawab',
      trust2Sub: '5+ tahun pengalaman di Lovina',
      trust3Title: 'Konfirmasi Cepat',
      trust3Sub: 'Bukti booking, WA & Google Calendar',
      trust4Title: 'Sarapan Tepi Pantai',
      trust4Sub: "Tersedia paket Warung C'A Lovina",
      pkgKicker: 'Our Packages',
      pkgTitle: 'Pilih Paket Wisata Bahari Lovina',
      pkgSubtitle: 'Semua paket tersedia dalam pilihan Private Boat maupun Sharing Boat. Harga khusus grup & promo musiman dapat dikonfirmasi lewat WhatsApp setelah pemesanan.',
      pkgFromPrivate: 'Mulai dari (Private)',
      pkgSelectBtn: 'Pilih Paket',
      pkgSelectedBtn: '✓ Dipilih',
      pkgPopular: '★ Terfavorit',
      pkgHours: 'jam',
      bookKicker: 'Online Reservation',
      bookTitle: 'Formulir Pemesanan Lengkap',
      bookSubtitle: 'Isi detail perjalanan di bawah ini. Data pemesanan akan otomatis mendapatkan kode booking unik dan siap tersinkronisasi ke Google Sheets, Calendar & Gmail.',
      step1Title: 'Pilih Paket, Tipe Perahu & Jadwal',
      step2Title: 'Jumlah Peserta',
      step3Title: 'Data Pemesan & Penjemputan',
      step4Title: 'Layanan Tambahan (Opsional)',
      step5Title: 'Catatan Khusus & Metode Pembayaran',
      lblPackage: 'Paket Tur',
      lblBoatType: 'Tipe Perahu',
      boatPrivateTitle: '⛵ Private Boat',
      boatPrivateDesc: 'Perahu khusus rombongan sendiri (fleksibel & nyaman)',
      boatSharingTitle: '👥 Sharing Boat',
      boatSharingDesc: 'Gabung tamu lain (lebih hemat per orang)',
      lblDate: 'Tanggal Tur',
      lblTime: 'Jam Keberangkatan',
      hintArrive: 'Harap hadir 15 menit sebelum keberangkatan',
      lblAdults: 'Dewasa',
      lblAdultsSub: '11+ tahun',
      lblChildren: 'Anak-anak',
      lblChildrenSub: '3–10 tahun',
      lblInfants: 'Bayi',
      lblInfantsSub: '< 3 thn (Gratis)',
      lblName: 'Nama Lengkap',
      lblWhatsapp: 'Nomor WhatsApp',
      lblEmail: 'Email (untuk bukti booking)',
      lblCountry: 'Kota / Negara Asal',
      lblTourLang: 'Bahasa Panduan',
      lblPickup: 'Metode Kedatangan',
      optMeetingPoint: 'Datang Langsung (Pantai Celuk Agung)',
      optHotelPickup: 'Penjemputan Hotel / Villa',
      lblHotel: 'Nama Hotel / Villa & Alamat / Link Google Maps',
      lblSwim: 'Kemampuan Berenang',
      swimGood: 'Bisa Berenang',
      swimBeginner: 'Pemula (Butuh Pelampung)',
      swimNone: 'Tidak Bisa Berenang',
      lblPayment: 'Pilihan Pembayaran',
      lblSource: 'Tahu Camplung Asri dari mana?',
      lblNotes: 'Catatan / Alergi Makanan / Kebutuhan Medis',
      consentText: 'Saya memahami jadwal keberangkatan bergantung pada kondisi cuaca & keselamatan laut, serta bersedia dikonfirmasi oleh tim Camplung Asri Lovina Dolphin Tour melalui WhatsApp/Email.',
      btnSubmit: '🐬 Konfirmasi & Buat Pemesanan',
      sumTitle: 'Ringkasan Booking',
      sumPackage: 'Paket',
      sumSchedule: 'Jadwal',
      sumDuration: 'Durasi',
      sumPax: 'Peserta',
      sumBoats: 'Perahu',
      sumAddons: 'Add-ons',
      sumBaseCost: 'Biaya Paket',
      sumAddonCost: 'Biaya Add-ons',
      sumTotalLabel: 'Estimasi Total',
      sumNote: '* Estimasi awal — tidak ada biaya tersembunyi. Harga final & penawaran khusus grup dikonfirmasi via WhatsApp.',
      tipsKicker: '4 Tips Sebelum Berangkat',
      tipsTitle: 'Panduan Wisata Lumba-Lumba Bertanggung Jawab',
      tipsSubtitle: 'Dikutip dari edukasi resmi @camplungasrilovina_dolphintour agar pengalaman liburan Anda aman, nyaman, dan ramah satwa liar.',
      tip1Title: 'Pilih Operator Tepercaya',
      tip1Desc: 'Pastikan bersama kapten lokal berpengalaman yang mengutamakan keselamatan & etika menonton lumba-lumba tanpa mengejar satwa.',
      tip2Title: 'Berangkat Pagi Hari',
      tip2Desc: 'Pilih slot sunrise (05:30–06:00 WITA) saat laut Lovina paling tenang dan lumba-lumba paling aktif di habitat alaminya.',
      tip3Title: 'Bawa Kamera Zoom',
      tip3Desc: 'Gunakan kamera atau ponsel dengan fitur zoom agar dapat mengabadikan momen terbaik tanpa mengganggu kenyamanan lumba-lumba.',
      tip4Title: 'Siapkan Obat Pribadi',
      tip4Desc: 'Bawa obat-obatan pribadi seperti paracetamol, obat maag, atau obat mabuk laut untuk mengantisipasi kebutuhan selama di laut.',
      locKicker: 'Meeting Point & Kontak',
      locTitle: 'Pantai Celuk Agung, Lovina',
      btnOpenMaps: '📍 Buka di Google Maps',
      faqTitle: 'Pertanyaan yang Sering Diajukan',
      faq1Q: 'Apakah pasti bisa melihat lumba-lumba di Lovina?',
      faq1A: 'Lumba-lumba di Lovina hidup bebas di alam liar sehingga tingkat kemunculannya sangat tinggi saat pagi hari (sekitar 85–95% di hari cuaca baik), namun tetap bergantung pada alam & ombak.',
      faq2Q: 'Bagaimana jika cuaca buruk atau hujan deras?',
      faq2A: 'Keselamatan tamu adalah prioritas utama. Jika kapten menilai kondisi laut tidak aman, jadwal dapat di-reschedule ke hari berikutnya atau dibatalkan sesuai kesepakatan.',
      faq3Q: 'Apakah alat snorkeling & jaket pelampung sudah termasuk?',
      faq3A: 'Ya! Semua paket menyediakan jaket pelampung (dewasa & anak). Paket snorkeling & swim sudah termasuk masker, snorkel, dan fins.',
      faq4Q: 'Apakah anak-anak atau yang tidak bisa berenang boleh ikut?',
      faq4A: 'Tentu! Tur menonton lumba-lumba & sunset sangat ramah keluarga. Bagi pemula yang ingin berenang/snorkeling, kapten menyediakan pelampung & panduan ekstra.',
      faq5Q: 'Bagaimana sistem pembayaran & DP?',
      faq5A: 'Tersedia pembayaran tunai di lokasi (Cash IDR), Transfer Bank, QRIS, maupun Wise/PayPal untuk tamu mancanegara. Detail pembayaran dikonfirmasi setelah Anda menerima kode booking.',
      quoteText: 'Tanya Harga via WA',
      lblWaPhone: 'WhatsApp / Telepon',
      btnLinktree: '🔗 Linktree Resmi',
      footerSyncNote: 'Siap terhubung ke Google Sheets • Calendar • Gmail • Drive',
      phName: 'Contoh: Made Wijaya / Sarah Miller',
      phWhatsapp: 'Contoh: 081234567890 / +61412345678',
      phEmail: 'nama@email.com',
      phHotel: 'Contoh: Sunari Beach Resort Lovina, Kamar 204',
      phNotes: 'Contoh: vegetarian untuk sarapan, butuh pelampung ukuran anak, bawa obat mabuk laut pribadi, permintaan surprise ulang tahun...'
    },
    en: {
      navPackages: 'Packages',
      navBooking: 'Book Now',
      navTips: 'Tour Tips',
      navLocation: 'Location & FAQ',
      navAdmin: 'Booking Data',
      heroEyebrow: '🐬 Lovina, North Bali • 5+ Years Experience',
      heroTitle: 'Experience a Magical Dawn with <span>Lovina Dolphins</span>',
      heroSubtitle: 'Traditional Balinese jukung boat tours for sunrise dolphin watching, swimming with dolphins, coral reef snorkeling, sunset bioluminescent plankton, and fun fishing in calm North Bali waters.',
      heroCtaBook: 'Book Your Tour',
      heroCtaPackages: 'View Packages',
      trust1Title: 'Traditional Jukung',
      trust1Sub: 'Local captain & life jackets included',
      trust2Title: 'Responsible Tourism',
      trust2Sub: '5+ years operating in Lovina',
      trust3Title: 'Fast Confirmation',
      trust3Sub: 'Receipt, WhatsApp & Google Calendar',
      trust4Title: 'Beachfront Breakfast',
      trust4Sub: "Optional Warung C'A Lovina set",
      pkgKicker: 'Our Packages',
      pkgTitle: 'Choose Your Lovina Sea Adventure',
      pkgSubtitle: 'Every tour is available as a Private Boat or Sharing Boat. Special group rates and seasonal offers are confirmed via WhatsApp after booking.',
      pkgFromPrivate: 'Starting from (Private)',
      pkgSelectBtn: 'Select Package',
      pkgSelectedBtn: '✓ Selected',
      pkgPopular: '★ Most Popular',
      pkgHours: 'hrs',
      bookKicker: 'Online Reservation',
      bookTitle: 'Complete Booking Form',
      bookSubtitle: 'Fill in your trip details below. Your reservation receives a unique booking code and syncs cleanly with Google Sheets, Calendar & Gmail.',
      step1Title: 'Package, Boat Type & Schedule',
      step2Title: 'Number of Guests',
      step3Title: 'Guest Details & Pickup',
      step4Title: 'Optional Add-ons',
      step5Title: 'Special Notes & Payment Method',
      lblPackage: 'Tour Package',
      lblBoatType: 'Boat Type',
      boatPrivateTitle: '⛵ Private Boat',
      boatPrivateDesc: 'Exclusive boat for your group (flexible & comfortable)',
      boatSharingTitle: '👥 Sharing Boat',
      boatSharingDesc: 'Shared with other guests (budget-friendly per person)',
      lblDate: 'Tour Date',
      lblTime: 'Departure Time',
      hintArrive: 'Please arrive 15 minutes before departure',
      lblAdults: 'Adults',
      lblAdultsSub: '11+ years',
      lblChildren: 'Children',
      lblChildrenSub: '3–10 years',
      lblInfants: 'Infants',
      lblInfantsSub: '< 3 yrs (Free)',
      lblName: 'Full Name',
      lblWhatsapp: 'WhatsApp Number',
      lblEmail: 'Email (for confirmation receipt)',
      lblCountry: 'City / Country',
      lblTourLang: 'Guide Language',
      lblPickup: 'Arrival / Pickup Method',
      optMeetingPoint: 'Direct Meeting Point (Celuk Agung Beach)',
      optHotelPickup: 'Hotel / Villa Pickup',
      lblHotel: 'Hotel / Villa Name & Address / Google Maps Link',
      lblSwim: 'Swimming Ability',
      swimGood: 'Confident Swimmer',
      swimBeginner: 'Beginner (Needs Vest)',
      swimNone: 'Non-swimmer',
      lblPayment: 'Preferred Payment',
      lblSource: 'How did you find us?',
      lblNotes: 'Notes / Allergies / Medical Needs',
      consentText: 'I understand tour departure depends on weather and sea safety conditions, and agree to be contacted by Camplung Asri Lovina Dolphin Tour via WhatsApp/Email.',
      btnSubmit: '🐬 Confirm & Create Booking',
      sumTitle: 'Booking Summary',
      sumPackage: 'Package',
      sumSchedule: 'Schedule',
      sumDuration: 'Duration',
      sumPax: 'Guests',
      sumBoats: 'Boats',
      sumAddons: 'Add-ons',
      sumBaseCost: 'Package Cost',
      sumAddonCost: 'Add-ons Cost',
      sumTotalLabel: 'Estimated Total',
      sumNote: '* Initial estimate with no hidden fees. Final rate & special group pricing confirmed via WhatsApp.',
      tipsKicker: '4 Essential Tips',
      tipsTitle: 'Responsible Dolphin Watching Guide',
      tipsSubtitle: 'Adapted from @camplungasrilovina_dolphintour official guide for a safe, memorable, and wildlife-friendly ocean experience.',
      tip1Title: 'Choose a Trusted Operator',
      tip1Desc: 'Pick an experienced local captain committed to safety and ethical dolphin watching practices without chasing wildlife.',
      tip2Title: 'Opt for Morning Hours',
      tip2Desc: 'Choose sunrise departures (05:30–06:00 WITA) when the sea is calmest and wild dolphins are most active.',
      tip3Title: 'Bring a Zoom Camera',
      tip3Desc: 'Pack a camera or phone with zoom capabilities to capture stunning photos without disturbing the dolphins.',
      tip4Title: 'Pack Personal Medication',
      tip4Desc: 'Bring personal meds such as paracetamol, stomach remedies, or motion sickness tablets just in case.',
      locKicker: 'Meeting Point & Contact',
      locTitle: 'Celuk Agung Beach, Lovina',
      btnOpenMaps: '📍 Open in Google Maps',
      faqTitle: 'Frequently Asked Questions',
      faq1Q: 'Are dolphin sightings guaranteed in Lovina?',
      faq1A: 'Dolphins live freely in the wild here. Sighting rates during calm morning tours are very high (~85–95% on good weather days), though always subject to nature.',
      faq2Q: 'What happens in bad weather or heavy rain?',
      faq2A: 'Guest safety comes first. If our captain determines sea conditions are unsafe, we will happily reschedule your trip or discuss cancellation options.',
      faq3Q: 'Are snorkeling gear and life jackets included?',
      faq3A: 'Yes! Life jackets (adult & child sizes) are provided on every boat. Snorkeling & swim tours include mask, snorkel, and fins.',
      faq4Q: 'Can children or non-swimmers join?',
      faq4A: 'Absolutely! Sunrise dolphin watching and sunset tours are very family-friendly. Extra flotation support is provided for beginners wishing to swim.',
      faq5Q: 'How does payment work?',
      faq5A: 'We accept Cash (IDR) on arrival, Bank Transfer, QRIS, and Wise/PayPal for international guests. Exact instructions follow your booking confirmation.',
      quoteText: 'Quote via WA',
      lblWaPhone: 'WhatsApp / Phone',
      btnLinktree: '🔗 Official Linktree',
      footerSyncNote: 'Ready to sync with Google Sheets • Calendar • Gmail • Drive',
      phName: 'e.g., Sarah Miller / Made Wijaya',
      phWhatsapp: 'e.g., +61412345678 / 081234567890',
      phEmail: 'your@email.com',
      phHotel: 'e.g., Sunari Beach Resort Lovina, Room 204',
      phNotes: 'e.g., vegetarian breakfast, child life jacket, personal motion sickness meds, birthday surprise...'
    }
  };

  // Helper: DOM & escape
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.id[key] || key;
  }

  function formatMoney(idrAmount) {
    const val = Number(idrAmount || 0);
    if (state.currency === 'USD') {
      const usd = val / (CFG.ui.usdExchangeRate || 16200);
      return '$' + usd.toFixed(usd >= 100 ? 0 : 1) + ' USD';
    }
    return 'Rp ' + val.toLocaleString('id-ID');
  }

  function formatIdr(idrAmount) {
    return 'Rp ' + Number(idrAmount || 0).toLocaleString('id-ID');
  }

  function getPackage(id) {
    return CFG.packages.find((p) => p.id === id) || CFG.packages[0];
  }

  function getTomorrowIso() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function nowWitaString() {
    try {
      const fmt = new Intl.DateTimeFormat('sv-SE', {
        timeZone: CFG.brand.timezone || 'Asia/Makassar',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      return fmt.format(new Date()).replace('T', ' ');
    } catch (_) {
      return new Date().toISOString().slice(0, 19).replace('T', ' ');
    }
  }

  function generateBookingId(tourDate) {
    const cleanDate = (tourDate || getTomorrowIso()).replace(/-/g, '');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
    return `CAL-${cleanDate}-${rand}`;
  }

  function normalizePhone(raw) {
    const digits = String(raw || '').replace(/[^\d]/g, '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    return digits;
  }

  // Storage
  function loadBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBookings() {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(state.bookings));
    updateNavBadge();
  }

  function loadSyncConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_SYNC) || '{}');
      return {
        appsScriptUrl: (saved.appsScriptUrl || CFG.googleSync.appsScriptUrl || '').trim(),
        apiToken: (saved.apiToken || CFG.googleSync.apiToken || '').trim()
      };
    } catch (_) {
      return {
        appsScriptUrl: CFG.googleSync.appsScriptUrl || '',
        apiToken: CFG.googleSync.apiToken || ''
      };
    }
  }

  function saveSyncConfig() {
    localStorage.setItem(STORAGE_KEY_SYNC, JSON.stringify(state.syncConfig));
  }

  // Toast
  function toast(msg, type = 'info') {
    const wrap = $('#toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  // Pricing Calculator
  function calcEstimate(pkg, boatType, adults, children, addonIds) {
    const payingPax = Math.max(1, adults + children);
    let boats = 1;
    let baseCost = 0;

    if (boatType === 'Private') {
      boats = Math.max(1, Math.ceil(payingPax / (pkg.maxPerBoat || 5)));
      // Each boat covers up to 2 pax at base price; extra adults/children charged per person
      const includedPax = boats * 2;
      const extraTotal = Math.max(0, payingPax - includedPax);
      const extraChildren = Math.min(children, extraTotal);
      const extraAdults = Math.max(0, extraTotal - extraChildren);
      baseCost = boats * pkg.privateBasePrice + extraAdults * pkg.privateExtraAdult + extraChildren * pkg.privateExtraChild;
    } else {
      boats = 1;
      baseCost = adults * pkg.sharingAdultPrice + children * pkg.sharingChildPrice;
    }

    let addonCost = 0;
    const selectedAddonObjects = (addonIds || [])
      .map((id) => CFG.addons.find((a) => a.id === id))
      .filter(Boolean);

    selectedAddonObjects.forEach((a) => {
      if (a.pricingType === 'per_pax') {
        addonCost += a.price * payingPax;
      } else if (a.pricingType === 'per_trip') {
        addonCost += a.price * (a.id === 'gopro' ? 1 : boats);
      }
    });

    return {
      boats,
      baseCost,
      addonCost,
      total: baseCost + addonCost,
      selectedAddonObjects
    };
  }

  // Rendering: Static i18n
  function applyLanguage() {
    document.documentElement.lang = state.lang;
    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });
    $$('[data-lang]').forEach((btn) => btn.classList.toggle('active', btn.dataset.lang === state.lang));
    $$('[data-curr]').forEach((btn) => btn.classList.toggle('active', btn.dataset.curr === state.currency));

    renderPackages();
    populateSelects();
    renderAddons();
    updateSummary();
    updateSyncIndicators();
  }

  function renderPackages() {
    const grid = $('#packages-grid');
    grid.innerHTML = CFG.packages.map((pkg) => {
      const isSelected = pkg.id === state.selectedPackageId;
      const inclusionsHtml = (pkg.inclusions[state.lang] || pkg.inclusions.id)
        .map((item) => `<li>${esc(item)}</li>`)
        .join('');
      return `
        <article class="pkg-card ${isSelected ? 'selected' : ''}" data-pkg-id="${esc(pkg.id)}">
          <div class="pkg-media">
            <img src="${esc(pkg.image)}" alt="${esc(pkg.title[state.lang])}" loading="lazy" />
            <div class="pkg-badges">
              <span class="chip chip-dark">⏱ ${pkg.durationHours} ${esc(t('pkgHours'))} • ${esc(pkg.defaultTime)}</span>
              ${pkg.popular ? `<span class="chip chip-popular">${esc(t('pkgPopular'))}</span>` : ''}
            </div>
          </div>
          <div class="pkg-body">
            <h3>${esc(pkg.title[state.lang])}</h3>
            <p class="pkg-desc">${esc(pkg.subtitle[state.lang])}</p>
            <ul class="pkg-inclusions">${inclusionsHtml}</ul>
            <div class="pkg-footer">
              <div class="pkg-price">
                <small>${esc(t('pkgFromPrivate'))}</small>
                <strong>${CFG.ui.showEstimatedPrices ? esc(formatMoney(pkg.privateBasePrice)) : esc(t('quoteText'))}</strong>
              </div>
              <button type="button" class="btn ${isSelected ? 'btn-sun' : 'btn-primary'} btn-sm" data-select-pkg="${esc(pkg.id)}">
                ${esc(isSelected ? t('pkgSelectedBtn') : t('pkgSelectBtn'))}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    $$('[data-select-pkg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedPackageId = btn.dataset.selectPkg;
        $('#f-package').value = state.selectedPackageId;
        updateTimeOptions();
        renderPackages();
        updateSummary();
        $('#booking-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function populateSelects() {
    const pkgSel = $('#f-package');
    const prevPkg = pkgSel.value || state.selectedPackageId;
    pkgSel.innerHTML = CFG.packages
      .map((p) => `<option value="${esc(p.id)}">${esc(p.title[state.lang])} (${p.durationHours} ${t('pkgHours')})</option>`)
      .join('');
    pkgSel.value = CFG.packages.some((p) => p.id === prevPkg) ? prevPkg : state.selectedPackageId;

    const paySel = $('#f-payment');
    const prevPay = paySel.value;
    paySel.innerHTML = CFG.paymentMethods
      .map((m) => `<option value="${esc(m.id)}">${esc(m.label[state.lang])}</option>`)
      .join('');
    if (prevPay) paySel.value = prevPay;

    const srcSel = $('#f-source');
    const prevSrc = srcSel.value;
    srcSel.innerHTML = CFG.sources
      .map((s) => `<option value="${esc(s.id)}">${esc(s.label[state.lang])}</option>`)
      .join('');
    if (prevSrc) srcSel.value = prevSrc;

    // Admin filter & manual modal selects
    const adminPkgFilter = $('#admin-filter-package');
    const prevFilter = adminPkgFilter.value;
    adminPkgFilter.innerHTML = `<option value="">Semua Paket</option>` +
      CFG.packages.map((p) => `<option value="${esc(p.id)}">${esc(p.title.id)}</option>`).join('');
    adminPkgFilter.value = prevFilter;

    $('#m-package').innerHTML = CFG.packages
      .map((p) => `<option value="${esc(p.id)}">${esc(p.title.id)}</option>`)
      .join('');
    $('#m-payment').innerHTML = CFG.paymentMethods
      .map((m) => `<option value="${esc(m.id)}">${esc(m.label.id)}</option>`)
      .join('');

    updateTimeOptions();
  }

  function updateTimeOptions() {
    const pkg = getPackage($('#f-package').value || state.selectedPackageId);
    const timeSel = $('#f-time');
    const prev = timeSel.value;
    timeSel.innerHTML = pkg.timeOptions.map((slot) => `<option value="${esc(slot)}">${esc(slot)}</option>`).join('');
    timeSel.value = pkg.timeOptions.includes(prev) ? prev : pkg.defaultTime;
  }

  function renderAddons() {
    const checked = $$('#addons-grid input:checked').map((i) => i.value);
    const grid = $('#addons-grid');
    grid.innerHTML = CFG.addons.map((a) => {
      const isChecked = checked.includes(a.id);
      let priceLabel = state.lang === 'en' ? 'Custom quote via WA' : 'Harga khusus via WA';
      if (a.pricingType === 'per_pax') {
        priceLabel = `+ ${formatMoney(a.price)} / pax`;
      } else if (a.pricingType === 'per_trip') {
        priceLabel = `+ ${formatMoney(a.price)} / ${state.lang === 'en' ? 'trip' : 'grup'}`;
      }
      return `
        <label class="addon-card ${isChecked ? 'selected' : ''}">
          <input type="checkbox" name="addons" value="${esc(a.id)}" ${isChecked ? 'checked' : ''} />
          <div class="addon-info">
            <strong>${esc(a.title[state.lang])}</strong>
            <span>${esc(a.desc[state.lang])}</span>
            <div class="addon-price">${esc(priceLabel)}</div>
          </div>
        </label>
      `;
    }).join('');

    $$('#addons-grid input[type="checkbox"]').forEach((chk) => {
      chk.addEventListener('change', () => {
        chk.closest('.addon-card').classList.toggle('selected', chk.checked);
        updateSummary();
      });
    });
  }

  function getSelectedBoatType() {
    const r = $('input[name="boatType"]:checked');
    return r ? r.value : 'Private';
  }

  function getSelectedAddonIds() {
    return $$('#addons-grid input:checked').map((i) => i.value);
  }

  function updateSummary() {
    const pkg = getPackage($('#f-package').value || state.selectedPackageId);
    const boatType = getSelectedBoatType();
    const adults = Math.max(1, Number($('#f-adults').value || 1));
    const children = Math.max(0, Number($('#f-children').value || 0));
    const infants = Math.max(0, Number($('#f-infants').value || 0));
    const dateVal = $('#f-date').value || '-';
    const timeVal = $('#f-time').value || pkg.defaultTime;
    const addonIds = getSelectedAddonIds();

    const est = calcEstimate(pkg, boatType, adults, children, addonIds);

    $('#sum-boat-chip').textContent = boatType;
    $('#sum-package').textContent = pkg.title[state.lang];
    $('#sum-schedule').textContent = `${dateVal} • ${timeVal}`;
    $('#sum-duration').textContent = `${pkg.durationHours} ${t('pkgHours')}`;

    const paxParts = [];
    if (adults) paxParts.push(`${adults} ${state.lang === 'en' ? 'Adult' : 'Dewasa'}`);
    if (children) paxParts.push(`${children} ${state.lang === 'en' ? 'Child' : 'Anak'}`);
    if (infants) paxParts.push(`${infants} ${state.lang === 'en' ? 'Infant' : 'Bayi'}`);
    $('#sum-pax').textContent = paxParts.join(', ');
    $('#sum-boats').textContent = `${est.boats} Jukung (${boatType})`;
    $('#sum-addons').textContent = est.selectedAddonObjects.length
      ? est.selectedAddonObjects.map((a) => a.title[state.lang].split('(')[0].trim()).join(', ')
      : '-';

    $('#sum-base-cost').textContent = formatMoney(est.baseCost);
    $('#sum-addon-cost').textContent = formatMoney(est.addonCost);
    $('#sum-total').textContent = formatMoney(est.total);

    const capHint = $('#boat-capacity-hint');
    if (boatType === 'Private') {
      capHint.textContent = state.lang === 'en'
        ? `Max ${pkg.maxPerBoat} guests per private jukung. Current group requires ${est.boats} boat(s).`
        : `Kapasitas maks ${pkg.maxPerBoat} peserta per perahu private. Rombongan Anda memerlukan ${est.boats} perahu.`;
    } else {
      capHint.textContent = state.lang === 'en'
        ? 'Sharing boat rate is calculated per guest (infants < 3 yrs free).'
        : 'Tarif sharing boat dihitung per peserta (bayi < 3 tahun gratis).';
    }
  }

  function updateNavBadge() {
    $('#nav-booking-count').textContent = state.bookings.length;
  }

  function updateSyncIndicators() {
    const hasUrl = Boolean(state.syncConfig.appsScriptUrl);
    const customerBox = $('#customer-sync-status');
    const adminLabel = $('#sync-connection-label');

    if (hasUrl && state.syncMeta.connected) {
      customerBox.innerHTML = `<span class="dot dot-green"></span><span>${state.lang === 'en' ? 'Connected to Google Sheets & Calendar' : 'Terhubung ke Google Sheets & Workspace'}</span>`;
      adminLabel.textContent = '✅ Terhubung ke Google Apps Script Web App — data otomatis tersinkron ke Google Sheets.';
    } else if (hasUrl) {
      customerBox.innerHTML = `<span class="dot dot-amber"></span><span>${state.lang === 'en' ? 'Google Sync URL configured' : 'URL Apps Script terpasang (klik Uji Koneksi di Admin)'}</span>`;
      adminLabel.textContent = 'URL Apps Script sudah terisi. Klik "Simpan & Uji Koneksi" untuk memastikan izin akses aktif.';
    } else {
      customerBox.innerHTML = `<span class="dot dot-amber"></span><span>${state.lang === 'en' ? 'Local mode (ready for Google Sheets sync)' : 'Mode Lokal (Siap disambungkan ke Google Sheets)'}</span>`;
      adminLabel.textContent = 'Belum terhubung ke Google Sheets — data tersimpan sementara di browser lokal.';
    }

    const setChip = (name, active) => {
      const el = $(`[data-gchip="${name}"]`);
      if (el) el.classList.toggle('connected', Boolean(active));
    };
    setChip('sheet', hasUrl && state.syncMeta.connected);
    setChip('calendar', hasUrl && state.syncMeta.connected && state.syncMeta.calendarEnabled);
    setChip('gmail', hasUrl && state.syncMeta.connected && state.syncMeta.emailGuestEnabled);
    setChip('drive', hasUrl && state.syncMeta.connected && state.syncMeta.driveReceiptEnabled);
  }

  // Google Apps Script API Calls
  // Note: Content-Type 'text/plain;charset=utf-8' avoids CORS preflight OPTIONS errors on Google Apps Script.
  async function callAppsScriptPost(payload) {
    if (!state.syncConfig.appsScriptUrl) {
      return { ok: false, skipped: true };
    }
    const body = JSON.stringify({
      ...payload,
      token: state.syncConfig.apiToken || ''
    });
    const resp = await fetch(state.syncConfig.appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body
    });
    return await resp.json();
  }

  async function callAppsScriptGet(action) {
    if (!state.syncConfig.appsScriptUrl) {
      return { ok: false, skipped: true };
    }
    const sep = state.syncConfig.appsScriptUrl.includes('?') ? '&' : '?';
    const tokenPart = state.syncConfig.apiToken ? `&token=${encodeURIComponent(state.syncConfig.apiToken)}` : '';
    const resp = await fetch(`${state.syncConfig.appsScriptUrl}${sep}action=${encodeURIComponent(action)}${tokenPart}`);
    return await resp.json();
  }

  async function syncSingleBooking(booking, action = 'createBooking') {
    if (!state.syncConfig.appsScriptUrl) {
      booking.sheetSyncStatus = 'pending';
      return false;
    }
    try {
      const res = await callAppsScriptPost({ action, booking });
      if (res && res.ok) {
        booking.sheetSyncStatus = 'synced';
        if (res.result) {
          if (res.result.calendarEventId) booking.calendarEventId = res.result.calendarEventId;
          if (res.result.emailSent) booking.emailSent = res.result.emailSent;
          if (res.result.driveReceiptUrl) booking.driveReceiptUrl = res.result.driveReceiptUrl;
        }
        state.syncMeta.connected = true;
        updateSyncIndicators();
        return true;
      }
      booking.sheetSyncStatus = 'error';
      return false;
    } catch (_) {
      booking.sheetSyncStatus = 'error';
      return false;
    }
  }

  async function testGoogleConnection() {
    const url = $('#cfg-script-url').value.trim();
    const token = $('#cfg-script-token').value.trim();
    state.syncConfig = { appsScriptUrl: url, apiToken: token };
    saveSyncConfig();

    if (!url) {
      state.syncMeta.connected = false;
      updateSyncIndicators();
      toast('URL dikosongkan. Kembali ke mode lokal.', 'warning');
      return;
    }

    const btn = $('#save-test-sync-btn');
    btn.disabled = true;
    btn.textContent = 'Menguji...';
    try {
      const res = await callAppsScriptGet('ping');
      if (res && res.ok) {
        state.syncMeta = {
          connected: true,
          calendarEnabled: Boolean(res.calendarEnabled),
          emailGuestEnabled: Boolean(res.emailGuestEnabled),
          driveReceiptEnabled: Boolean(res.driveReceiptEnabled)
        };
        toast('Berhasil terhubung ke Google Sheets & Apps Script!', 'success');
      } else {
        state.syncMeta.connected = false;
        toast('Gagal: ' + (res?.error || 'Respons tidak valid'), 'error');
      }
    } catch (err) {
      state.syncMeta.connected = false;
      toast('Tidak dapat terhubung. Pastikan deployment Web App diset "Anyone".', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Simpan & Uji Koneksi';
      updateSyncIndicators();
    }
  }

  async function pullFromSheet() {
    if (!state.syncConfig.appsScriptUrl) {
      toast('Isi URL Google Apps Script terlebih dahulu.', 'warning');
      return;
    }
    const btn = $('#pull-sheet-btn');
    btn.disabled = true;
    btn.textContent = 'Menarik...';
    try {
      const res = await callAppsScriptGet('list');
      if (res && res.ok && Array.isArray(res.bookings)) {
        state.bookings = res.bookings;
        saveBookings();
        state.syncMeta.connected = true;
        renderAdmin();
        updateSyncIndicators();
        toast(`Berhasil memuat ${res.bookings.length} data dari Google Sheets.`, 'success');
      } else {
        toast('Gagal memuat data: ' + (res?.error || 'Unknown error'), 'error');
      }
    } catch (_) {
      toast('Gagal menghubungi Google Sheets.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '⬇ Tarik dari Sheet';
    }
  }

  async function batchSyncToSheet() {
    if (!state.syncConfig.appsScriptUrl) {
      toast('Isi URL Google Apps Script terlebih dahulu.', 'warning');
      return;
    }
    if (!state.bookings.length) {
      toast('Tidak ada booking untuk disinkronkan.', 'warning');
      return;
    }
    const btn = $('#batch-sync-btn');
    btn.disabled = true;
    btn.textContent = 'Menyinkronkan...';
    try {
      const res = await callAppsScriptPost({ action: 'batchSync', bookings: state.bookings });
      if (res && res.ok) {
        const resultMap = new Map((res.results || []).map((r) => [r.bookingId, r]));
        state.bookings.forEach((b) => {
          b.sheetSyncStatus = 'synced';
          const info = resultMap.get(b.bookingId);
          if (info) {
            if (info.calendarEventId) b.calendarEventId = info.calendarEventId;
            if (info.emailSent) b.emailSent = info.emailSent;
            if (info.driveReceiptUrl) b.driveReceiptUrl = info.driveReceiptUrl;
          }
        });
        saveBookings();
        state.syncMeta.connected = true;
        renderAdmin();
        updateSyncIndicators();
        toast(`Berhasil sinkron ${res.count} booking ke Google Sheets!`, 'success');
      } else {
        toast('Gagal sinkron: ' + (res?.error || 'Error'), 'error');
      }
    } catch (_) {
      toast('Gagal terhubung ke Apps Script Web App.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '⬆ Sinkronkan Semua ke Sheet';
    }
  }

  // WhatsApp & Google Calendar Links
  function buildWhatsAppUrl(booking, toGuest = false) {
    const target = toGuest ? normalizePhone(booking.whatsapp) : CFG.brand.whatsappNumber;
    const addonsText = Array.isArray(booking.addons) && booking.addons.length ? booking.addons.join(', ') : '-';
    const isEn = booking.language === 'en';
    const text = isEn
      ? [
          `Hello ${toGuest ? booking.customerName : CFG.brand.fullName}! 🐬`,
          ``,
          `Booking ID: *${booking.bookingId}*`,
          `Package: ${booking.packageName} (${booking.boatType})`,
          `Date: ${booking.tourDate} • ${booking.timeSlot}`,
          `Guests: ${booking.totalPax} pax (${booking.adults} Adults, ${booking.children} Child, ${booking.infants} Infant)`,
          `Name: ${booking.customerName}`,
          `WhatsApp: ${booking.whatsapp}`,
          `Pickup: ${booking.pickupType}${booking.hotelName ? ' — ' + booking.hotelName : ''}`,
          `Add-ons: ${addonsText}`,
          `Est. Total: ${formatIdr(booking.estimatedTotal)}`,
          booking.dietaryOrNotes ? `Notes: ${booking.dietaryOrNotes}` : '',
          ``,
          toGuest
            ? `Your booking status is currently: *${booking.status}*. Please let us know if you need any assistance!`
            : `Please confirm availability and payment details. Thank you!`
        ].filter(Boolean).join('\n')
      : [
          `Halo ${toGuest ? booking.customerName : CFG.brand.fullName}! 🐬`,
          ``,
          `Kode Booking: *${booking.bookingId}*`,
          `Paket: ${booking.packageName} (${booking.boatType})`,
          `Jadwal: ${booking.tourDate} • ${booking.timeSlot}`,
          `Peserta: ${booking.totalPax} pax (${booking.adults} Dewasa, ${booking.children} Anak, ${booking.infants} Bayi)`,
          `Nama: ${booking.customerName}`,
          `WhatsApp: ${booking.whatsapp}`,
          `Penjemputan: ${booking.pickupType}${booking.hotelName ? ' — ' + booking.hotelName : ''}`,
          `Add-ons: ${addonsText}`,
          `Estimasi Total: ${formatIdr(booking.estimatedTotal)}`,
          booking.dietaryOrNotes ? `Catatan: ${booking.dietaryOrNotes}` : '',
          ``,
          toGuest
            ? `Status pemesanan Anda saat ini: *${booking.status}*. Mohon kabari jika ada pertanyaan ya!`
            : `Mohon konfirmasi ketersediaan perahu & detail pembayaran. Terima kasih!`
        ].filter(Boolean).join('\n');

    return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
  }

  function buildGoogleCalendarUrl(booking) {
    const timeMatch = String(booking.timeSlot || '05:30').match(/(\d{1,2}):(\d{2})/);
    const hh = timeMatch ? Number(timeMatch[1]) : 5;
    const mm = timeMatch ? Number(timeMatch[2]) : 30;
    const dParts = String(booking.tourDate || getTomorrowIso()).split('-').map(Number);
    // WITA = UTC+8 -> convert start time to UTC for universal Google Calendar rendering
    const startUtc = new Date(Date.UTC(dParts[0], dParts[1] - 1, dParts[2], hh - 8, mm, 0));
    const endUtc = new Date(startUtc.getTime() + Number(booking.durationHours || 3) * 3600000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `🐬 ${booking.packageName} — Camplung Asri Lovina (${booking.bookingId})`,
      dates: `${fmt(startUtc)}/${fmt(endUtc)}`,
      location: booking.pickupType === 'Hotel Pickup' && booking.hotelName ? booking.hotelName : CFG.brand.address,
      details: `Booking ID: ${booking.bookingId}\nTipe: ${booking.boatType} (${booking.totalPax} pax)\nWhatsApp: ${CFG.brand.whatsappDisplay}\nMeeting Point: ${CFG.brand.meetingPointName}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  // Booking Submission
  async function handleBookingSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const pickupType = $('#f-pickup').value;
    const hotelName = $('#f-hotel').value.trim();
    if (pickupType === 'Hotel Pickup' && !hotelName) {
      toast(state.lang === 'en' ? 'Please enter your hotel/villa name.' : 'Mohon isi nama hotel/villa untuk penjemputan.', 'warning');
      $('#f-hotel').focus();
      return;
    }

    const pkg = getPackage($('#f-package').value);
    const boatType = getSelectedBoatType();
    const adults = Math.max(1, Number($('#f-adults').value || 1));
    const children = Math.max(0, Number($('#f-children').value || 0));
    const infants = Math.max(0, Number($('#f-infants').value || 0));
    const addonIds = getSelectedAddonIds();
    const est = calcEstimate(pkg, boatType, adults, children, addonIds);
    const payObj = CFG.paymentMethods.find((m) => m.id === $('#f-payment').value);

    const booking = {
      bookingId: generateBookingId($('#f-date').value),
      createdAt: nowWitaString(),
      status: 'Baru',
      tourDate: $('#f-date').value,
      timeSlot: $('#f-time').value,
      packageId: pkg.id,
      packageName: pkg.title.id,
      durationHours: pkg.durationHours,
      boatType,
      adults,
      children,
      infants,
      totalPax: adults + children + infants,
      customerName: $('#f-name').value.trim(),
      whatsapp: $('#f-wa').value.trim(),
      email: $('#f-email').value.trim(),
      country: $('#f-country').value.trim() || 'Indonesia',
      language: $('#f-tour-lang').value || state.lang,
      pickupType,
      hotelName: pickupType === 'Hotel Pickup' ? hotelName : '',
      addons: est.selectedAddonObjects.map((a) => a.title.id),
      swimmingLevel: $('#f-swim').value,
      dietaryOrNotes: $('#f-notes').value.trim(),
      paymentMethod: payObj ? payObj.label.id : $('#f-payment').value,
      paymentStatus: 'Belum Bayar',
      currency: state.currency,
      estimatedTotal: est.total,
      source: $('#f-source').value,
      calendarEventId: '',
      emailSent: 'Tidak',
      driveReceiptUrl: '',
      sheetSyncStatus: 'pending'
    };

    const btn = $('#submit-booking-btn');
    btn.disabled = true;
    btn.textContent = state.lang === 'en' ? 'Saving booking...' : 'Menyimpan pemesanan...';

    const synced = await syncSingleBooking(booking, 'createBooking');
    state.bookings.unshift(booking);
    saveBookings();
    state.lastCreatedBooking = booking;

    btn.disabled = false;
    btn.innerHTML = `<span data-i18n="btnSubmit">${esc(t('btnSubmit'))}</span>`;

    showConfirmationModal(booking, synced);
    form.reset();
    $('#f-date').value = getTomorrowIso();
    $('#f-package').value = state.selectedPackageId;
    $('#f-adults').value = 2;
    $('#f-children').value = 0;
    $('#f-infants').value = 0;
    $('#hotel-field-wrap').style.display = 'none';
    $$('#boat-type-group .radio-card').forEach((c, i) => {
      c.classList.toggle('selected', i === 0);
      c.querySelector('input').checked = i === 0;
    });
    renderAddons();
    updateTimeOptions();
    updateSummary();
  }

  function showConfirmationModal(b, synced) {
    const isEn = state.lang === 'en';
    const syncNote = synced
      ? `<span class="status-pill status-Terkonfirmasi">✅ ${isEn ? 'Synced to Google Sheets' : 'Tersinkron ke Google Sheets'}</span>`
      : `<span class="status-pill status-Menunggu">💾 ${isEn ? 'Saved locally (ready to sync)' : 'Tersimpan di browser (siap disinkron ke Sheet)'}</span>`;

    $('#confirm-title').textContent = isEn ? '🎉 Booking Created Successfully!' : '🎉 Pemesanan Berhasil Dibuat!';
    $('#confirm-modal-body').innerHTML = `
      <div class="booking-code-banner">
        <span>${isEn ? 'Your Booking Code' : 'Kode Booking Anda'}</span>
        <strong>${esc(b.bookingId)}</strong>
        <div style="margin-top:0.45rem;">${syncNote}</div>
      </div>
      <table class="receipt-table">
        <tr><td>${isEn ? 'Guest Name' : 'Nama Pemesan'}</td><td><strong>${esc(b.customerName)}</strong></td></tr>
        <tr><td>${isEn ? 'Package' : 'Paket Tur'}</td><td>${esc(b.packageName)} (${esc(b.boatType)})</td></tr>
        <tr><td>${isEn ? 'Schedule' : 'Jadwal'}</td><td>${esc(b.tourDate)} • ${esc(b.timeSlot)}</td></tr>
        <tr><td>${isEn ? 'Guests' : 'Peserta'}</td><td>${b.totalPax} pax (${b.adults}D / ${b.children}A / ${b.infants}B)</td></tr>
        <tr><td>${isEn ? 'Pickup / Meeting' : 'Kedatangan'}</td><td>${esc(b.pickupType)}${b.hotelName ? ' — ' + esc(b.hotelName) : ''}</td></tr>
        <tr><td>Add-ons</td><td>${esc(b.addons.length ? b.addons.join(', ') : '-')}</td></tr>
        <tr><td>${isEn ? 'Payment' : 'Pembayaran'}</td><td>${esc(b.paymentMethod)}</td></tr>
        <tr><td>${isEn ? 'Estimated Total' : 'Estimasi Total'}</td><td><strong style="color:var(--navy-900);font-size:1.05rem;">${esc(formatMoney(b.estimatedTotal))}</strong></td></tr>
      </table>
      <div class="receipt-actions-grid">
        <a class="btn btn-whatsapp" href="${esc(buildWhatsAppUrl(b, false))}" target="_blank" rel="noopener">
          💬 ${isEn ? 'Send via WhatsApp' : 'Kirim ke WhatsApp Admin'}
        </a>
        <a class="btn btn-outline" href="${esc(buildGoogleCalendarUrl(b))}" target="_blank" rel="noopener">
          📅 ${isEn ? 'Add to Google Calendar' : 'Tambah ke Google Calendar'}
        </a>
        <button type="button" class="btn btn-outline" onclick="window.print()">
          🖨 ${isEn ? 'Print / Save PDF' : 'Cetak / Simpan PDF'}
        </button>
        <a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CFG.brand.mapsQuery)}" target="_blank" rel="noopener">
          📍 ${isEn ? 'Meeting Point Map' : 'Peta Meeting Point'}
        </a>
      </div>
    `;
    openModal('modal-confirm');
  }

  // Admin Dashboard
  function renderAdmin() {
    $('#cfg-script-url').value = state.syncConfig.appsScriptUrl || '';
    $('#cfg-script-token').value = state.syncConfig.apiToken || '';

    const active = state.bookings.filter((b) => b.status !== 'Dibatalkan');
    const pendingCount = state.bookings.filter((b) => b.status === 'Baru' || b.status === 'Menunggu DP').length;
    const confirmedCount = state.bookings.filter((b) => b.status === 'Terkonfirmasi' || b.status === 'Selesai').length;
    const totalPax = active.reduce((acc, b) => acc + Number(b.totalPax || 0), 0);
    const totalRev = active.reduce((acc, b) => acc + Number(b.estimatedTotal || 0), 0);

    $('#kpi-total').textContent = state.bookings.length;
    $('#kpi-pax').textContent = totalPax;
    $('#kpi-pending').textContent = pendingCount;
    $('#kpi-confirmed').textContent = confirmedCount;
    $('#kpi-revenue').textContent = formatIdr(totalRev);

    const q = ($('#admin-search').value || '').toLowerCase().trim();
    const st = $('#admin-filter-status').value;
    const pk = $('#admin-filter-package').value;

    const filtered = state.bookings.filter((b) => {
      if (st && b.status !== st) return false;
      if (pk && b.packageId !== pk) return false;
      if (q) {
        const hay = [b.bookingId, b.customerName, b.whatsapp, b.email, b.hotelName, b.packageName, b.country]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $('#admin-table-body');
    const empty = $('#admin-empty-state');

    if (!filtered.length) {
      tbody.innerHTML = '';
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';
    tbody.innerHTML = filtered.map((b) => {
      const statusClass = 'status-' + String(b.status || 'Baru').split(' ')[0];
      const syncClass = b.sheetSyncStatus === 'synced' ? 'sync-badge-synced' : b.sheetSyncStatus === 'error' ? 'sync-badge-error' : 'sync-badge-pending';
      const syncText = b.sheetSyncStatus === 'synced' ? 'Sheet ✓' : b.sheetSyncStatus === 'error' ? 'Gagal Sync' : 'Lokal';
      return `
        <tr>
          <td>
            <strong style="color:var(--navy-900);">${esc(b.bookingId)}</strong>
            <div style="font-size:0.74rem;color:var(--text-muted);">${esc(b.createdAt)}</div>
            <div style="font-size:0.72rem;color:var(--teal-600);margin-top:2px;">${esc(b.source || '-')}</div>
          </td>
          <td>
            <span class="status-pill ${statusClass}">${esc(b.status)}</span>
            <div style="margin-top:4px;">
              <span class="status-pill ${syncClass}">${syncText}</span>
            </div>
          </td>
          <td>
            <strong>${esc(b.tourDate)}</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">${esc(b.timeSlot)}</div>
            <div style="margin-top:4px;">
              <a href="${esc(buildGoogleCalendarUrl(b))}" target="_blank" rel="noopener" style="font-size:0.72rem;color:var(--teal-600);font-weight:700;">📅 Calendar</a>
            </div>
          </td>
          <td>
            <strong>${esc(b.packageName)}</strong>
            <div style="font-size:0.75rem;color:var(--text-muted);">${esc(b.boatType)} Boat</div>
          </td>
          <td>
            <strong>${b.totalPax} pax</strong>
            <div style="font-size:0.74rem;color:var(--text-muted);">${b.adults}D / ${b.children}A / ${b.infants}B</div>
          </td>
          <td>
            <strong>${esc(b.customerName)}</strong>
            <div style="font-size:0.76rem;"><a href="${esc(buildWhatsAppUrl(b, true))}" target="_blank" rel="noopener" style="color:var(--success);font-weight:700;">${esc(b.whatsapp)}</a></div>
            <div style="font-size:0.74rem;color:var(--text-muted);">${esc(b.email || '-')}</div>
            <div style="font-size:0.72rem;color:var(--text-muted);">${esc(b.country || '-')} • ${(b.language || 'id').toUpperCase()}</div>
          </td>
          <td>
            <div style="font-size:0.78rem;"><strong>${esc(b.pickupType)}</strong></div>
            ${b.hotelName ? `<div style="font-size:0.74rem;color:var(--text-muted);">${esc(b.hotelName)}</div>` : ''}
            ${Array.isArray(b.addons) && b.addons.length ? `<div style="font-size:0.72rem;color:var(--teal-600);margin-top:3px;">+ ${esc(b.addons.join(', '))}</div>` : ''}
          </td>
          <td>
            <strong>${esc(formatIdr(b.estimatedTotal))}</strong>
            <div style="font-size:0.74rem;color:var(--text-muted);">${esc(b.paymentMethod)}</div>
            <div style="font-size:0.72rem;font-weight:700;color:${b.paymentStatus === 'Lunas' ? 'var(--success)' : 'var(--warning)'};">${esc(b.paymentStatus)}</div>
          </td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn-outline btn-sm" data-edit-id="${esc(b.bookingId)}">Edit</button>
              <a class="btn btn-whatsapp btn-sm" href="${esc(buildWhatsAppUrl(b, true))}" target="_blank" rel="noopener" title="Chat WhatsApp Tamu">WA</a>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    $$('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.editId));
    });
  }

  function openEditModal(bookingId) {
    const b = state.bookings.find((item) => item.bookingId === bookingId);
    if (!b) return;
    state.editingBookingId = bookingId;
    $('#edit-modal-title').textContent = `Detail Booking — ${b.bookingId}`;
    $('#edit-wa-btn').href = buildWhatsAppUrl(b, true);

    $('#edit-modal-body').innerHTML = `
      <div class="form-grid">
        <div class="field">
          <label>Status Pemesanan</label>
          <select name="status">
            ${['Baru', 'Menunggu DP', 'Terkonfirmasi', 'Selesai', 'Dibatalkan'].map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Status Pembayaran</label>
          <select name="paymentStatus">
            ${['Belum Bayar', 'DP', 'Lunas', 'Refund'].map((s) => `<option value="${s}" ${b.paymentStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Tanggal Tur</label>
          <input type="date" name="tourDate" value="${esc(b.tourDate)}" required />
        </div>
        <div class="field">
          <label>Jam Keberangkatan</label>
          <input type="text" name="timeSlot" value="${esc(b.timeSlot)}" required />
        </div>
        <div class="field">
          <label>Nama Pemesan</label>
          <input type="text" name="customerName" value="${esc(b.customerName)}" required />
        </div>
        <div class="field">
          <label>WhatsApp</label>
          <input type="text" name="whatsapp" value="${esc(b.whatsapp)}" required />
        </div>
        <div class="field">
          <label>Estimasi Total (IDR)</label>
          <input type="number" name="estimatedTotal" value="${Number(b.estimatedTotal || 0)}" min="0" />
        </div>
        <div class="field">
          <label>Kemampuan Berenang</label>
          <input type="text" name="swimmingLevel" value="${esc(b.swimmingLevel || '')}" />
        </div>
        <div class="field col-span-2">
          <label>Hotel / Titik Jemput</label>
          <input type="text" name="hotelName" value="${esc(b.hotelName || '')}" />
        </div>
        <div class="field col-span-2">
          <label>Catatan / Alergi / Kebutuhan Khusus</label>
          <textarea name="dietaryOrNotes">${esc(b.dietaryOrNotes || '')}</textarea>
        </div>
        <div class="field col-span-2" style="background:var(--surface-alt);padding:0.75rem;border-radius:10px;font-size:0.8rem;color:var(--text-muted);">
          <strong>Metadata Google Workspace:</strong><br>
          Calendar Event ID: <code>${esc(b.calendarEventId || '-')}</code><br>
          Email Terkirim: <strong>${esc(b.emailSent || 'Tidak')}</strong> •
          Arsip Drive: ${b.driveReceiptUrl ? `<a href="${esc(b.driveReceiptUrl)}" target="_blank" rel="noopener" style="color:var(--teal-600);font-weight:700;">Buka Bukti Drive</a>` : '-'}
        </div>
      </div>
    `;
    openModal('modal-edit');
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    const b = state.bookings.find((item) => item.bookingId === state.editingBookingId);
    if (!b) return;
    const fd = new FormData(e.target);
    b.status = fd.get('status');
    b.paymentStatus = fd.get('paymentStatus');
    b.tourDate = fd.get('tourDate');
    b.timeSlot = fd.get('timeSlot');
    b.customerName = fd.get('customerName');
    b.whatsapp = fd.get('whatsapp');
    b.estimatedTotal = Number(fd.get('estimatedTotal') || 0);
    b.swimmingLevel = fd.get('swimmingLevel');
    b.hotelName = fd.get('hotelName');
    b.dietaryOrNotes = fd.get('dietaryOrNotes');

    const synced = await syncSingleBooking(b, 'updateBooking');
    saveBookings();
    closeModal('modal-edit');
    renderAdmin();
    toast(synced ? 'Booking diperbarui & disinkron ke Google Sheets!' : 'Booking diperbarui di lokal.', synced ? 'success' : 'info');
  }

  async function handleDeleteBooking() {
    if (!state.editingBookingId) return;
    const id = state.editingBookingId;
    if (!confirm(`Hapus booking ${id}?`)) return;
    state.bookings = state.bookings.filter((b) => b.bookingId !== id);
    saveBookings();
    if (state.syncConfig.appsScriptUrl) {
      try {
        await callAppsScriptPost({ action: 'deleteBooking', bookingId: id });
      } catch (_) {}
    }
    closeModal('modal-edit');
    renderAdmin();
    toast(`Booking ${id} dihapus.`, 'info');
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const pkg = getPackage(fd.get('packageId'));
    const boatType = fd.get('boatType');
    const adults = Math.max(1, Number(fd.get('adults') || 1));
    const children = Math.max(0, Number(fd.get('children') || 0));
    const est = calcEstimate(pkg, boatType, adults, children, []);
    const payObj = CFG.paymentMethods.find((m) => m.id === fd.get('paymentMethod'));

    const booking = {
      bookingId: generateBookingId(fd.get('tourDate')),
      createdAt: nowWitaString(),
      status: fd.get('status'),
      tourDate: fd.get('tourDate'),
      timeSlot: fd.get('timeSlot'),
      packageId: pkg.id,
      packageName: pkg.title.id,
      durationHours: pkg.durationHours,
      boatType,
      adults,
      children,
      infants: 0,
      totalPax: adults + children,
      customerName: fd.get('customerName').trim(),
      whatsapp: fd.get('whatsapp').trim(),
      email: (fd.get('email') || '').trim(),
      country: (fd.get('country') || 'Indonesia').trim(),
      language: 'id',
      pickupType: fd.get('hotelName') ? 'Hotel Pickup' : 'Meeting Point',
      hotelName: (fd.get('hotelName') || '').trim(),
      addons: [],
      swimmingLevel: '-',
      dietaryOrNotes: (fd.get('dietaryOrNotes') || '').trim(),
      paymentMethod: payObj ? payObj.label.id : fd.get('paymentMethod'),
      paymentStatus: fd.get('paymentStatus'),
      currency: 'IDR',
      estimatedTotal: est.total,
      source: fd.get('source'),
      calendarEventId: '',
      emailSent: 'Tidak',
      driveReceiptUrl: '',
      sheetSyncStatus: 'pending'
    };

    const synced = await syncSingleBooking(booking, 'createBooking');
    state.bookings.unshift(booking);
    saveBookings();
    closeModal('modal-manual');
    e.target.reset();
    $('#m-date').value = getTomorrowIso();
    renderAdmin();
    toast(synced ? 'Booking manual disimpan & disinkron ke Sheet!' : 'Booking manual disimpan di browser.', synced ? 'success' : 'info');
  }

  // Export CSV (31 headers aligned 1:1 with Code.gs Google Sheet)
  function exportCsv() {
    if (!state.bookings.length) {
      toast('Belum ada data untuk diekspor.', 'warning');
      return;
    }
    const headers = [
      'Booking ID', 'Waktu Pesan', 'Status', 'Tanggal Tur', 'Jam', 'ID Paket', 'Nama Paket',
      'Tipe Perahu', 'Dewasa', 'Anak', 'Bayi', 'Total Pax', 'Nama Pemesan', 'WhatsApp',
      'Email', 'Negara / Asal', 'Bahasa', 'Penjemputan', 'Hotel / Alamat', 'Add-ons',
      'Kemampuan Renang', 'Catatan / Alergi', 'Metode Bayar', 'Status Bayar', 'Mata Uang',
      'Estimasi Total (IDR)', 'Sumber Info', 'Calendar Event ID', 'Email Terkirim',
      'Arsip Google Drive', 'Terakhir Diubah'
    ];
    const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = state.bookings.map((b) => [
      b.bookingId, b.createdAt, b.status, b.tourDate, b.timeSlot, b.packageId, b.packageName,
      b.boatType, b.adults, b.children, b.infants, b.totalPax, b.customerName, b.whatsapp,
      b.email, b.country, (b.language || 'id').toUpperCase(), b.pickupType, b.hotelName,
      Array.isArray(b.addons) ? b.addons.join(', ') : (b.addons || ''),
      b.swimmingLevel, b.dietaryOrNotes, b.paymentMethod, b.paymentStatus, b.currency || 'IDR',
      b.estimatedTotal, b.source, b.calendarEventId || '', b.emailSent || 'Tidak',
      b.driveReceiptUrl || '', b.updatedAt || b.createdAt
    ].map(csvCell).join(','));

    downloadFile('camplung-asri-bookings.csv', '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8;');
    toast('File CSV siap diimpor ke Google Sheets!', 'success');
  }

  function exportJson() {
    if (!state.bookings.length) {
      toast('Belum ada data untuk diekspor.', 'warning');
      return;
    }
    downloadFile('camplung-asri-bookings.json', JSON.stringify(state.bookings, null, 2), 'application/json');
    toast('File JSON berhasil diunduh.', 'success');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function seedDemoData() {
    const tomorrow = getTomorrowIso();
    const samples = [
      {
        bookingId: `CAL-${tomorrow.replace(/-/g, '')}-DMO1`,
        createdAt: nowWitaString(),
        status: 'Terkonfirmasi',
        tourDate: tomorrow,
        timeSlot: '05:30 WITA',
        packageId: 'dolphin-full',
        packageName: 'Full Package: Dolphin + Swim + Snorkeling',
        durationHours: 4,
        boatType: 'Private',
        adults: 2,
        children: 0,
        infants: 0,
        totalPax: 2,
        customerName: 'Sarah & Lukas Weber',
        whatsapp: '+491701234567',
        email: 'sarah.weber@example.com',
        country: 'Germany',
        language: 'en',
        pickupType: 'Hotel Pickup',
        hotelName: 'Sunari Beach Resort Lovina, Room 112',
        addons: ['Sarapan + Kopi Pagi (Warung C\'A Lovina)', 'Dokumentasi Underwater / GoPro'],
        swimmingLevel: 'Bisa Berenang',
        dietaryOrNotes: 'Vegetarian breakfast please',
        paymentMethod: 'Wise / PayPal (Tamu Asing)',
        paymentStatus: 'DP',
        currency: 'USD',
        estimatedTotal: 1210000,
        source: 'Instagram',
        calendarEventId: '',
        emailSent: 'Tidak',
        driveReceiptUrl: '',
        sheetSyncStatus: 'pending'
      },
      {
        bookingId: `CAL-${tomorrow.replace(/-/g, '')}-DMO2`,
        createdAt: nowWitaString(),
        status: 'Baru',
        tourDate: tomorrow,
        timeSlot: '05:30 WITA',
        packageId: 'dolphin-sunrise',
        packageName: 'Dolphin & Sunrise Tour',
        durationHours: 2,
        boatType: 'Sharing',
        adults: 3,
        children: 1,
        infants: 0,
        totalPax: 4,
        customerName: 'Keluarga Budi Santoso',
        whatsapp: '081234567891',
        email: 'budi.santoso@example.com',
        country: 'Surabaya, Indonesia',
        language: 'id',
        pickupType: 'Meeting Point',
        hotelName: '',
        addons: ['Sarapan + Kopi Pagi (Warung C\'A Lovina)'],
        swimmingLevel: 'Pemula',
        dietaryOrNotes: 'Minta pelampung ukuran anak',
        paymentMethod: 'QRIS',
        paymentStatus: 'Belum Bayar',
        currency: 'IDR',
        estimatedTotal: 770000,
        source: 'TikTok',
        calendarEventId: '',
        emailSent: 'Tidak',
        driveReceiptUrl: '',
        sheetSyncStatus: 'pending'
      }
    ];
    const existingIds = new Set(state.bookings.map((b) => b.bookingId));
    samples.forEach((s) => {
      if (!existingIds.has(s.bookingId)) state.bookings.unshift(s);
    });
    saveBookings();
    renderAdmin();
    toast('Contoh data pemesanan berhasil dimuat!', 'success');
  }

  // Views & Modals
  function showView(viewName) {
    const isAdmin = viewName === 'admin';
    if (isAdmin && !state.adminUnlocked) {
      openModal('modal-pin');
      return;
    }
    $('#view-booking').classList.toggle('active', !isAdmin);
    $('#view-admin').classList.toggle('active', isAdmin);
    $('#toggle-admin-btn').classList.toggle('active', isAdmin);
    if (isAdmin) {
      renderAdmin();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  // Wire Events
  function init() {
    $('#footer-year').textContent = new Date().getFullYear();
    $('#f-date').value = getTomorrowIso();
    $('#f-date').min = new Date().toISOString().split('T')[0];
    $('#m-date').value = getTomorrowIso();

    const waBase = `https://wa.me/${CFG.brand.whatsappNumber}`;
    $('#contact-wa-link').href = waBase;
    $('#contact-wa-link').textContent = CFG.brand.whatsappDisplay;
    $('#footer-wa-link').href = waBase;
    $('#contact-email-link').href = `mailto:${CFG.brand.email}`;
    $('#contact-email-link').textContent = CFG.brand.email;

    applyLanguage();
    updateNavBadge();

    // Language & currency toggles
    $$('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        $('#f-tour-lang').value = state.lang;
        applyLanguage();
      });
    });

    $$('[data-curr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currency = btn.dataset.curr;
        applyLanguage();
      });
    });

    // View switches
    $('#toggle-admin-btn').addEventListener('click', () => {
      const showingAdmin = $('#view-admin').classList.contains('active');
      showView(showingAdmin ? 'booking' : 'admin');
    });
    $('#back-to-booking-btn').addEventListener('click', () => showView('booking'));
    $('#brand-home-btn').addEventListener('click', (e) => {
      if ($('#view-admin').classList.contains('active')) {
        e.preventDefault();
        showView('booking');
      }
    });

    // Form changes
    $('#f-package').addEventListener('change', (e) => {
      state.selectedPackageId = e.target.value;
      updateTimeOptions();
      renderPackages();
      updateSummary();
    });
    $('#f-date').addEventListener('change', updateSummary);
    $('#f-time').addEventListener('change', updateSummary);

    $$('#boat-type-group .radio-card').forEach((card) => {
      card.addEventListener('click', () => {
        $$('#boat-type-group .radio-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        card.querySelector('input').checked = true;
        updateSummary();
      });
    });

    $$('[data-pax-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $(`#f-${btn.dataset.paxBtn}`);
        const delta = Number(btn.dataset.delta);
        const min = Number(input.min || 0);
        const max = Number(input.max || 30);
        input.value = Math.min(max, Math.max(min, Number(input.value || 0) + delta));
        updateSummary();
      });
    });

    $('#f-pickup').addEventListener('change', () => {
      const isPickup = $('#f-pickup').value === 'Hotel Pickup';
      $('#hotel-field-wrap').style.display = isPickup ? 'flex' : 'none';
      $('#f-hotel').required = isPickup;
    });

    $('#booking-form').addEventListener('submit', handleBookingSubmit);

    // Modals close
    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    $$('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) closeModal(bg.id);
      });
    });

    $('#confirm-copy-btn').addEventListener('click', async () => {
      if (!state.lastCreatedBooking) return;
      try {
        await navigator.clipboard.writeText(state.lastCreatedBooking.bookingId);
        toast('Kode booking berhasil disalin!', 'success');
      } catch (_) {
        toast('Kode booking: ' + state.lastCreatedBooking.bookingId, 'info');
      }
    });

    // Admin actions
    $('#save-test-sync-btn').addEventListener('click', testGoogleConnection);
    $('#pull-sheet-btn').addEventListener('click', pullFromSheet);
    $('#batch-sync-btn').addEventListener('click', batchSyncToSheet);
    $('#admin-search').addEventListener('input', renderAdmin);
    $('#admin-filter-status').addEventListener('change', renderAdmin);
    $('#admin-filter-package').addEventListener('change', renderAdmin);
    $('#export-csv-btn').addEventListener('click', exportCsv);
    $('#export-json-btn').addEventListener('click', exportJson);
    $('#seed-demo-btn').addEventListener('click', seedDemoData);
    $('#open-manual-booking-btn').addEventListener('click', () => openModal('modal-manual'));
    $('#manual-booking-form').addEventListener('submit', handleManualSubmit);
    $('#edit-booking-form').addEventListener('submit', handleEditSubmit);
    $('#edit-delete-btn').addEventListener('click', handleDeleteBooking);

    // Optional PIN lock
    $('#pin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#pin-input').value === String(CFG.ui.adminPin)) {
        state.adminUnlocked = true;
        sessionStorage.setItem(STORAGE_KEY_ADMIN_AUTH, '1');
        closeModal('modal-pin');
        $('#pin-input').value = '';
        showView('admin');
      } else {
        toast('PIN salah!', 'error');
      }
    });

    // Silently test ping if URL is configured
    if (state.syncConfig.appsScriptUrl) {
      callAppsScriptGet('ping').then((res) => {
        if (res && res.ok) {
          state.syncMeta = {
            connected: true,
            calendarEnabled: Boolean(res.calendarEnabled),
            emailGuestEnabled: Boolean(res.emailGuestEnabled),
            driveReceiptEnabled: Boolean(res.driveReceiptEnabled)
          };
          updateSyncIndicators();
        }
      }).catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

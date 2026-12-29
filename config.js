/**
 * Konfigurasi Utama — Camplung Asri Lovina Dolphin Tour
 * Edit file ini untuk mengubah nomor WhatsApp, harga paket, alamat, atau
 * menghubungkan Web App ke Google Apps Script (Google Sheets / Calendar / Gmail / Drive).
 */
window.CAMPLUNG_CONFIG = {
  brand: {
    name: "Camplung Asri Lovina",
    tagline: "Dolphin Tour",
    fullName: "Camplung Asri Lovina Dolphin Tour",
    experienceYears: "5+",
    instagramHandle: "@camplungasrilovina_dolphintour",
    instagramUrl: "https://www.instagram.com/camplungasrilovina_dolphintour/",
    tiktokHandle: "@camplung.asri.lov",
    tiktokUrl: "https://www.tiktok.com/@camplung.asri.lov",
    linktreeUrl: "https://linktr.ee/camplungasrilovina",
    websiteUrl: "https://camplungasrilovinadolphintour.web.id",
    email: "info@camplungasrilovinadolphintour.web.id",
    // Nomor utama dari poster Instagram resmi (+62 813-3855-8248).
    // Alternatif lain yang ditemukan:
    // - Kolaborasi Bluefin X Camplung Asri: 62881037002208
    // - Website camplungasrilovinadolphintour.web.id: 6281236304339
    whatsappNumber: "6281338558248",
    whatsappDisplay: "+62 813-3855-8248",
    address: "Jl. Pantai Celuk Agung, Banjar Munduk, Desa Anturan, Kec. Buleleng, Kab. Buleleng, Bali 81119",
    meetingPointName: "Pantai Celuk Agung (Warung C'A Lovina)",
    mapsQuery: "Pantai Celuk Agung Anturan Lovina Bali",
    mapsCoords: { lat: -8.1636, lng: 115.0333 },
    timezone: "Asia/Makassar",
    timezoneLabel: "WITA (UTC+8)"
  },

  // Pengaturan integrasi Google Workspace via Google Apps Script.
  // URL ini juga bisa diisi langsung melalui tab "Data Pemesanan → Pengaturan Google" di webapp.
  googleSync: {
    appsScriptUrl: "", // Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
    apiToken: "",      // Opsional — harus sama dengan API_TOKEN di Code.gs jika diaktifkan
    autoSyncOnSubmit: true,
    timeoutMs: 15000
  },

  // Pengaturan tampilan & admin
  ui: {
    defaultLang: "id",       // "id" atau "en"
    defaultCurrency: "IDR",  // "IDR" atau "USD"
    usdExchangeRate: 16200,  // 1 USD ≈ Rp 16.200 (perkiraan tampilan tamu asing)
    showEstimatedPrices: true,
    // Kosongkan string "" jika tidak ingin mengunci halaman Data Pemesanan saat tahap uji coba.
    // Isi dengan PIN 4-6 digit (mis. "1234") untuk mengunci panel admin di sisi klien.
    adminPin: ""
  },

  // Daftar Paket Tur (sesuai Instagram @camplungasrilovina_dolphintour & layanan resmi)
  // Harga dapat disesuaikan sewaktu-waktu; tipe Private dihitung per perahu (kapasitas maks 4-5 org)
  // sedangkan tipe Sharing dihitung per orang.
  packages: [
    {
      id: "dolphin-sunrise",
      category: "morning",
      popular: false,
      image: "assets/hero-lovina-sunrise.svg",
      durationHours: 2,
      defaultTime: "05:30 WITA",
      timeOptions: ["05:30 WITA", "06:00 WITA"],
      privateBasePrice: 400000,    // per boat (up to 2 pax included)
      privateExtraAdult: 100000,   // per extra adult above 2
      privateExtraChild: 75000,    // per extra child (3-10 yrs)
      sharingAdultPrice: 150000,   // per adult
      sharingChildPrice: 100000,   // per child
      maxPerBoat: 5,
      title: {
        id: "Dolphin & Sunrise Tour",
        en: "Dolphin & Sunrise Tour"
      },
      subtitle: {
        id: "Saksikan lumba-lumba liar berenang bebas saat matahari terbit dari jukung tradisional.",
        en: "Watch wild dolphins swim freely at sunrise aboard a traditional Balinese jukung."
      },
      inclusions: {
        id: [
          "Perahu jukung tradisional & kapten berpengalaman",
          "Jaket pelampung (life jacket)",
          "Sunrise view di perairan tenang Lovina",
          "Air mineral selama perjalanan"
        ],
        en: [
          "Traditional jukung outrigger boat & local captain",
          "Life jackets for all guests",
          "Golden sunrise view across calm Lovina sea",
          "Bottled mineral water on board"
        ]
      }
    },
    {
      id: "dolphin-snorkeling",
      category: "morning",
      popular: false,
      image: "assets/pkg-snorkeling-reef.svg",
      durationHours: 3.5,
      defaultTime: "05:30 WITA",
      timeOptions: ["05:30 WITA", "06:00 WITA"],
      privateBasePrice: 650000,
      privateExtraAdult: 150000,
      privateExtraChild: 100000,
      sharingAdultPrice: 250000,
      sharingChildPrice: 175000,
      maxPerBoat: 5,
      title: {
        id: "Dolphin + Snorkeling Coral Reef",
        en: "Dolphin + Coral Reef Snorkeling"
      },
      subtitle: {
        id: "Kombinasi favorit: berburu sunrise bersama lumba-lumba lalu snorkeling di terumbu karang Bali Utara.",
        en: "Favorite combo: chase sunrise with wild dolphins, then snorkel North Bali's coral reefs."
      },
      inclusions: {
        id: [
          "Dolphin watching saat sunrise (±2 jam)",
          "Snorkeling di spot terumbu karang (±1.5 jam)",
          "Masker, snorkel & fins lengkap",
          "Jaket pelampung & air mineral"
        ],
        en: [
          "Sunrise dolphin watching (±2 hrs)",
          "Coral reef snorkeling session (±1.5 hrs)",
          "Full snorkeling gear (mask, snorkel & fins)",
          "Life jackets & mineral water"
        ]
      }
    },
    {
      id: "dolphin-swim",
      category: "morning",
      popular: false,
      image: "assets/hero-lovina-sunrise.svg",
      durationHours: 3,
      defaultTime: "05:30 WITA",
      timeOptions: ["05:30 WITA", "06:00 WITA"],
      privateBasePrice: 700000,
      privateExtraAdult: 175000,
      privateExtraChild: 125000,
      sharingAdultPrice: 300000,
      sharingChildPrice: 200000,
      maxPerBoat: 4,
      title: {
        id: "Dolphin + Swim with Dolphin",
        en: "Dolphin + Swim with Dolphin"
      },
      subtitle: {
        id: "Pengalaman berenang santai dengan tali pegangan di samping jukung sambil melihat lumba-lumba dari dekat.",
        en: "Gentle guided swim holding the boat rail to view wild dolphins ethically up close."
      },
      inclusions: {
        id: [
          "Dolphin watching & sunrise tour",
          "Sesi berenang bersama lumba-lumba (dipandu kapten)",
          "Masker, snorkel & jaket pelampung",
          "Air mineral & arahan keamanan"
        ],
        en: [
          "Dolphin watching & sunrise tour",
          "Guided swim alongside wild dolphins",
          "Mask, snorkel & safety life jackets",
          "Mineral water & safety briefing"
        ]
      }
    },
    {
      id: "dolphin-full",
      category: "morning",
      popular: true,
      image: "assets/pkg-snorkeling-reef.svg",
      durationHours: 4,
      defaultTime: "05:30 WITA",
      timeOptions: ["05:30 WITA", "06:00 WITA"],
      privateBasePrice: 900000,
      privateExtraAdult: 200000,
      privateExtraChild: 150000,
      sharingAdultPrice: 400000,
      sharingChildPrice: 275000,
      maxPerBoat: 4,
      title: {
        id: "Full Package: Dolphin + Swim + Snorkeling",
        en: "Full Package: Dolphin + Swim + Snorkeling"
      },
      subtitle: {
        id: "Paket paling lengkap untuk merasakan sunrise dolphin watching, berenang, dan eksplorasi terumbu karang sekaligus.",
        en: "Our all-in-one North Bali ocean adventure: sunrise dolphins, swim session & coral reef snorkeling."
      },
      inclusions: {
        id: [
          "Private/Sharing jukung berpengalaman (4 jam)",
          "Dolphin watching + Swim with Dolphin",
          "Snorkeling di spot terumbu karang Lovina",
          "Alat snorkeling lengkap, pelampung & air mineral"
        ],
        en: [
          "Experienced jukung boat & captain (4 hrs)",
          "Dolphin watching + Swim with Dolphin",
          "Coral reef snorkeling at top Lovina spot",
          "Full snorkeling gear, life jackets & water"
        ]
      }
    },
    {
      id: "sunset-plankton",
      category: "evening",
      popular: false,
      image: "assets/pkg-sunset-plankton.svg",
      durationHours: 2.5,
      defaultTime: "17:00 WITA",
      timeOptions: ["17:00 WITA", "17:30 WITA", "19:00 WITA"],
      privateBasePrice: 600000,
      privateExtraAdult: 125000,
      privateExtraChild: 90000,
      sharingAdultPrice: 275000,
      sharingChildPrice: 175000,
      maxPerBoat: 5,
      title: {
        id: "Sunset Tour & Swim Plankton",
        en: "Sunset Tour & Bioluminescent Plankton"
      },
      subtitle: {
        id: "Nikmati matahari terbenam tenang di perairan Lovina dilanjutkan berenang menikmati kilau plankton alami malam hari.",
        en: "Relax during Lovina's golden sunset followed by a magical night swim with glowing plankton."
      },
      inclusions: {
        id: [
          "Perahu jukung sore hingga malam (±2.5 jam)",
          "Spot sunset terbaik lepas pantai Lovina",
          "Sesi berenang plankton (tergantung kondisi bulan & laut)",
          "Pelampung, masker & air mineral"
        ],
        en: [
          "Evening-to-night jukung charter (±2.5 hrs)",
          "Scenic Lovina sunset viewpoint offshore",
          "Glowing plankton swim (weather & moon permitting)",
          "Life jackets, masks & mineral water"
        ]
      }
    },
    {
      id: "fun-fishing",
      category: "fishing",
      popular: false,
      image: "assets/pkg-fishing-jukung.svg",
      durationHours: 3,
      defaultTime: "06:00 WITA",
      timeOptions: ["06:00 WITA", "08:00 WITA", "15:30 WITA"],
      privateBasePrice: 650000,
      privateExtraAdult: 150000,
      privateExtraChild: 100000,
      sharingAdultPrice: 275000,
      sharingChildPrice: 175000,
      maxPerBoat: 4,
      title: {
        id: "Fun & Sport Fishing",
        en: "Fun & Sport Fishing"
      },
      subtitle: {
        id: "Petualangan memancing santai hingga sport fishing di laut Bali Utara ditemani kapten lokal yang tahu titik ikan terbaik.",
        en: "Relaxing fun fishing or sport angling in North Bali waters with a seasoned local captain."
      },
      inclusions: {
        id: [
          "Perahu jukung tradisional & kapten pemancing lokal",
          "Perlengkapan pancing dasar & umpan",
          "Life jacket & kotak pendingin hasil tangkapan",
          "Air mineral selama trip"
        ],
        en: [
          "Traditional jukung boat & local fishing guide",
          "Basic fishing tackle & bait included",
          "Life jackets & cooler box for catch",
          "Bottled mineral water on board"
        ]
      }
    }
  ],

  // Layanan Tambahan (Add-ons)
  addons: [
    {
      id: "breakfast",
      pricingType: "per_pax", // "per_pax" atau "per_trip"
      price: 55000,
      title: {
        id: "Sarapan + Kopi Pagi (Warung C'A Lovina)",
        en: "Breakfast + Morning Coffee (Warung C'A Lovina)"
      },
      desc: {
        id: "Menu sarapan hangat & kopi Bali tepi pantai setelah pulang dari laut.",
        en: "Warm beachfront breakfast & fresh Balinese coffee right after your tour."
      }
    },
    {
      id: "pickup",
      pricingType: "per_trip",
      price: 150000,
      title: {
        id: "Antar-Jemput Hotel (Area Lovina / Anturan)",
        en: "Hotel Pickup & Drop-off (Lovina / Anturan Area)"
      },
      desc: {
        id: "Layanan jemput PP untuk tamu sekitar Lovina, Kalibukbuk, atau Anturan.",
        en: "Round-trip pickup for hotels & villas around Lovina, Kalibukbuk, or Anturan."
      }
    },
    {
      id: "gopro",
      pricingType: "per_trip",
      price: 200000,
      title: {
        id: "Dokumentasi Underwater / GoPro",
        en: "Underwater Camera / GoPro Documentation"
      },
      desc: {
        id: "Foto & video momen lumba-lumba dan snorkeling langsung dikirim via Drive/WA.",
        en: "Raw photos & videos of dolphins and snorkeling shared via Google Drive/WA."
      }
    },
    {
      id: "land-tour",
      pricingType: "quote",
      price: 0,
      title: {
        id: "Konsultasi Paket North Bali Land Tour",
        en: "Inquire: North Bali Land Tour Combo"
      },
      desc: {
        id: "Air terjun, danau, atau destinasi budaya Bali Utara — harga khusus via WA.",
        en: "Waterfalls, temples & lakes around North Bali — custom quote via WhatsApp."
      }
    }
  ],

  paymentMethods: [
    {
      id: "cash",
      label: { id: "Bayar di Lokasi (Cash IDR)", en: "Pay on Arrival (Cash IDR)" }
    },
    {
      id: "transfer",
      label: { id: "Transfer Bank (DP / Lunas)", en: "Bank Transfer (Deposit / Full)" }
    },
    {
      id: "qris",
      label: { id: "QRIS", en: "QRIS (Indonesian QR Payment)" }
    },
    {
      id: "international",
      label: { id: "Wise / PayPal (Tamu Asing)", en: "Wise / PayPal (International Guest)" }
    }
  ],

  sources: [
    { id: "Instagram", label: { id: "Instagram (@camplungasrilovina_dolphintour)", en: "Instagram (@camplungasrilovina_dolphintour)" } },
    { id: "TikTok", label: { id: "TikTok (@camplung.asri.lov)", en: "TikTok (@camplung.asri.lov)" } },
    { id: "Website", label: { id: "Google / Website", en: "Google / Website" } },
    { id: "Hotel", label: { id: "Rekomendasi Hotel / Villa", en: "Hotel / Villa Recommendation" } },
    { id: "Friend", label: { id: "Teman / Keluarga", en: "Friends / Family" } },
    { id: "Walk-in", label: { id: "Walk-in / Langsung di Pantai", en: "Walk-in / Direct at Beach" } },
    { id: "Other", label: { id: "Lainnya", en: "Other" } }
  ]
};

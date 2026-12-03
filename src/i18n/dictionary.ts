export type Locale = "bm" | "en";

export const dict = {
  bm: {
    nav: { rooms: "Bilik", book: "Tempah", location: "Lokasi", faq: "Soalan", checkDates: "Semak tarikh", allStays: "Semua penginapan" },
    home: {
      title: "Dua tempat menginap di Pahang.",
      lead: "Rumah keluarga di Kuantan atau kondo resort di Gambang. Semak tarikh kosong dan tempah terus melalui WhatsApp.",
      view: "Lihat tempat ini",
      book: "Semak tarikh",
      mapTitle: "Dua lokasi di Pahang",
      house: "Rumah",
      condo: "Kondo",
    },
    hero: {
      cta: "Semak tarikh kosong",
      whatsapp: "WhatsApp kami",
      perNight: "semalam",
      facts: { rooms: "bilik tidur", baths: "bilik air", guests: "tetamu", beds: "katil queen" },
    },
    rooms: {
      title: "Bilik untuk semua",
      aircond: "Aircond",
      fan: "Kipas",
      inside: "Kemudahan",
      cats: { bilik: "Bilik", dapur: "Dapur", hiburan: "Hiburan", lain: "Lain-lain" } as Record<string, string>,
      photos: "Gambar rumah",
    },
    booking: {
      title: "Pilih tarikh, kami uruskan",
      lead: "Tarikh berbelang sudah ditempah. Hantar borang dan WhatsApp akan terbuka dengan rujukan anda.",
      step1: "Tarikh",
      step2: "Butiran",
      pickHint: "Tekan tarikh check-in, kemudian tarikh check-out.",
      pickOut: "Sekarang pilih tarikh check-out.",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Tetamu",
      night: "malam",
      nights: "malam",
      deposit: "Deposit (dipulangkan)",
      total: "Jumlah",
      guestWarning: "Lebih 10 orang perlu kebenaran owner dulu.",
      name: "Nama penuh",
      phone: "No. telefon",
      notes: "Nota untuk kami (pilihan)",
      notesPlaceholder: "Contoh: sampai lewat malam, perlukan tilam tambahan",
      submit: "Hantar & buka WhatsApp",
      submitting: "Menghantar",
      noPayNow: "Tiada bayaran di sini. Bayar terus kepada kami.",
      back: "Kembali",
      clear: "Kosongkan",
      noDates: "Belum pilih tarikh",
      nameRequired: "Isi nama anda supaya kami tahu siapa yang datang.",
      phoneRequired: "Isi nombor telefon supaya kami boleh hubungi anda.",
      datesRequired: "Pilih tarikh check-in dan check-out dulu.",
      success: "Tarikh anda sudah dipegang",
      successBody: "Tekan hantar di WhatsApp untuk sahkan dengan kami. Rujukan anda:",
      openWa: "Buka WhatsApp semula",
      another: "Buat tempahan lain",
      errors: {
        overlap: "Tarikh ini baru sahaja ditempah orang lain. Pilih tarikh lain.",
        blocked: "Tarikh ini ditutup oleh owner. Pilih tarikh lain.",
        invalid: "Tarikh tidak sah. Pilih semula.",
        tooLong: "Tempahan maksimum 30 malam.",
        guests: "Bilangan tetamu tidak sah.",
        server: "Tempahan tidak dapat disimpan. Cuba lagi atau WhatsApp kami terus.",
      },
    },
    teaser: {
      title: "Tarikh kosong minggu ini",
      lead: "Tekan satu tarikh untuk mula tempah. Harga dan jumlah ditunjuk sebelum anda hantar.",
      cta: "Lihat kalendar penuh",
      taken: "Penuh",
    },
    location: {
      title: "Cara ke sini",
      waze: "Buka di Waze",
      gmaps: "Google Maps",
      nearby: "Berdekatan",
    },
    info: {
      title: "Sebelum anda sampai",
      rules: "Peraturan rumah",
      faq: "Soalan lazim",
    },
    footer: { contact: "Hubungi", address: "Alamat", admin: "Log masuk owner" },
  },
  en: {
    nav: { rooms: "Rooms", book: "Book", location: "Location", faq: "FAQ", checkDates: "Check dates", allStays: "All stays" },
    home: {
      title: "Two places to stay in Pahang.",
      lead: "A family house in Kuantan or a resort condo in Gambang. Check open dates and book straight on WhatsApp.",
      view: "See this place",
      book: "Check dates",
      mapTitle: "Two spots in Pahang",
      house: "House",
      condo: "Condo",
    },
    hero: {
      cta: "Check open dates",
      whatsapp: "WhatsApp us",
      perNight: "per night",
      facts: { rooms: "bedrooms", baths: "bathrooms", guests: "guests", beds: "queen beds" },
    },
    rooms: {
      title: "Room for everyone",
      aircond: "Air-con",
      fan: "Fan",
      inside: "What's included",
      cats: { bilik: "Rooms", dapur: "Kitchen", hiburan: "Entertainment", lain: "Other" } as Record<string, string>,
      photos: "Photos",
    },
    booking: {
      title: "Pick your dates",
      lead: "Striped dates are taken. Send the form and WhatsApp opens with your booking reference.",
      step1: "Dates",
      step2: "Details",
      pickHint: "Tap your check-in date, then your check-out date.",
      pickOut: "Now pick your check-out date.",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Guests",
      night: "night",
      nights: "nights",
      deposit: "Deposit (refunded)",
      total: "Total",
      guestWarning: "More than 10 guests needs the owner's OK first.",
      name: "Full name",
      phone: "Phone number",
      notes: "Note for us (optional)",
      notesPlaceholder: "e.g. arriving late, need an extra mattress",
      submit: "Send & open WhatsApp",
      submitting: "Sending",
      noPayNow: "Nothing to pay here. You pay us directly.",
      back: "Back",
      clear: "Clear",
      noDates: "No dates yet",
      nameRequired: "Add your name so we know who is coming.",
      phoneRequired: "Add a phone number so we can reach you.",
      datesRequired: "Pick a check-in and check-out date first.",
      success: "Your dates are on hold",
      successBody: "Press send in WhatsApp to confirm with us. Your reference:",
      openWa: "Open WhatsApp again",
      another: "Make another booking",
      errors: {
        overlap: "Someone just booked these dates. Please pick others.",
        blocked: "The owner has closed these dates. Please pick others.",
        invalid: "Those dates aren't valid. Please pick again.",
        tooLong: "The longest stay is 30 nights.",
        guests: "That guest count isn't valid.",
        server: "We couldn't save the booking. Try again or WhatsApp us directly.",
      },
    },
    teaser: {
      title: "Open dates coming up",
      lead: "Tap a date to start booking. You'll see the price and total before you send anything.",
      cta: "See the full calendar",
      taken: "Taken",
    },
    location: {
      title: "Getting here",
      waze: "Open in Waze",
      gmaps: "Google Maps",
      nearby: "Nearby",
    },
    info: {
      title: "Before you arrive",
      rules: "House rules",
      faq: "Questions",
    },
    footer: { contact: "Contact", address: "Address", admin: "Owner login" },
  },
};

export type Dict = typeof dict.bm;

type FaqProperty = { baseRate: number; deposit: number; checkInTime: string; checkOutTime: string };

function time12(t: string, locale: Locale) {
  const [h, m] = t.split(":").map(Number);
  const hh = h % 12 || 12;
  const mm = `:${String(m || 0).padStart(2, "0")}`;
  if (locale === "en") return `${hh}${mm} ${h < 12 ? "AM" : "PM"}`;
  return `${hh}${mm} ${h < 12 ? "pagi" : h === 12 ? "tengah hari" : h < 19 ? "petang" : "malam"}`;
}

/** FAQ built from the property's own numbers, so each stay answers correctly. */
export function faqsFor(p: FaqProperty, locale: Locale) {
  if (locale === "bm")
    return [
      { q: "Berapa harga semalam?", a: `RM${p.baseRate} semalam. Musim cuti mungkin berbeza, dan kalendar tempahan tunjuk harga sebenar setiap malam.` },
      { q: `Bagaimana dengan deposit RM${p.deposit}?`, a: "Dibayar semasa tempahan dan dipulangkan pada hari check-out jika tempat bersih dan tiada kerosakan atau kehilangan." },
      { q: "Pukul berapa check-in dan check-out?", a: `Check-in ${time12(p.checkInTime, "bm")}, check-out ${time12(p.checkOutTime, "bm")}.` },
      { q: "Tempahan saya sah bila?", a: `Selepas kami balas di WhatsApp. Tarikh anda dipegang sebaik borang dihantar.` },
      { q: "Boleh check-in awal atau check-out lewat?", a: "Boleh jika tiada tetamu lain. Maklumkan awal dalam nota atau WhatsApp." },
    ];
  return [
    { q: "How much per night?", a: `RM${p.baseRate} a night. Holiday dates may differ, and the booking calendar shows the real price for every night.` },
    { q: `How does the RM${p.deposit} deposit work?`, a: "Paid at booking and refunded on check-out day if the place is clean and nothing is damaged or missing." },
    { q: "What are the check-in and check-out times?", a: `Check-in ${time12(p.checkInTime, "en")}, check-out ${time12(p.checkOutTime, "en")}.` },
    { q: "When is my booking confirmed?", a: `Once we reply on WhatsApp. Your dates are held as soon as you send the form.` },
    { q: "Can I check in early or check out late?", a: "Yes if no other guests are due. Mention it in your note or on WhatsApp." },
  ];
}

import type { Locale } from "./messages";

type FaqProperty = { baseRate: number; deposit: number; checkInTime: string; checkOutTime: string };

function time12(t: string, locale: Locale) {
  const [h, m] = t.split(":").map(Number);
  const hh = h % 12 || 12;
  const mm = `:${String(m || 0).padStart(2, "0")}`;
  if (locale === "en") return `${hh}${mm} ${h < 12 ? "AM" : "PM"}`;
  return `${hh}${mm} ${h < 12 ? "pagi" : h === 12 ? "tengah hari" : h < 19 ? "petang" : "malam"}`;
}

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

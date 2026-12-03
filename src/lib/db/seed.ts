import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { Db } from "./index";
import { properties, rooms, admins, images } from "./schema";

export const INDERA_EXTRAS = {
  shortName: "Jafri's Homestay",
  area: "Indera Sempurna, Kuantan",
  taglineBm: "Satu rumah untuk satu keluarga.",
  taglineEn: "A whole house for the family.",
  nearby: JSON.stringify([
    { bm: "7-Eleven, dobi, kedai runcit", en: "7-Eleven, laundrette, grocer", dist: "3 min" },
    { bm: "Pasaraya & MR DIY", en: "Supermarket & MR DIY", dist: "3 min" },
    { bm: "Tanjung Lumpur", en: "Tanjung Lumpur", dist: "10 km" },
    { bm: "Bandar Kuantan", en: "Kuantan town", dist: "15 km" },
    { bm: "Hospital HTAA", en: "HTAA Hospital", dist: "15 km" },
    { bm: "Pantai Teluk Cempedak", en: "Teluk Cempedak beach", dist: "18 km" },
  ]),
};

/**
 * Aviey Premium Stay, a condo unit at Arabian Bay Resort, Gambang.
 * Only facts from the owner's own WhatsApp templates. Safety box codes and the
 * bank account are deliberately NOT stored here: they go to guests privately.
 * Rooms are left empty for the owner to fill in under Admin > House info.
 */
export function seedGambang(db: Db) {
  db.insert(properties)
    .values({
      slug: "arabian-bay-gambang",
      name: "Aviey Premium Stay @ Arabian Bay Gambang",
      shortName: "Aviey Premium Stay",
      kind: "condo",
      area: "Arabian Bay Resort, Gambang",
      taglineBm: "Keselesaan keluarga, penginapan pilihan anda.",
      taglineEn: "Family comfort, your stay of choice.",
      descriptionBm:
        "Unit kondo di Arabian Bay Resort, Gambang. Blok A, Tingkat 8, betul-betul menghadap lif. Ambil kunci sendiri di safety box dan nikmati kolam renang resort.",
      descriptionEn:
        "A condo unit at Arabian Bay Resort, Gambang. Block A, level 8, right across from the lift. Let yourself in with the key safe and use the resort pool.",
      address: "Unit 1803, Blok A, Tingkat 8, Arabian Bay Resort, Gambang, Pahang",
      lat: 3.704444,
      lng: 103.048538,
      checkInTime: "14:00",
      checkOutTime: "12:00",
      deposit: 100,
      baseRate: 200,
      weekendRate: 200,
      contacts: JSON.stringify([
        { name: "Viey", phone: "0129686345" },
        { name: "Jafri", phone: "0139609557" },
      ]),
      rules: JSON.stringify([
        { icon: "login", bm: "Check-in jam 2:00 petang", en: "Check-in at 2:00 PM" },
        { icon: "logout", bm: "Check-out jam 12:00 tengah hari", en: "Check-out at 12:00 noon" },
        {
          icon: "wallet",
          bm: "Deposit RM100 semasa tempahan, dipulangkan pada hari check-out jika bersih, tidak bersepah, tiada kerosakan dan kehilangan",
          en: "RM100 deposit at booking, refunded on check-out day if the unit is clean, tidy and nothing is damaged or missing",
        },
        {
          icon: "wallet",
          bm: "Baki bayaran boleh dibuat sehari sebelum check-in. Hantar slip bagi setiap bayaran",
          en: "The balance can be paid the day before check-in. Send the slip for every payment",
        },
        {
          icon: "key",
          bm: "Kunci di safety box pintu sisi. Nombor diberi pada hari check-in selepas bayaran penuh",
          en: "The key is in the safe by the side door. The code is sent on check-in day after full payment",
        },
        {
          icon: "sparkles",
          bm: "Semasa check-out: ikat plastik sampah, matikan suis, letak kunci kembali dalam safety box",
          en: "At check-out: tie up the rubbish bags, switch everything off, return the key to the safe",
        },
      ]),
      amenities: JSON.stringify([
        { icon: "pool", category: "lain", bm: "Kolam renang resort (8 pagi hingga 7 petang, tutup Isnin)", en: "Resort pool (8am to 7pm, closed Mondays)" },
        { icon: "key", category: "lain", bm: "Masuk sendiri dengan safety box", en: "Self check-in with a key safe" },
      ]),
      nearby: "[]",
    })
    .run();
}

export function seed(db: Db) {
  const username = process.env.ADMIN_USER || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const hash = bcrypt.hashSync(password, 10);

  db.insert(properties)
    .values({
      slug: "indera-sempurna",
      ...INDERA_EXTRAS,
      name: "Jafri's Homestay Indera Sempurna",
      descriptionBm:
        "Rumah Semi-D 3 bilik yang selesa di Perkampungan Indera Sempurna, Kuantan — tempat terbaik untuk berehat bersama keluarga. Lokasi tenang, 15 minit ke Bandar Kuantan, berdekatan Teluk Cempedak dan Tanjung Lumpur.",
      descriptionEn:
        "A comfortable 3-bedroom semi-D house in Perkampungan Indera Sempurna, Kuantan — perfect for a family getaway. Quiet neighbourhood, 15 minutes to Kuantan town, near Teluk Cempedak and Tanjung Lumpur.",
      address:
        "No 2, Lorong 66, Perkampungan Indera Sempurna, Kuantan, Pahang",
      lat: 3.734386,
      lng: 103.259888,
      maxGuests: 10,
      checkInTime: "14:00",
      checkOutTime: "12:00",
      deposit: 50,
      baseRate: 200,
      weekendRate: 200,
      contacts: JSON.stringify([
        { name: "Jafri", phone: "0139609557" },
        { name: "Viey", phone: "0129686345" },
      ]),
      rules: JSON.stringify([
        {
          icon: "login",
          bm: "Check-in jam 2:00 petang",
          en: "Check-in at 2:00 PM",
        },
        {
          icon: "logout",
          bm: "Check-out jam 12:00 tengah hari",
          en: "Check-out at 12:00 noon",
        },
        {
          icon: "wallet",
          bm: "Deposit keselamatan RM50 semasa booking, dikembalikan semasa check-out jika tiada kerosakan",
          en: "RM50 security deposit at booking, refunded at check-out if nothing is damaged",
        },
        {
          icon: "clock",
          bm: "Permintaan extra time mesti dimaklumkan terlebih dahulu",
          en: "Extra time must be requested in advance",
        },
        {
          icon: "users",
          bm: "Maksimum 10 tetamu — lebih daripada itu perlukan kebenaran owner",
          en: "Maximum 10 guests — more requires owner's permission",
        },
      ]),
      amenities: JSON.stringify([
        { icon: "bed", category: "bilik", bm: "2 set tilam", en: "2 mattresses" },
        { icon: "sofa", category: "bilik", bm: "Sofa & sofa bed", en: "Sofa & sofa bed" },
        { icon: "armchair", category: "bilik", bm: "Lazy chair", en: "Lazy chair" },
        { icon: "shirt", category: "bilik", bm: "Perabot di setiap bilik", en: "Furniture in every room" },
        { icon: "refrigerator", category: "dapur", bm: "Peti sejuk", en: "Refrigerator" },
        { icon: "cooking-pot", category: "dapur", bm: "Dapur & gas", en: "Kitchen & gas stove" },
        { icon: "utensils", category: "dapur", bm: "Kabinet dapur", en: "Kitchen cabinets" },
        { icon: "rice", category: "dapur", bm: "Periuk nasi", en: "Rice cooker" },
        { icon: "kettle", category: "dapur", bm: "Cerek elektrik", en: "Electric kettle" },
        { icon: "washing-machine", category: "dapur", bm: "Mesin basuh", en: "Washing machine" },
        { icon: "droplets", category: "dapur", bm: "Penapis air Coway", en: "Coway water filter" },
        { icon: "tv", category: "hiburan", bm: "TV & Astro NJOI", en: "TV & Astro NJOI" },
        { icon: "utensils", category: "lain", bm: "Set meja makan", en: "Dining table set" },
        { icon: "iron", category: "lain", bm: "Seterika & iron board", en: "Iron & iron board" },
        { icon: "wind", category: "lain", bm: "Hair dryer", en: "Hair dryer" },
      ]),
    })
    .run();

  const prop = db.select().from(properties).all()[0];

  db.insert(rooms)
    .values([
      {
        propertyId: prop.id,
        name: "Ruang Tamu",
        nameEn: "Living Room",
        bed: "",
        hasAircond: true,
        hasFan: false,
        sort: 0,
      },
      {
        propertyId: prop.id,
        name: "Bilik 1",
        nameEn: "Room 1",
        bed: "1 katil queen",
        hasAircond: true,
        hasFan: true,
        sort: 1,
      },
      {
        propertyId: prop.id,
        name: "Bilik 2",
        nameEn: "Room 2",
        bed: "1 katil queen",
        hasAircond: false,
        hasFan: true,
        sort: 2,
      },
      {
        propertyId: prop.id,
        name: "Bilik 3",
        nameEn: "Room 3",
        bed: "1 katil queen",
        hasAircond: false,
        hasFan: true,
        sort: 3,
      },
    ])
    .run();

  // Photos may or may not exist yet; register them only if present.
  const photoMap: { file: string; roomSort: number | null; caption: string }[] = [
    { file: "exterior.jpg", roomSort: null, caption: "Paparan luar rumah" },
    { file: "living-room.jpg", roomSort: 0, caption: "Ruang tamu" },
    { file: "bilik-1.jpg", roomSort: 1, caption: "Bilik 1" },
    { file: "bilik-2.jpg", roomSort: 2, caption: "Bilik 2" },
    { file: "bilik-3.jpg", roomSort: 3, caption: "Bilik 3" },
  ];
  const roomRows = db.select().from(rooms).all();
  let sort = 0;
  for (const p of photoMap) {
    const exts = ["jpg", "jpeg", "png", "webp", "avif"];
    const found = exts.find((e) =>
      fs.existsSync(
        path.join(process.cwd(), "public", "photos", `${p.file.split(".")[0]}.${e}`)
      )
    );
    if (!found) continue;
    const roomRow =
      p.roomSort !== null ? roomRows.find((r) => r.sort === p.roomSort) : null;
    db.insert(images)
      .values({
        propertyId: prop.id,
        roomId: roomRow?.id ?? null,
        path: `/photos/${p.file.split(".")[0]}.${found}`,
        caption: p.caption,
        sort: sort++,
      })
      .run();
  }

  db.insert(admins).values({ username, passwordHash: hash }).run();
  seedGambang(db);
}

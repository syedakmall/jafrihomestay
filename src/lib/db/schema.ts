import {
  sqliteTable,
  text,
  integer,
  real,
  index,
} from "drizzle-orm/sqlite-core";

export const properties = sqliteTable("properties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  descriptionBm: text("description_bm").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  address: text("address").notNull().default(""),
  lat: real("lat").notNull().default(0),
  lng: real("lng").notNull().default(0),
  maxGuests: integer("max_guests").notNull().default(10),
  checkInTime: text("check_in_time").notNull().default("14:00"),
  checkOutTime: text("check_out_time").notNull().default("12:00"),
  deposit: integer("deposit").notNull().default(50),
  baseRate: integer("base_rate").notNull().default(200),
  weekendRate: integer("weekend_rate").notNull().default(200),
  contacts: text("contacts").notNull().default("[]"), // JSON [{name, phone}]
  rules: text("rules").notNull().default("[]"), // JSON [{icon, bm, en}]
  amenities: text("amenities").notNull().default("[]"), // JSON [{icon, category, bm, en}]
  shortName: text("short_name").notNull().default(""),
  kind: text("kind").notNull().default("house"), // house | condo (picks the drawing shown before photos exist)
  area: text("area").notNull().default(""),
  taglineBm: text("tagline_bm").notNull().default(""),
  taglineEn: text("tagline_en").notNull().default(""),
  nearby: text("nearby").notNull().default("[]"), // JSON [{bm, en, dist}]
});

export const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  propertyId: integer("property_id")
    .notNull()
    .references(() => properties.id),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  bed: text("bed").notNull().default(""),
  hasAircond: integer("has_aircond", { mode: "boolean" }).notNull().default(false),
  hasFan: integer("has_fan", { mode: "boolean" }).notNull().default(true),
  sort: integer("sort").notNull().default(0),
});

export const images = sqliteTable(
  "images",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    roomId: integer("room_id").references(() => rooms.id),
    path: text("path").notNull(),
    caption: text("caption").notNull().default(""),
    sort: integer("sort").notNull().default(0),
  },
  (t) => [index("images_property_idx").on(t.propertyId)]
);

export const rateOverrides = sqliteTable(
  "rate_overrides",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    startDate: text("start_date").notNull(), // YYYY-MM-DD
    endDate: text("end_date").notNull(),
    rate: integer("rate").notNull(),
    label: text("label").notNull().default(""),
  },
  (t) => [index("rate_overrides_property_idx").on(t.propertyId)]
);

export const blockedDates = sqliteTable(
  "blocked_dates",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    date: text("date").notNull(), // YYYY-MM-DD
    reason: text("reason").notNull().default(""),
  },
  (t) => [index("blocked_dates_property_idx").on(t.propertyId, t.date)]
);

export const bookings = sqliteTable(
  "bookings",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ref: text("ref").notNull().unique(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    guestName: text("guest_name").notNull(),
    phone: text("phone").notNull(),
    checkIn: text("check_in").notNull(), // YYYY-MM-DD
    checkOut: text("check_out").notNull(), // YYYY-MM-DD
    guests: integer("guests").notNull().default(1),
    total: integer("total").notNull().default(0),
    deposit: integer("deposit").notNull().default(0),
    depositRefunded: integer("deposit_refunded", { mode: "boolean" })
      .notNull()
      .default(false),
    status: text("status").notNull().default("pending"), // pending | confirmed | cancelled | completed
    notes: text("notes").notNull().default(""),
    createdAt: text("created_at")
      .notNull()
      .$defaultFn(() => new Date().toISOString()),
  },
  (t) => [
    index("bookings_property_idx").on(t.propertyId),
    index("bookings_status_idx").on(t.status),
  ]
);

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export type Property = typeof properties.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type ImageRow = typeof images.$inferSelect;
export type RateOverride = typeof rateOverrides.$inferSelect;
export type BlockedDate = typeof blockedDates.$inferSelect;
export type Booking = typeof bookings.$inferSelect;

import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  index,
  customType,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "bytea",
});

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  descriptionBm: text("description_bm").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  address: text("address").notNull().default(""),
  lat: doublePrecision("lat").notNull().default(0),
  lng: doublePrecision("lng").notNull().default(0),
  maxGuests: integer("max_guests").notNull().default(10),
  checkInTime: text("check_in_time").notNull().default("14:00"),
  checkOutTime: text("check_out_time").notNull().default("12:00"),
  deposit: integer("deposit").notNull().default(50),
  baseRate: integer("base_rate").notNull().default(200),
  weekendRate: integer("weekend_rate").notNull().default(200),
  contacts: text("contacts").notNull().default("[]"),
  rules: text("rules").notNull().default("[]"),
  amenities: text("amenities").notNull().default("[]"),
  shortName: text("short_name").notNull().default(""),
  kind: text("kind").notNull().default("house"),
  area: text("area").notNull().default(""),
  taglineBm: text("tagline_bm").notNull().default(""),
  taglineEn: text("tagline_en").notNull().default(""),
  nearby: text("nearby").notNull().default("[]"),
  tourVideo: text("tour_video").notNull().default(""),
});

export const rooms = pgTable(
  "rooms",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    name: text("name").notNull(),
    nameEn: text("name_en").notNull().default(""),
    bed: text("bed").notNull().default(""),
    hasAircond: boolean("has_aircond").notNull().default(false),
    hasFan: boolean("has_fan").notNull().default(true),
    sort: integer("sort").notNull().default(0),
  },
  (t) => [index("rooms_property_idx").on(t.propertyId)]
);

export const images = pgTable(
  "images",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    roomId: integer("room_id").references(() => rooms.id),
    path: text("path").notNull(),
    caption: text("caption").notNull().default(""),
    sort: integer("sort").notNull().default(0),
  },
  (t) => [index("images_property_idx").on(t.propertyId), index("images_room_idx").on(t.roomId)]
);

export const rateOverrides = pgTable(
  "rate_overrides",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    rate: integer("rate").notNull(),
    label: text("label").notNull().default(""),
  },
  (t) => [index("rate_overrides_property_idx").on(t.propertyId)]
);

export const blockedDates = pgTable(
  "blocked_dates",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    date: text("date").notNull(),
    reason: text("reason").notNull().default(""),
  },
  (t) => [index("blocked_dates_property_idx").on(t.propertyId, t.date)]
);

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    ref: text("ref").notNull().unique(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id),
    guestName: text("guest_name").notNull(),
    phone: text("phone").notNull(),
    checkIn: text("check_in").notNull(),
    checkOut: text("check_out").notNull(),
    guests: integer("guests").notNull().default(1),
    total: integer("total").notNull().default(0),
    deposit: integer("deposit").notNull().default(0),
    depositPaid: boolean("deposit_paid").notNull().default(false),
    depositPaidAt: text("deposit_paid_at").notNull().default(""),
    depositRefunded: boolean("deposit_refunded").notNull().default(false),
    receiptPath: text("receipt_path").notNull().default(""),
    status: text("status").notNull().default("pending"),
    channel: text("channel").notNull().default("website"),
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

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export const uploads = pgTable("uploads", {
  name: text("name").primaryKey(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Property = typeof properties.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type ImageRow = typeof images.$inferSelect;
export type RateOverride = typeof rateOverrides.$inferSelect;
export type BlockedDate = typeof blockedDates.$inferSelect;
export type Booking = typeof bookings.$inferSelect;

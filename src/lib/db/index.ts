import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { seed, seedGambang, INDERA_EXTRAS } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "homestay.db");

declare global {
  var __jafriDb: ReturnType<typeof createDb> | undefined;
}

function createDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });

  // Auto-create tables + seed on first run
  const hasTable = sqlite
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='properties'"
    )
    .get();
  if (!hasTable) {
    createTables(sqlite);
    seed(db);
    addCoverPhotos(sqlite);
    addRoomPhotos(sqlite);
    sqlite.pragma(`user_version = ${SCHEMA_VERSION}`);
  }
  return db;
}

const SCHEMA_VERSION = 4;

/** Upgrades an existing database in place. Safe to run on every start. */
function migrate(db: ReturnType<typeof drizzle<typeof schema>> & { $client: Database.Database }) {
  const sqlite = db.$client;
  const version = sqlite.pragma("user_version", { simple: true }) as number;
  if (version >= SCHEMA_VERSION) return;
  if (version < 2) migrateV2(db);
  if (version < 3) addCoverPhotos(sqlite);
  if (version < 4) addRoomPhotos(sqlite);
  sqlite.pragma(`user_version = ${SCHEMA_VERSION}`);
}

/** v3: cover photos shipped in public/photos/<slug>.webp, for stays that have no cover yet. */
function addCoverPhotos(sqlite: Database.Database) {
  const props = sqlite.prepare("SELECT id, slug FROM properties").all() as { id: number; slug: string }[];
  for (const p of props) {
    const file = ["webp", "jpg", "jpeg", "png"].map((e) => `${p.slug}.${e}`).find((f) => fs.existsSync(path.join(process.cwd(), "public", "photos", f)));
    if (!file) continue;
    const hasCover = sqlite.prepare("SELECT 1 FROM images WHERE property_id = ? AND room_id IS NULL").get(p.id);
    if (hasCover) continue;
    // sort -1 so it sits before any existing photos
    sqlite
      .prepare("INSERT INTO images (property_id, room_id, path, caption, sort) VALUES (?, NULL, ?, ?, -1)")
      .run(p.id, `/photos/${file}`, p.slug === "arabian-bay-gambang" ? "Arabian Bay Resort, Gambang" : "Kawasan perumahan Indera Sempurna");
  }
}

/** v4: room photos shipped as public/photos/<slug>-room-<sort>.webp, for rooms that have no photo yet. */
function addRoomPhotos(sqlite: Database.Database) {
  const rows = sqlite
    .prepare("SELECT r.id, r.name, r.sort, r.property_id, p.slug FROM rooms r JOIN properties p ON p.id = r.property_id")
    .all() as { id: number; name: string; sort: number; property_id: number; slug: string }[];
  for (const r of rows) {
    const file = ["webp", "jpg", "jpeg", "png"]
      .map((e) => `${r.slug}-room-${r.sort}.${e}`)
      .find((f) => fs.existsSync(path.join(process.cwd(), "public", "photos", f)));
    if (!file) continue;
    if (sqlite.prepare("SELECT 1 FROM images WHERE room_id = ?").get(r.id)) continue;
    sqlite
      .prepare("INSERT INTO images (property_id, room_id, path, caption, sort) VALUES (?, ?, ?, ?, ?)")
      .run(r.property_id, r.id, `/photos/${file}`, r.name, r.sort + 1);
  }
}

function migrateV2(db: ReturnType<typeof drizzle<typeof schema>> & { $client: Database.Database }) {
  const sqlite = db.$client;

  // v2: per-property copy + second homestay (Arabian Bay Gambang)
  const cols = new Set((sqlite.prepare("PRAGMA table_info(properties)").all() as { name: string }[]).map((c) => c.name));
  const add: [string, string][] = [
    ["short_name", "TEXT NOT NULL DEFAULT ''"],
    ["kind", "TEXT NOT NULL DEFAULT 'house'"],
    ["area", "TEXT NOT NULL DEFAULT ''"],
    ["tagline_bm", "TEXT NOT NULL DEFAULT ''"],
    ["tagline_en", "TEXT NOT NULL DEFAULT ''"],
    ["nearby", "TEXT NOT NULL DEFAULT '[]'"],
  ];
  sqlite.transaction(() => {
    for (const [name, def] of add) if (!cols.has(name)) sqlite.exec(`ALTER TABLE properties ADD COLUMN ${name} ${def}`);
    sqlite
      .prepare(
        "UPDATE properties SET short_name=?, kind='house', area=?, tagline_bm=?, tagline_en=?, nearby=? WHERE slug='indera-sempurna' AND short_name=''"
      )
      .run(INDERA_EXTRAS.shortName, INDERA_EXTRAS.area, INDERA_EXTRAS.taglineBm, INDERA_EXTRAS.taglineEn, INDERA_EXTRAS.nearby);
    const hasGambang = sqlite.prepare("SELECT 1 FROM properties WHERE slug='arabian-bay-gambang'").get();
    if (!hasGambang) seedGambang(db);
  })();
}

function createTables(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description_bm TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      lat REAL NOT NULL DEFAULT 0,
      lng REAL NOT NULL DEFAULT 0,
      max_guests INTEGER NOT NULL DEFAULT 10,
      check_in_time TEXT NOT NULL DEFAULT '14:00',
      check_out_time TEXT NOT NULL DEFAULT '12:00',
      deposit INTEGER NOT NULL DEFAULT 50,
      base_rate INTEGER NOT NULL DEFAULT 200,
      weekend_rate INTEGER NOT NULL DEFAULT 200,
      contacts TEXT NOT NULL DEFAULT '[]',
      rules TEXT NOT NULL DEFAULT '[]',
      amenities TEXT NOT NULL DEFAULT '[]',
      short_name TEXT NOT NULL DEFAULT '',
      kind TEXT NOT NULL DEFAULT 'house',
      area TEXT NOT NULL DEFAULT '',
      tagline_bm TEXT NOT NULL DEFAULT '',
      tagline_en TEXT NOT NULL DEFAULT '',
      nearby TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      name TEXT NOT NULL,
      name_en TEXT NOT NULL DEFAULT '',
      bed TEXT NOT NULL DEFAULT '',
      has_aircond INTEGER NOT NULL DEFAULT 0,
      has_fan INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      room_id INTEGER REFERENCES rooms(id),
      path TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX images_property_idx ON images(property_id);
    CREATE TABLE rate_overrides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      rate INTEGER NOT NULL,
      label TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX rate_overrides_property_idx ON rate_overrides(property_id);
    CREATE TABLE blocked_dates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      date TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX blocked_dates_property_idx ON blocked_dates(property_id, date);
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref TEXT NOT NULL UNIQUE,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      guest_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      guests INTEGER NOT NULL DEFAULT 1,
      total INTEGER NOT NULL DEFAULT 0,
      deposit INTEGER NOT NULL DEFAULT 0,
      deposit_refunded INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX bookings_property_idx ON bookings(property_id);
    CREATE INDEX bookings_status_idx ON bookings(status);
    CREATE TABLE admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    );
  `);
}

// Module-level (not global) so a dev hot reload re-checks migrations on the cached connection.
let migrated = false;

export function getDb() {
  if (!globalThis.__jafriDb) {
    globalThis.__jafriDb = createDb();
  }
  if (!migrated) {
    migrate(globalThis.__jafriDb);
    migrated = true;
  }
  return globalThis.__jafriDb;
}

export type Db = ReturnType<typeof createDb>;
export { schema };

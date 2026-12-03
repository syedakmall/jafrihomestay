<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Pahang Homestay

Booking site and admin for two homestays in Pahang, Malaysia:

- **Jafri's Homestay** (`/indera-sempurna`): semi-D house in Indera Sempurna, Kuantan.
- **Aviey Premium Stay** (`/arabian-bay-gambang`): condo unit at Arabian Bay Resort, Gambang.

Guests pick dates, the booking is saved as `pending`, and WhatsApp opens with a prefilled message to the host. There is no online payment. The owner confirms or declines bookings in `/admin`.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript.
- Tailwind CSS v4. Tokens live in `src/app/globals.css`, with no `tailwind.config`.
- SQLite via `better-sqlite3` + Drizzle ORM. The database file is `data/homestay.db` and is not committed.
- `react-day-picker` v10 for calendars, `react-leaflet` with OpenStreetMap tiles for maps, `lucide-react` for icons.
- Auth: a single admin user with a bcrypt hash and a JWT cookie (`jose`). `src/proxy.ts` (the Next 16 name for middleware) guards `/admin`.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000, creates + seeds the DB on first run
npm run build    # production build, also type-checks
npm run lint
npx tsc --noEmit
```

## Layout

```
src/
  app/
    page.tsx                  home: lists every stay + map with all pins
    [slug]/page.tsx           one stay
    [slug]/book/page.tsx      booking flow for that stay (?in=YYYY-MM-DD preselects check-in)
    book/page.tsx             old link, redirects to /
    api/bookings/route.ts     POST: validate, check overlap/blocked, insert, return wa.me URL
    admin/(protected)/...     Today, Bookings, Calendar, Prices, House info, Photos
    admin/login/              login form
  components/
    site/                     public site (SiteShell, HomeShell, BookingShell + sections)
    admin/                    admin clients + ui.tsx (buttons, inputs, StatusPill, helpers)
    icons.ts                  icon keys used in amenities/rules JSON -> lucide icons
  lib/
    db/schema.ts              Drizzle tables
    db/index.ts               connection, table creation, seed, versioned migrations
    db/seed.ts                both stays' seed data
    db/queries.ts             reads + pricing on the server
    pricing.ts                pure date/price helpers (client + server)
    admin/actions.ts          all admin server actions (each calls requireAdmin())
    admin/current.ts          which stay the admin is managing (cookie)
    wa.ts                     WhatsApp number/link helpers
  i18n/                       BM (default) + EN strings, LocaleProvider
public/photos/                cover + room photos shipped with the repo
```

## How things work

- **Multi-property.** Everything is keyed by `property_id`. The admin picks a stay in the sidebar switcher, stored in a cookie and read with `getAdminProperty()`. Admin pages must use that, not `getDefaultProperty()`.
- **Copy per stay.** The headline (`tagline_bm/en`), area, description, rules, amenities, nearby places and rooms come from the database. The FAQ is generated from each stay's price, deposit and times in `faqsFor()`. Do not hardcode facts about one stay in shared components.
- **Pricing.** `rateFor()` checks special ranges first, then uses the weekend rate for Friday and Saturday nights, then the base rate. Keep `src/lib/pricing.ts` and `queries.ts` in agreement.
- **Availability.** A night is taken when a `pending` or `confirmed` booking covers it, or the date is blocked. The check-out day is free for the next check-in.
- **Migrations.** `src/lib/db/index.ts` uses `PRAGMA user_version`. To change the schema, add a step (`if (version < N) ...`), bump `SCHEMA_VERSION`, update `createTables` for fresh installs, and update `schema.ts`. Steps must be idempotent.
- **Photos.** On startup, `public/photos/<slug>.webp` becomes a stay's cover and `<slug>-room-<sort>.webp` becomes a room photo, but only where none exists. Admin uploads go to `public/uploads/`.
- **Pages render per request.** They call `await connection()` because availability changes with every booking.

## Rules

- **Never open `data/homestay.db` from a separate script while `next dev` is running.** Closing that connection can delete the WAL from under the server, and its writes then vanish. Put data changes in a migration step or a server action.
- **Do not put private guest info on public pages:** safety box codes, bank account numbers, owners' full names. These are sent to guests on WhatsApp.
- **Do not invent facts** (room counts, distances, amenities). Leave a field empty, and let the UI hide it, until the owner fills it in through Admin > House info.
- **Design follows the "hallmark" rules.** Colours and fonts only through tokens in `globals.css`. Tokens are named by role (`paper`, `well`, `tint`, `accent`, `go`, `ink`), so a palette change edits only the values. Use at most two font families (Bricolage Grotesque display, Instrument Sans body) and three weights. No eyebrow labels or tracked caps. No em dashes in UI copy. Animate only transform and opacity, with reduced-motion fallbacks. One filled orange primary action per screen.
- **Copy says "kami" / "us"**, not a host's name. Bookings still go to each stay's first contact.
- **Server actions** must call `requireAdmin()` and `revalidatePath` what they change.
- Run `npx tsc --noEmit` and `npm run lint` before you finish.

# Pahang Homestay

Booking website and admin for two homestays in Pahang, Malaysia:

- **Jafri's Homestay**, a semi-D house in Indera Sempurna, Kuantan
- **Aviey Premium Stay**, a condo unit at Arabian Bay Resort, Gambang

Live at https://jafrihomestay.gelung.dev

## How it works

1. A guest opens a stay, picks free dates and sends the booking form.
2. The booking is saved as **pending** and WhatsApp opens with a ready message to the host.
3. The owner confirms or declines it in **/admin**. There is no online payment.

In the admin the owner can also block dates, set prices, edit house info, upload photos, keep a ledger and print receipts. Each stay is managed on its own, using the stay switcher in the sidebar.

## Built with

- Next.js 16, React 19, TypeScript, Tailwind CSS 4
- Supabase Postgres with Drizzle ORM
- Cloudflare Workers (through OpenNext) for hosting
- Leaflet and OpenStreetMap for maps

## Setup

You need Node.js 20 or newer and a Supabase project.

### 1. Install

```bash
git clone https://github.com/syedakmall/jafrihomestay.git
cd jafrihomestay
npm install
```

### 2. Set up the database

In the Supabase SQL editor, run these files in order:

1. `supabase/migrations/20261206000001_init.sql` creates the tables.
2. `supabase/migrations/20261206000002_app_role.sql` creates the `jafri_app` role the app logs in as.
3. `supabase/seed.sql` adds both stays, their rooms and photos.

Then give the app role a password:

```sql
alter role jafri_app password 'choose-a-strong-password';
```

### 3. Create the admin login

Make a password hash:

```bash
node -e "console.log(require('bcryptjs').hashSync('your-admin-password', 10))"
```

Then add the admin in the SQL editor:

```sql
insert into admins (username, password_hash) values ('admin', '<paste the hash here>');
```

### 4. Add your settings

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable         | What to put                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`   | Supabase **session pooler** URL (port 5432) for `jafri_app`, using the password from step 2         |
| `SESSION_SECRET` | Any long random string, for example from `openssl rand -base64 32`                                  |

Use the session pooler on port 5432, not the transaction pooler on 6543.

### 5. Run it

```bash
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin

Your local copy uses whatever database `DATABASE_URL` points to. If that is the live database, any test booking you make is real, so delete it afterwards.

## Deploy

The site runs on Cloudflare Workers and connects straight to Supabase with the same `DATABASE_URL` as your `.env`.

First time only:

```bash
npx wrangler login
```

```bash
npx wrangler secret put SESSION_SECRET
```

```bash
npx wrangler secret put DATABASE_URL
```

Then, for every release:

```bash
npm run deploy
```

Pushing to GitHub does not deploy. Run `npm run deploy` to update the live site.

## Commands

| Command            | What it does                              |
| ------------------ | ----------------------------------------- |
| `npm run dev`      | Start the local server                    |
| `npm run build`    | Production build, also checks types       |
| `npm run lint`     | Check the code with ESLint                |
| `npm run preview`  | Run the Cloudflare build locally          |
| `npm run deploy`   | Build and deploy to Cloudflare Workers    |

## Folders

```
src/app/            pages and routes (site, booking, admin, API)
src/components/     UI for the site and the admin
src/lib/            shared logic: pricing, dates, bookings, database
supabase/           database migrations and seed data
public/photos/      photos and tour video shipped with the site
```

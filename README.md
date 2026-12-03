# Pahang Homestay

Booking website and admin for two homestays in Pahang:

- **Jafri's Homestay**, Indera Sempurna, Kuantan
- **Aviey Premium Stay**, Arabian Bay Resort, Gambang

Guests pick their dates and send the booking, then WhatsApp opens with the details. The owner confirms bookings, blocks dates, sets prices and uploads photos at `/admin`.

## Run it

```bash
npm install
cp .env.example .env    # then set your own admin password and secret
npm run dev
```

Open http://localhost:3000. The database (`data/homestay.db`) is created and filled with both stays on the first run.

Admin: http://localhost:3000/admin, using `ADMIN_USER` / `ADMIN_PASSWORD` from `.env`.

## Settings

| Variable         | What it does                        |
| ---------------- | ----------------------------------- |
| `ADMIN_USER`     | Admin username (used on first run)  |
| `ADMIN_PASSWORD` | Admin password (used on first run)  |
| `SESSION_SECRET` | Signs the admin login cookie        |

## Built with

Next.js 16, React 19, Tailwind CSS 4, SQLite with Drizzle, Leaflet and OpenStreetMap.

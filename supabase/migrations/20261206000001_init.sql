-- Pahang Homestay schema. Dates are stored as YYYY-MM-DD text, matching the app.
-- Every table has RLS on with no anon/authenticated policies, so the public
-- Supabase API (anon key) cannot read or write anything. The app connects as
-- its own role, jafri_app (see the next migration).

create table properties (
  id serial primary key,
  slug text not null unique,
  name text not null,
  description_bm text not null default '',
  description_en text not null default '',
  address text not null default '',
  lat double precision not null default 0,
  lng double precision not null default 0,
  max_guests integer not null default 10,
  check_in_time text not null default '14:00',
  check_out_time text not null default '12:00',
  deposit integer not null default 50,
  base_rate integer not null default 200,
  weekend_rate integer not null default 200,
  contacts text not null default '[]',
  rules text not null default '[]',
  amenities text not null default '[]',
  short_name text not null default '',
  kind text not null default 'house',
  area text not null default '',
  tagline_bm text not null default '',
  tagline_en text not null default '',
  nearby text not null default '[]',
  tour_video text not null default ''
);

create table rooms (
  id serial primary key,
  property_id integer not null references properties(id),
  name text not null,
  name_en text not null default '',
  bed text not null default '',
  has_aircond boolean not null default false,
  has_fan boolean not null default true,
  sort integer not null default 0
);
create index rooms_property_idx on rooms(property_id);

create table images (
  id serial primary key,
  property_id integer not null references properties(id),
  room_id integer references rooms(id),
  path text not null,
  caption text not null default '',
  sort integer not null default 0
);
create index images_property_idx on images(property_id);
create index images_room_idx on images(room_id);

create table rate_overrides (
  id serial primary key,
  property_id integer not null references properties(id),
  start_date text not null,
  end_date text not null,
  rate integer not null,
  label text not null default ''
);
create index rate_overrides_property_idx on rate_overrides(property_id);

create table blocked_dates (
  id serial primary key,
  property_id integer not null references properties(id),
  date text not null,
  reason text not null default ''
);
create index blocked_dates_property_idx on blocked_dates(property_id, date);

create table bookings (
  id serial primary key,
  ref text not null unique,
  property_id integer not null references properties(id),
  guest_name text not null,
  phone text not null,
  check_in text not null,
  check_out text not null,
  guests integer not null default 1,
  total integer not null default 0,
  deposit integer not null default 0,
  deposit_paid boolean not null default false,
  deposit_paid_at text not null default '',
  deposit_refunded boolean not null default false,
  receipt_path text not null default '',
  status text not null default 'pending',
  channel text not null default 'website',
  notes text not null default '',
  created_at text not null
);
create index bookings_property_idx on bookings(property_id);
create index bookings_status_idx on bookings(status);

create table admins (
  id serial primary key,
  username text not null unique,
  password_hash text not null
);

-- Admin uploads (photos, bank-in receipts), served by /uploads/<name>.
create table uploads (
  name text primary key,
  mime text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

alter table properties enable row level security;
alter table rooms enable row level security;
alter table images enable row level security;
alter table rate_overrides enable row level security;
alter table blocked_dates enable row level security;
alter table bookings enable row level security;
alter table admins enable row level security;
alter table uploads enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

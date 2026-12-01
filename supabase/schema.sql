-- Kangeyam Rekla Registration – Supabase / PostgreSQL schema
-- Run in Supabase SQL editor, then set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
-- The app talks to the DB only from the server using the service-role key; RLS is enabled
-- with NO public policies so the anon key cannot read/write anything directly.

create table if not exists users (
  id text primary key, email text unique not null, name text not null, phone text,
  password_hash text not null, role text not null default 'user' check (role in ('admin','user')),
  created_at timestamptz not null default now()
);

create table if not exists events (
  id text primary key, title_ta text not null, title_en text not null, date date not null,
  location text not null, location_ta text, venue_notes text, poster text, helpline text not null,
  organizer text, registration_open boolean not null default true, results_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists distances (
  id text primary key, event_id text not null references events(id) on delete cascade,
  division text not null check (division in ('general','prize')), distance_m integer not null, label text,
  category_ta text not null, category_en text not null, race_date date, fee numeric(10,2) not null default 0,
  cap integer, coupon_enabled boolean not null default false, coupon_required boolean not null default false,
  sort integer not null default 0, created_at timestamptz not null default now()
);
create index if not exists distances_event_idx on distances(event_id);

create table if not exists members (
  id text primary key, name text not null, name_ta text, village text not null, phone text not null,
  bull_name text, verified boolean not null default false, created_at timestamptz not null default now()
);

create table if not exists coupons (
  id text primary key, code text unique not null, event_id text references events(id) on delete cascade,
  distance_id text references distances(id) on delete cascade, kind text not null check (kind in ('percent','flat')),
  value numeric(10,2) not null, tier text, max_uses integer not null default 1, used_count integer not null default 0,
  active boolean not null default true, created_at timestamptz not null default now()
);

create table if not exists registrations (
  id text primary key, order_id text unique not null, receipt_no text unique,
  event_id text not null references events(id), distance_id text not null references distances(id),
  division text not null, user_id text references users(id), p1_member_id text not null references members(id),
  p2_member_id text references members(id), same_owner boolean not null default false, p1_phone text not null,
  p2_phone text, coupon_code text, base_fee numeric(10,2) not null, discount numeric(10,2) not null default 0,
  amount numeric(10,2) not null, status text not null default 'PENDING' check (status in ('PENDING','PAID','FAILED')),
  gateway text, payment_mode text, gateway_payment_id text, gateway_session text, paid_at timestamptz,
  whatsapp_status text, created_at timestamptz not null default now()
);
create index if not exists reg_event_idx on registrations(event_id);
create index if not exists reg_distance_idx on registrations(distance_id);
create index if not exists reg_session_idx on registrations(gateway_session);

create table if not exists results (
  id text primary key, event_id text not null references events(id) on delete cascade,
  distance_id text not null references distances(id) on delete cascade, rank integer not null, cart_no text,
  participant text not null, village text, bull_details text, time text not null,
  registration_id text references registrations(id), created_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key, registration_id text not null references registrations(id) on delete cascade,
  channel text not null default 'whatsapp', "to" text not null, status text not null, body text not null,
  response text, created_at timestamptz not null default now()
);

alter table users enable row level security;
alter table events enable row level security;
alter table distances enable row level security;
alter table members enable row level security;
alter table coupons enable row level security;
alter table registrations enable row level security;
alter table results enable row level security;
alter table notifications enable row level security;

-- Numeric columns come back as strings from PostgREST for numeric(10,2); the app coerces with Number().
-- First admin (password: change-me). Generate a hash locally with:
--   node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log('scrypt$'+s+'$'+c.scryptSync(process.argv[1],s,64).toString('hex'))" 'YourPassword'
-- insert into users (id,email,name,password_hash,role) values ('u-admin','admin@yourdomain.in','Admin','<hash>','admin');

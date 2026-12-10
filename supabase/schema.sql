-- =====================================================================
-- Karma-App (ÜK Modul 335) – Supabase-Schema
-- Im Supabase Dashboard unter "SQL Editor" einfügen und ausführen.
-- Reihenfolge: Tabellen -> View -> RLS -> Seed-Daten
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tabellen
-- ---------------------------------------------------------------------

-- Profile: Test-Profile (simulierter Login) und Bots
create table public.profiles (
  id             uuid primary key default gen_random_uuid(),
  name           text        not null check (length(trim(name)) > 0),
  is_bot         boolean     not null default false,
  warn_radius_m  integer     not null default 250 check (warn_radius_m between 50 and 1000),
  base_karma     integer     not null default 0,   -- Startwert für Demo-Daten
  created_at     timestamptz not null default now()
);

-- Letzter Standort pro Profil (ein Eintrag pro Profil, wird per Upsert aktualisiert)
create table public.locations (
  profile_id  uuid        primary key references public.profiles (id) on delete cascade,
  latitude    float8      not null check (latitude  between -90  and 90),
  longitude   float8      not null check (longitude between -180 and 180),
  updated_at  timestamptz not null default now()
);

-- Bewertungen: eine pro Paar, keine Selbstbewertung, Wert -1 oder +1
create table public.ratings (
  id               uuid        primary key default gen_random_uuid(),
  from_profile_id  uuid        not null references public.profiles (id) on delete cascade,
  to_profile_id    uuid        not null references public.profiles (id) on delete cascade,
  value            smallint    not null check (value in (-1, 1)),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint ratings_one_per_pair unique (from_profile_id, to_profile_id),
  constraint ratings_no_self      check  (from_profile_id <> to_profile_id)
);

create index ratings_to_profile_idx on public.ratings (to_profile_id);

-- updated_at automatisch setzen, wenn eine Bewertung geändert wird
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger ratings_set_updated_at
  before update on public.ratings
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- 2. View: Karma pro Profil (für Rangliste, Profil und Person)
-- ---------------------------------------------------------------------

create view public.profile_karma
with (security_invoker = true)   -- RLS der Tabellen gilt auch für die View
as
select
  p.id                                                   as profile_id,
  p.name,
  p.is_bot,
  p.base_karma + coalesce(sum(r.value), 0)::integer      as karma,
  count(r.id) filter (where r.value =  1)::integer       as positive,
  count(r.id) filter (where r.value = -1)::integer       as negative
from public.profiles p
left join public.ratings r on r.to_profile_id = p.id
group by p.id;


-- ---------------------------------------------------------------------
-- 3. Row Level Security
-- Der Login ist simuliert, die App nutzt nur den anon-Key.
-- Deshalb dürfen alle Clients lesen und schreiben (in der Doku erwähnt).
-- ---------------------------------------------------------------------

alter table public.profiles  enable row level security;
alter table public.locations enable row level security;
alter table public.ratings   enable row level security;

-- profiles
create policy "profiles: alle lesen"     on public.profiles for select to anon, authenticated using (true);
create policy "profiles: alle erstellen" on public.profiles for insert to anon, authenticated with check (true);
create policy "profiles: alle ändern"    on public.profiles for update to anon, authenticated using (true) with check (true);
create policy "profiles: alle löschen"   on public.profiles for delete to anon, authenticated using (true);

-- locations
create policy "locations: alle lesen"     on public.locations for select to anon, authenticated using (true);
create policy "locations: alle erstellen" on public.locations for insert to anon, authenticated with check (true);
create policy "locations: alle ändern"    on public.locations for update to anon, authenticated using (true) with check (true);
create policy "locations: alle löschen"   on public.locations for delete to anon, authenticated using (true);

-- ratings
create policy "ratings: alle lesen"     on public.ratings for select to anon, authenticated using (true);
create policy "ratings: alle erstellen" on public.ratings for insert to anon, authenticated with check (true);
create policy "ratings: alle ändern"    on public.ratings for update to anon, authenticated using (true) with check (true);
create policy "ratings: alle löschen"   on public.ratings for delete to anon, authenticated using (true);

-- API-Zugriff (Data API) auf Tabellen und View erlauben.
-- Nötig, falls "Grant API access to new tables automatically" beim Erstellen
-- des Projekts nicht angehakt war. Schadet nicht, wenn es angehakt war.
grant select, insert, update, delete on public.profiles  to anon, authenticated;
grant select, insert, update, delete on public.locations to anon, authenticated;
grant select, insert, update, delete on public.ratings   to anon, authenticated;
grant select on public.profile_karma to anon, authenticated;


-- ---------------------------------------------------------------------
-- 4. Seed-Daten (Namen und Karma wie in den Wireframes)
-- Mittelpunkt: Walzwerk Münchenstein/Arlesheim, Walzhalle (47.5088, 7.6167).
-- -> Koordinaten durch euren gewünschten Ort ersetzen.
-- Faustregel hier: 0.001 Breite ≈ 111 m, 0.001 Länge ≈ 75 m
-- ---------------------------------------------------------------------

insert into public.profiles (id, name, is_bot, base_karma) values
  ('00000000-0000-0000-0000-000000000001', 'Alex Weber',     false,  24),
  ('00000000-0000-0000-0000-000000000002', 'Lea Hoffmann',   false,  86),
  ('00000000-0000-0000-0000-000000000003', 'Bawan',          false, -2147483647),  -- fast integer-Minimum
  ('00000000-0000-0000-0000-000000000004', 'Ben Fischer',    true,   64),
  ('00000000-0000-0000-0000-000000000005', 'Jonas Becker',   true,   42),
  ('00000000-0000-0000-0000-000000000006', 'Mila Wagner',    true,   18);

insert into public.locations (profile_id, latitude, longitude) values
  ('00000000-0000-0000-0000-000000000001', 47.5088, 7.6167),  -- Alex:  Mittelpunkt
  ('00000000-0000-0000-0000-000000000002', 47.5071, 7.6184),  -- Lea:   ~230 m, im Warnradius
  ('00000000-0000-0000-0000-000000000003', 47.5093, 7.6170),  -- Bawan: ~60 m, im Warn- und Bewertungsradius (negativ)
  ('00000000-0000-0000-0000-000000000004', 47.5140, 7.6134),  -- Ben:   ~620 m, ausserhalb
  ('00000000-0000-0000-0000-000000000005', 47.5105, 7.6114),  -- Jonas: ~440 m, ausserhalb
  ('00000000-0000-0000-0000-000000000006', 47.5065, 7.6139);  -- Mila:  ~330 m, ausserhalb


-- ---------------------------------------------------------------------
-- Test: sollte 6 Zeilen mit dem Karma aus den Wireframes liefern
-- ---------------------------------------------------------------------
-- select name, karma, positive, negative from public.profile_karma order by karma desc;

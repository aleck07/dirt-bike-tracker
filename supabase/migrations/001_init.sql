-- RevLog initial schema: templates, garage, rides, services, RLS, seed templates.

-- ── Shared ──────────────────────────────────────────────────────────────────

-- Kept in sync with ComponentCategory in lib/validators.ts.
create domain public.component_category as text check (value in (
  'engine_oil', 'transmission', 'engine_top_end', 'engine_bottom_end', 'air_intake',
  'ignition', 'drivetrain', 'suspension', 'brakes', 'cooling', 'other'
));

-- ── Templates (read-only seed data) ─────────────────────────────────────────

create table public.vehicle_templates (
  id uuid primary key default gen_random_uuid(),
  make text not null,
  model text not null,
  stroke smallint not null check (stroke in (2, 4)),
  displacement_cc integer check (displacement_cc > 0),
  unique (make, model)
);

create table public.template_components (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.vehicle_templates (id) on delete cascade,
  name text not null,
  category public.component_category not null,
  interval_hours numeric(7, 2) not null check (interval_hours > 0),
  default_cost numeric(10, 2) check (default_cost >= 0),
  unique (template_id, name)
);

-- ── Garage ──────────────────────────────────────────────────────────────────

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  template_id uuid references public.vehicle_templates (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  make text not null,
  model text not null,
  year smallint check (year between 1950 and 2100),
  stroke smallint not null check (stroke in (2, 4)),
  displacement_cc integer check (displacement_cc > 0),
  starting_hours numeric(8, 2) not null default 0 check (starting_hours >= 0),
  created_at timestamptz not null default now()
);
create index vehicles_user_id_idx on public.vehicles (user_id);
create index vehicles_template_id_idx on public.vehicles (template_id);

-- Per-vehicle copy of template components; intervals and costs are user-editable.
create table public.components (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category public.component_category not null,
  interval_hours numeric(7, 2) not null check (interval_hours > 0),
  cost numeric(10, 2) check (cost >= 0),
  unique (vehicle_id, name)
);
create index components_user_id_idx on public.components (user_id);

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ridden_on date not null,
  hours numeric(5, 2) not null check (hours > 0 and hours <= 24),
  -- Kept in sync with Condition in lib/validators.ts.
  conditions text[] not null default '{trail}'
    check (cardinality(conditions) > 0
      and conditions <@ array['trail', 'sand', 'mud', 'dust', 'racing']),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now()
);
create index rides_vehicle_id_ridden_on_idx on public.rides (vehicle_id, ridden_on);
create index rides_user_id_idx on public.rides (user_id);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  component_id uuid not null references public.components (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  serviced_on date not null,
  vehicle_hours numeric(8, 2) not null check (vehicle_hours >= 0),
  cost numeric(10, 2) check (cost >= 0),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now()
);
create index services_component_id_serviced_on_idx on public.services (component_id, serviced_on);
create index services_vehicle_id_idx on public.services (vehicle_id);
create index services_user_id_idx on public.services (user_id);

-- ── Row Level Security ──────────────────────────────────────────────────────

alter table public.vehicle_templates enable row level security;
alter table public.template_components enable row level security;
alter table public.vehicles enable row level security;
alter table public.components enable row level security;
alter table public.rides enable row level security;
alter table public.services enable row level security;

-- Templates: anyone may read (guest mode will need them too); nobody writes via the API.
create policy "templates are readable" on public.vehicle_templates
  for select to anon, authenticated using (true);
create policy "template components are readable" on public.template_components
  for select to anon, authenticated using (true);

-- Vehicles: owner only.
create policy "own vehicles: select" on public.vehicles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own vehicles: insert" on public.vehicles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own vehicles: update" on public.vehicles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own vehicles: delete" on public.vehicles
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Child tables: owner only, and writes must point at a vehicle the user owns
-- (a foreign key alone would let someone attach rows to another user's vehicle).
create policy "own components: select" on public.components
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own components: insert" on public.components
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.vehicles v where v.id = components.vehicle_id and v.user_id = (select auth.uid()))
  );
create policy "own components: update" on public.components
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.vehicles v where v.id = components.vehicle_id and v.user_id = (select auth.uid()))
  );
create policy "own components: delete" on public.components
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "own rides: select" on public.rides
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rides: insert" on public.rides
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.vehicles v where v.id = rides.vehicle_id and v.user_id = (select auth.uid()))
  );
create policy "own rides: update" on public.rides
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.vehicles v where v.id = rides.vehicle_id and v.user_id = (select auth.uid()))
  );
create policy "own rides: delete" on public.rides
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "own services: select" on public.services
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own services: insert" on public.services
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.components c
      where c.id = services.component_id and c.vehicle_id = services.vehicle_id and c.user_id = (select auth.uid())
    )
  );
create policy "own services: update" on public.services
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.components c
      where c.id = services.component_id and c.vehicle_id = services.vehicle_id and c.user_id = (select auth.uid())
    )
  );
create policy "own services: delete" on public.services
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ── Data API grants ─────────────────────────────────────────────────────────
-- Explicit, in case the project doesn't auto-expose new tables. RLS still applies.

grant select on public.vehicle_templates, public.template_components to anon, authenticated;
grant select, insert, update, delete
  on public.vehicles, public.components, public.rides, public.services to authenticated;

-- ── Seed templates ──────────────────────────────────────────────────────────
-- Generic starting points with typical intervals. Add specific bikes from their
-- owner's manuals; users can edit intervals and costs on their own copy.

with t as (
  insert into public.vehicle_templates (make, model, stroke, displacement_cc)
  values ('Generic', '4-stroke', 4, null)
  returning id
)
insert into public.template_components (template_id, name, category, interval_hours, default_cost)
select t.id, c.name, c.category, c.interval_hours, c.default_cost
from t, (values
  ('Engine oil & filter',      'engine_oil',        10,  35),
  ('Air filter clean',         'air_intake',         5,   0),
  ('Air filter replace',       'air_intake',        30,  30),
  ('Spark plug',               'ignition',          30,  15),
  ('Valve clearance check',    'engine_top_end',    30,   0),
  ('Piston & rings',           'engine_top_end',   100, 250),
  ('Coolant',                  'cooling',           50,  20),
  ('Chain clean & lube',       'drivetrain',         2,   5),
  ('Chain & sprockets',        'drivetrain',        50, 180),
  ('Fork oil & seals',         'suspension',        50, 120),
  ('Shock service',            'suspension',        50, 150),
  ('Brake pads',               'brakes',            30,  40)
) as c(name, category, interval_hours, default_cost);

with t as (
  insert into public.vehicle_templates (make, model, stroke, displacement_cc)
  values ('Generic', '2-stroke', 2, null)
  returning id
)
insert into public.template_components (template_id, name, category, interval_hours, default_cost)
select t.id, c.name, c.category, c.interval_hours, c.default_cost
from t, (values
  ('Transmission oil',         'transmission',      10,  20),
  ('Air filter clean',         'air_intake',         5,   0),
  ('Air filter replace',       'air_intake',        30,  30),
  ('Spark plug',               'ignition',          20,  12),
  ('Piston & rings',           'engine_top_end',    50, 180),
  ('Reed valves',              'engine_top_end',    50,  90),
  ('Silencer packing',         'other',             30,  35),
  ('Coolant',                  'cooling',           50,  20),
  ('Chain clean & lube',       'drivetrain',         2,   5),
  ('Chain & sprockets',        'drivetrain',        50, 180),
  ('Fork oil & seals',         'suspension',        50, 120),
  ('Shock service',            'suspension',        50, 150),
  ('Brake pads',               'brakes',            30,  40)
) as c(name, category, interval_hours, default_cost);

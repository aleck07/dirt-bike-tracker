alter table public.vehicles
  add column season_hours numeric(6, 2) check (season_hours > 0 and season_hours <= 2000),
  add column season_start_month smallint check (season_start_month between 1 and 12),
  add column season_end_month smallint check (season_end_month between 1 and 12);

alter table public.components
  add column initial_hours numeric(7, 2) check (initial_hours >= 0),
  add column initial_on date,
  add column initial_time time,
  add constraint components_initial_complete check (num_nulls(initial_hours, initial_on, initial_time) in (0, 3));

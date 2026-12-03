-- When a new bike's break-in tasks first come due. Null means the template has no figure.
alter table public.vehicle_templates add column break_in_hours numeric(5, 2) check (break_in_hours > 0);

update public.vehicle_templates set break_in_hours = 1 where make = 'KTM' and model = '300 XC' and year = 2026;

-- Time of day, so rides and services on the same date happen in order
alter table public.rides add column ridden_time time not null;
alter table public.services add column serviced_time time not null;

-- Tasks on the same part need the same name, so replacing it resets the others
update public.template_components tc
set name = v.new_name
from public.vehicle_templates t, (values
  ('Air filter clean',   'Air filter'),
  ('Air filter replace', 'Air filter'),
  ('Chain clean & lube', 'Chain & sprockets')
) as v(old_name, new_name)
where tc.template_id = t.id and t.make = 'Generic' and tc.name = v.old_name;

update public.components c
set name = v.new_name
from public.vehicles b, public.vehicle_templates t, (values
  ('Air filter clean',   'Air filter'),
  ('Air filter replace', 'Air filter'),
  ('Chain clean & lube', 'Chain & sprockets')
) as v(old_name, new_name)
where c.vehicle_id = b.id and b.template_id = t.id and t.make = 'Generic' and c.name = v.old_name;

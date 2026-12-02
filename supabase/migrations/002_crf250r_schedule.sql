-- Richer maintenance schedules (action type, calendar intervals, break-in and
-- pre-ride items) and the 2025 Honda CRF250R template from its owner's manual.

-- ── Categories ──────────────────────────────────────────────────────────────

-- Kept in sync with ComponentCategory in lib/validators.ts.
alter domain public.component_category drop constraint component_category_check;
alter domain public.component_category add constraint component_category_check check (value in (
  'engine_oil', 'transmission', 'engine_top_end', 'engine_bottom_end', 'air_intake',
  'ignition', 'drivetrain', 'suspension', 'brakes', 'cooling', 'fuel', 'controls',
  'chassis', 'other'
));

-- Kept in sync with ComponentAction in lib/validators.ts.
create domain public.component_action as text
  constraint component_action_check check (value in ('replace', 'clean', 'lubricate', 'inspect'));

-- ── Schedule columns ────────────────────────────────────────────────────────

-- One row is one task: "Engine oil / inspect" and "Engine oil / replace" are separate.
alter table public.template_components
  add column action public.component_action not null default 'replace',
  add column interval_months smallint check (interval_months > 0),
  add column at_break_in boolean not null default false,
  add column pre_ride boolean not null default false,
  add column notes text check (char_length(notes) <= 1000),
  alter column interval_hours drop not null,
  add constraint template_components_has_interval
    check (interval_hours is not null or interval_months is not null),
  drop constraint template_components_template_id_name_key,
  add constraint template_components_template_id_name_action_key unique (template_id, name, action);

alter table public.components
  add column action public.component_action not null default 'replace',
  add column interval_months smallint check (interval_months > 0),
  add column at_break_in boolean not null default false,
  add column pre_ride boolean not null default false,
  add column notes text check (char_length(notes) <= 1000),
  alter column interval_hours drop not null,
  add constraint components_has_interval
    check (interval_hours is not null or interval_months is not null),
  drop constraint components_vehicle_id_name_key,
  add constraint components_vehicle_id_name_action_key unique (vehicle_id, name, action);

alter table public.vehicle_templates
  add column year smallint check (year between 1950 and 2100),
  drop constraint vehicle_templates_make_model_key,
  add constraint vehicle_templates_make_model_year_key unique nulls not distinct (make, model, year);

-- ── Fix actions on the generic templates ────────────────────────────────────

update public.template_components tc
set action = v.action
from public.vehicle_templates t, (values
  ('Air filter clean',      'clean'),
  ('Valve clearance check', 'inspect'),
  ('Chain clean & lube',    'lubricate')
) as v(name, action)
where tc.template_id = t.id and t.make = 'Generic' and tc.name = v.name;

-- ── Honda CRF250R 2025 ──────────────────────────────────────────────────────
-- Owner's manual maintenance schedule, pp. 36-38, CRF250R column (1 race ≈ 2.5 h).
-- Excludes RWE-only (clutch fluid) and RX-only (side stand) items.

with t as (
  insert into public.vehicle_templates (make, model, year, stroke, displacement_cc)
  values ('Honda', 'CRF250R', 2025, 4, 250)
  returning id
)
insert into public.template_components
  (template_id, name, category, action, interval_hours, interval_months, at_break_in, pre_ride, notes)
select t.id, c.name, c.category, c.action, c.hours, c.months::smallint, c.break_in, c.pre_ride, c.notes
from t, (values
  -- name, category, action, hours, months, at_break_in, pre_ride, notes
  ('Engine oil',                      'engine_oil',        'replace',   15.0, null, true,  false, 'SAE 10W-30, JASO MA. Also replace when clutch discs and plates are replaced.'),
  ('Engine oil filter',               'engine_oil',        'replace',   15.0, null, true,  false, null),
  ('Engine oil',                      'engine_oil',        'inspect',    2.5, null, false, true,  null),
  ('Air filter',                      'air_intake',        'clean',      2.5, null, false, false, 'Clean after every race in dusty conditions.'),
  ('Crankcase breather',              'air_intake',        'inspect',    2.5, null, false, true,  null),
  ('Spark plug',                      'ignition',          'inspect',    2.5, null, false, true,  'NGK SILMAR9A9S'),
  ('Valve clearance & decompressor',  'engine_top_end',    'inspect',   15.0, null, true,  false, null),
  ('Piston & rings',                  'engine_top_end',    'replace',   15.0, null, false, false, null),
  ('Piston pin',                      'engine_top_end',    'replace',   15.0, null, false, false, null),
  ('Engine idle speed',               'other',             'inspect',    2.5, null, false, true,  null),
  ('Fuel line',                       'fuel',              'replace',   30.0, 12,   false, false, null),
  ('Fuel line',                       'fuel',              'inspect',    2.5, null, false, true,  null),
  ('Fuel pump filter',                'fuel',              'replace',   30.0, 12,   false, false, null),
  ('Throttle operation',              'controls',          'inspect',    2.5, null, false, true,  null),
  ('Control cables',                  'controls',          'inspect',    2.5, null, false, true,  null),
  ('Control cables',                  'controls',          'lubricate',  2.5, null, false, false, null),
  ('Clutch system',                   'transmission',      'inspect',    2.5, null, false, true,  null),
  ('Radiator coolant',                'cooling',           'replace',   null, 24,   false, false, null),
  ('Radiator coolant',                'cooling',           'inspect',    2.5, null, false, true,  null),
  ('Cooling system',                  'cooling',           'inspect',    2.5, null, false, true,  null),
  ('Drive chain',                     'drivetrain',        'replace',    7.5, null, false, false, null),
  ('Drive chain',                     'drivetrain',        'inspect',    2.5, null, false, true,  null),
  ('Drive chain',                     'drivetrain',        'lubricate',  2.5, null, false, false, null),
  ('Drive chain slider',              'drivetrain',        'inspect',    2.5, null, false, true,  null),
  ('Drive chain roller',              'drivetrain',        'inspect',    2.5, null, false, true,  null),
  ('Drive sprocket',                  'drivetrain',        'inspect',    2.5, null, false, true,  null),
  ('Driven sprocket',                 'drivetrain',        'inspect',    2.5, null, false, true,  null),
  ('Brake fluid',                     'brakes',            'replace',   null, 24,   false, false, null),
  ('Brake fluid',                     'brakes',            'inspect',    2.5, null, false, true,  null),
  ('Brake pads',                      'brakes',            'inspect',    2.5, null, false, true,  null),
  ('Brake system',                    'brakes',            'inspect',    2.5, null, false, true,  null),
  ('Fork oil',                        'suspension',        'replace',   22.5, null, true,  false, null),
  ('Suspension',                      'suspension',        'inspect',    2.5, null, false, true,  null),
  ('Swingarm & shock linkage',        'suspension',        'lubricate',  7.5, null, false, false, null),
  ('Steering head bearings',          'chassis',           'inspect',   22.5, null, false, false, null),
  ('Exhaust pipe & muffler',          'chassis',           'inspect',    2.5, null, false, true,  null),
  ('Nuts, bolts & fasteners',         'chassis',           'inspect',    2.5, null, false, true,  null),
  ('Wheels & tires',                  'chassis',           'inspect',    2.5, null, false, true,  null)
) as c(name, category, action, hours, months, break_in, pre_ride, notes);

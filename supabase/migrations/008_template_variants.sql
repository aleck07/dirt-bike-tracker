alter table public.vehicle_templates
  add column variant text check (char_length(variant) between 1 and 20),
  drop constraint vehicle_templates_make_model_year_key,
  add constraint vehicle_templates_make_model_year_variant_key unique nulls not distinct (make, model, year, variant);

update public.vehicle_templates set variant = 'full' where make = 'KTM' and model = '300 XC' and year = 2026;

-- Replacements and services stay separate; the manual's checks are bundled by interval
with t as (
  insert into public.vehicle_templates (make, model, year, stroke, displacement_cc, variant)
  values ('KTM', '300 XC', 2026, 2, 293, 'compact')
  returning id
),
tasks as (
  insert into public.template_components
    (template_id, name, category, action, interval_hours, interval_months, at_break_in, pre_ride, notes)
  select t.id, c.name, c.category, c.action, c.hours, c.months::smallint, c.break_in, false, c.notes
  from t, (values
    ('Gear oil',                         'transmission',      'replace', 15.0, 24,   true,  '15W/50, 0.80 l'),
    ('Piston',                           'engine_top_end',    'replace', 15.0, null, false, 'Minor engine service: also cylinder head and manifold O-rings, check cylinder head, cylinder and Z-dimension, clean and check exhaust control. Every 10 h with regular use in sand.'),
    ('Spark plug & connector',           'ignition',          'replace', 15.0, null, false, 'NGK BR 8 ES, gap 0.60 mm'),
    ('Fuel screen',                      'fuel',              'replace', 15.0, 24,   true,  null),
    ('Air filter & air box',             'air_intake',        'clean',   15.0, 24,   false, 'Clean sooner in harsh conditions.'),
    ('15 h inspection',                  'other',             'inspect', 15.0, 24,   true,  'Chain, sprockets, guide and tension. Brake pads, discs, lines, fluid levels, lever and pedal free travel. Tires (1.0 bar), rims, spokes, hubs, wheel bearings. Frame, swingarm, shock linkage, steering head play. Clutch, cables, hoses, boots, screws and clamps. Reed valve and intake manifold. Coolant level, idle speed (1,500-1,700 rpm), electrics, battery. Grease moving parts.'),
    ('Fork service',                     'suspension',        'replace', 45.0, null, false, 'WP XPLOR fork'),
    ('Shock service',                    'suspension',        'replace', 45.0, null, false, 'WP XACT LDS shock'),
    ('Connecting rod & engine bearings', 'engine_bottom_end', 'replace', 45.0, null, false, 'Major engine service: connecting rod, big end bearing, crank pin, engine bearings and seals. Check transmission and shift mechanism.'),
    ('Silencer packing',                 'other',             'replace', 45.0, null, false, 'Damping material in the main silencer.'),
    ('45 h inspection',                  'other',             'inspect', 45.0, 24,   false, 'Hydraulic clutch fluid level. Starter drive. Throttle position sensor setting. Fuel pressure. Coolant antifreeze protection. Swingarm bearing and shock heim joint play. Lubricate steering head bearing.'),
    ('Brake fluid, front & rear',        'brakes',            'replace', 90.0, 24,   false, null),
    ('Hydraulic clutch fluid',           'transmission',      'replace', 90.0, 24,   false, null),
    ('Fuel filter',                      'fuel',              'replace', 90.0, 24,   false, null),
    ('Coolant',                          'cooling',           'replace', null, 24,   false, '0.95 l')
  ) as c(name, category, action, hours, months, break_in, notes)
)
insert into public.template_components
  (template_id, name, category, action, interval_hours, interval_months, at_break_in, pre_ride, notes)
select t.id, c.name, c.category, c.action, c.interval_hours, c.interval_months, c.at_break_in, true, c.notes
from t, public.template_components c
join public.vehicle_templates f on f.id = c.template_id
where f.make = 'KTM' and f.model = '300 XC' and f.year = 2026 and f.variant = 'full' and c.pre_ride;

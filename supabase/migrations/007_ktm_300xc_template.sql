-- KTM 300 XC 2026, from the owner's manual service schedule (pp. 33, 39-41, 144-145).
-- Excludes dealer-only paperwork: fault memory readout, final check, test ride, proof of service.

with t as (
  insert into public.vehicle_templates (make, model, year, stroke, displacement_cc)
  values ('KTM', '300 XC', 2026, 2, 293)
  returning id
)
insert into public.template_components
  (template_id, name, category, action, interval_hours, interval_months, at_break_in, pre_ride, notes)
select t.id, c.name, c.category, c.action, c.hours, c.months::smallint, c.break_in, c.pre_ride, c.notes
from t, (values
  -- name, category, action, hours, months, at_break_in, pre_ride, notes
  ('Gear oil',                          'transmission',      'replace',   15.0, 24,   true,  false, '15W/50, 0.80 l'),
  ('Piston',                            'engine_top_end',    'replace',   15.0, null, false, false, 'Minor engine service: also cylinder head O-rings and intake manifold O-rings, check cylinder head, cylinder and Z-dimension. Every 10 h with regular use in sand.'),
  ('Exhaust control',                   'engine_top_end',    'clean',     15.0, null, false, false, 'Check function, program end positions, check pressure sensor flange, clear the exhaust port.'),
  ('Connecting rod & engine bearings',  'engine_bottom_end', 'replace',   45.0, null, false, false, 'Major engine service: connecting rod, big end bearing, crank pin, engine bearings and seals. Check transmission and shift mechanism.'),
  ('Clutch',                            'transmission',      'inspect',   15.0, null, false, false, null),
  ('Hydraulic clutch fluid',            'transmission',      'inspect',   45.0, null, false, false, null),
  ('Hydraulic clutch fluid',            'transmission',      'replace',   90.0, 24,   false, false, null),
  ('Starter drive',                     'other',             'inspect',   45.0, 24,   false, false, null),
  ('Air filter & air box',              'air_intake',        'clean',     15.0, 24,   false, false, 'Clean sooner in harsh conditions.'),
  ('Reed valve & intake manifold',      'air_intake',        'inspect',   15.0, null, false, false, 'Reed valve housing, diaphragm and intake manifold.'),
  ('Spark plug & connector',            'ignition',          'replace',   15.0, null, false, false, 'NGK BR 8 ES, gap 0.60 mm'),
  ('Electrical equipment',              'other',             'inspect',   15.0, null, true,  false, null),
  ('12 V battery',                      'other',             'inspect',   15.0, 24,   true,  false, 'Check and charge.'),
  ('Idle speed',                        'fuel',              'inspect',   15.0, 24,   true,  false, '1,500 to 1,700 rpm'),
  ('Throttle position sensor',          'fuel',              'inspect',   45.0, 24,   false, false, 'Basic setting. Also check once at 15 h.'),
  ('Fuel screen',                       'fuel',              'replace',   15.0, 24,   true,  false, null),
  ('Fuel filter',                       'fuel',              'replace',   90.0, 24,   false, false, null),
  ('Fuel pressure',                     'fuel',              'inspect',   45.0, 24,   true,  false, null),
  ('Hoses & boots',                     'other',             'inspect',   15.0, 24,   true,  false, 'Cracks, leaks and routing.'),
  ('Cables',                            'controls',          'inspect',   15.0, 24,   false, false, 'Damage and routing, including clutch cables.'),
  ('Brake lever & pedal free travel',   'controls',          'inspect',   15.0, 24,   true,  false, null),
  ('Levers, chain & moving parts',      'controls',          'lubricate', 15.0, 24,   true,  false, 'Grease and check for smooth operation.'),
  ('Coolant',                           'cooling',           'inspect',   15.0, null, true,  false, 'Coolant level.'),
  ('Coolant',                           'cooling',           'replace',   null, 24,   false, false, '0.95 l'),
  ('Coolant antifreeze protection',     'cooling',           'inspect',   45.0, null, false, false, 'Check antifreeze protection and level.'),
  ('Chain, sprockets & guide',          'drivetrain',        'inspect',   15.0, null, true,  false, 'Gearing 14:48'),
  ('Chain tension',                     'drivetrain',        'inspect',   15.0, 24,   true,  false, null),
  ('Brake pads',                        'brakes',            'inspect',   15.0, 24,   true,  false, 'Check front and rear pads are secured.'),
  ('Brake discs & lines',               'brakes',            'inspect',   15.0, 24,   true,  false, 'Wear limit: 2.5 mm front, 3.5 mm rear.'),
  ('Front brake fluid',                 'brakes',            'inspect',   15.0, null, true,  false, null),
  ('Front brake fluid',                 'brakes',            'replace',   90.0, 24,   false, false, null),
  ('Rear brake fluid',                  'brakes',            'inspect',   15.0, null, true,  false, null),
  ('Rear brake fluid',                  'brakes',            'replace',   90.0, 24,   false, false, null),
  ('Fork service',                      'suspension',        'replace',   45.0, null, false, false, 'WP XPLOR fork'),
  ('Shock service',                     'suspension',        'replace',   45.0, null, false, false, 'WP XACT LDS shock'),
  ('Shock linkage',                     'suspension',        'inspect',   15.0, null, false, false, null),
  ('Swingarm bearing & heim joint',     'suspension',        'inspect',   45.0, null, false, false, 'Check for play.'),
  ('Frame & swingarm',                  'chassis',           'inspect',   15.0, null, false, false, null),
  ('Steering head bearing play',        'chassis',           'inspect',   15.0, null, true,  false, null),
  ('Steering head bearing',             'chassis',           'lubricate', 45.0, 24,   false, false, null),
  ('Hubs & wheel bearings',             'chassis',           'inspect',   15.0, null, false, false, null),
  ('Rims & spokes',                     'chassis',           'inspect',   15.0, null, true,  false, 'Rim run-out and spoke tension.'),
  ('Tires',                             'chassis',           'inspect',   15.0, 24,   false, false, 'Condition and pressure: 1.0 bar (14.5 psi) front and rear.'),
  ('Screws, nuts & hose clamps',        'chassis',           'inspect',   15.0, 24,   true,  false, 'Check for tightness.'),
  ('Silencer packing',                  'other',             'replace',   45.0, null, false, false, 'Damping material in the main silencer.'),

  -- Pre-ride checks have no interval in the manual; the 1 h only satisfies the constraint
  ('Gear oil level',                    'transmission',      'inspect',    1.0, null, false, true,  null),
  ('Brake fluid levels',                'brakes',            'inspect',    1.0, null, false, true,  'Front and rear'),
  ('Brake pads secured',                'brakes',            'inspect',    1.0, null, false, true,  'Front and rear'),
  ('Brake function',                    'brakes',            'inspect',    1.0, null, false, true,  null),
  ('Coolant level',                     'cooling',           'inspect',    1.0, null, false, true,  null),
  ('Chain dirt, wear & tension',        'drivetrain',        'inspect',    1.0, null, false, true,  'Include sprockets and chain guide.'),
  ('Tire condition & pressure',         'chassis',           'inspect',    1.0, null, false, true,  '1.0 bar (14.5 psi)'),
  ('Spoke tension',                     'chassis',           'inspect',    1.0, null, false, true,  null),
  ('Fork dust boots',                   'suspension',        'clean',      1.0, null, false, true,  null),
  ('Fork legs',                         'suspension',        'inspect',    1.0, null, false, true,  'Bleed air from both legs.'),
  ('Air filter check',                  'air_intake',        'inspect',    1.0, null, false, true,  null),
  ('Controls',                          'controls',          'inspect',    1.0, null, false, true,  'Settings and smooth operation.'),
  ('Loose screws, nuts & clamps',       'chassis',           'inspect',    1.0, null, false, true,  null),
  ('Fuel level',                        'fuel',              'inspect',    1.0, null, false, true,  'Premix 1:60')
) as c(name, category, action, hours, months, break_in, pre_ride, notes);

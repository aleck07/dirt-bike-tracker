import { z } from 'zod';

export const Condition = z.enum(['trail', 'sand', 'mud', 'dust', 'racing']);
export type Condition = z.infer<typeof Condition>;

export const ComponentCategory = z.enum([
  'engine_oil',
  'transmission',
  'engine_top_end',
  'engine_bottom_end',
  'air_intake',
  'ignition',
  'drivetrain',
  'suspension',
  'brakes',
  'cooling',
  'fuel',
  'controls',
  'chassis',
  'other',
]);
export type ComponentCategory = z.infer<typeof ComponentCategory>;

export const ComponentAction = z.enum(['replace', 'clean', 'lubricate', 'inspect']);
export type ComponentAction = z.infer<typeof ComponentAction>;

const uuid = z.uuid();
const isoDate = z.iso.date();
const timeOfDay = z.iso.time({ precision: -1 });
const hours = z.number().nonnegative().max(100_000);
const money = z.number().nonnegative().max(1_000_000);

const text = (max: number) => z.string().trim().min(1).max(max);
const year = z.number().int().min(1950).max(2100);
const stroke = z.union([z.literal(2), z.literal(4)]);
const displacement = z.number().int().positive().max(2000);
const rideHours = hours.positive().max(24);
const conditions = z.array(Condition).min(1);
const notes = z.string().max(1000);

export const vehicleCreate = z.object({
  name: text(80),
  make: text(60),
  model: text(60),
  year: year.optional(),
  stroke,
  displacementCc: displacement.optional(),
  startingHours: hours.default(0),
  templateId: uuid.optional(),
});
export type VehicleCreate = z.infer<typeof vehicleCreate>;

export const seasonHours = z.number().min(1).max(2000);
export const month = z.number().int().min(1).max(12);

// Update schemas have no defaults, so leaving a field out never overwrites it. Null clears it.
export const vehicleUpdate = z
  .object({
    name: text(80),
    make: text(60),
    model: text(60),
    year: year.nullable(),
    stroke,
    displacementCc: displacement.nullable(),
    startingHours: hours,
    seasonHours,
    seasonStartMonth: month,
    seasonEndMonth: month,
  })
  .partial();
export type VehicleUpdate = z.infer<typeof vehicleUpdate>;

export const rideCreate = z.object({
  vehicleId: uuid,
  riddenOn: isoDate,
  riddenTime: timeOfDay,
  hours: rideHours,
  conditions: conditions.default(['trail']),
  notes: notes.optional(),
});
export type RideCreate = z.infer<typeof rideCreate>;

export const rideUpdate = z
  .object({
    vehicleId: uuid,
    riddenOn: isoDate,
    riddenTime: timeOfDay,
    hours: rideHours,
    conditions,
    notes: notes.nullable(),
  })
  .partial();

export const ridesQuery = z.object({
  condition: Condition.optional(),
  sort: z.enum(['date_desc', 'date_asc', 'hours_desc']).default('date_desc'),
});
export type RidesQuery = z.infer<typeof ridesQuery>;

export const serviceCreate = z.object({
  componentId: uuid,
  servicedOn: isoDate,
  servicedTime: timeOfDay,
  vehicleHours: hours,
  cost: money.optional(),
  notes: z.string().max(1000).optional(),
  earlyFailure: z.boolean().optional(),
});
export type ServiceCreate = z.infer<typeof serviceCreate>;

export const serviceUpdate = z
  .object({
    componentId: uuid,
    servicedOn: isoDate,
    servicedTime: timeOfDay,
    vehicleHours: hours,
    cost: money.nullable(),
    notes: notes.nullable(),
    earlyFailure: z.boolean(),
  })
  .partial();

const intervalHours = z.number().positive().max(99_999);
const intervalMonths = z.number().int().positive().max(600);

export const componentCreate = z
  .object({
    vehicleId: uuid,
    name: text(80),
    category: ComponentCategory,
    action: ComponentAction,
    intervalHours: intervalHours.optional(),
    intervalMonths: intervalMonths.optional(),
    cost: money.optional(),
    notes: notes.optional(),
    initialHours: hours.optional(),
    initialOn: isoDate.optional(),
    initialTime: timeOfDay.optional(),
  })
  .refine((c) => c.initialHours === undefined || (c.initialOn !== undefined && c.initialTime !== undefined), {
    message: 'Hours already on a part need a date and time',
  })
  .refine((c) => c.intervalHours !== undefined || c.intervalMonths !== undefined, {
    message: 'A part needs an interval in hours or months',
  });

export const componentUpdate = z
  .object({
    category: ComponentCategory,
    action: ComponentAction,
    notes: notes.nullable(),
    intervalHours: intervalHours.nullable(),
    intervalMonths: intervalMonths.nullable(),
    cost: money.nullable(),
    initialHours: hours,
    initialOn: isoDate,
    initialTime: timeOfDay,
    lastDoneOn: isoDate,
  })
  .partial()
  .refine((c) => c.initialHours === undefined || (c.initialOn !== undefined && c.initialTime !== undefined), {
    message: 'Hours since a task was done need a date and time',
  });

export const forecastQuery = z.object({
  hours: z.coerce.number().pipe(seasonHours).optional(),
});
export type ForecastQuery = z.infer<typeof forecastQuery>;

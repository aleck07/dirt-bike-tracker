import type { ComponentCategory } from './types';

export const CATEGORY_GROUPS: { label: string; categories: ComponentCategory[] }[] = [
  {
    label: 'Engine',
    categories: ['engine_oil', 'engine_top_end', 'engine_bottom_end', 'air_intake', 'ignition', 'fuel', 'cooling'],
  },
  { label: 'Drivetrain', categories: ['transmission', 'drivetrain'] },
  { label: 'Suspension', categories: ['suspension'] },
  { label: 'Brakes', categories: ['brakes'] },
  { label: 'Other', categories: ['controls', 'chassis', 'other'] },
];

import type { ComponentCategory, Condition } from './validators';

export type { ComponentCategory, Condition };

export type MaintenanceStatus = 'ok' | 'due_soon' | 'overdue';

/** Row shapes as returned by Supabase (snake_case, matching 001_init.sql). */
export interface VehicleTemplate {
  id: string;
  make: string;
  model: string;
  stroke: 2 | 4;
  displacement_cc: number | null;
}

export interface TemplateComponent {
  id: string;
  template_id: string;
  name: string;
  category: ComponentCategory;
  interval_hours: number;
  default_cost: number | null;
}

export interface Vehicle {
  id: string;
  user_id: string;
  template_id: string | null;
  name: string;
  make: string;
  model: string;
  year: number | null;
  stroke: 2 | 4;
  displacement_cc: number | null;
  starting_hours: number;
  created_at: string;
}

export interface Component {
  id: string;
  vehicle_id: string;
  user_id: string;
  name: string;
  category: ComponentCategory;
  interval_hours: number;
  cost: number | null;
}

export interface Ride {
  id: string;
  vehicle_id: string;
  user_id: string;
  ridden_on: string;
  hours: number;
  conditions: Condition[];
  notes: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  component_id: string;
  vehicle_id: string;
  user_id: string;
  serviced_on: string;
  vehicle_hours: number;
  cost: number | null;
  notes: string | null;
  created_at: string;
}

/** What a VehicleCard needs: one vehicle plus its most urgent component. */
export interface VehicleSummary {
  id: string;
  name: string;
  subtitle: string;
  totalHours: number;
  status: MaintenanceStatus;
  nextItem: string | null;
  /** Adjusted hours left before the next item is due. Negative means overdue. */
  hoursRemaining: number | null;
  /** 0–100, how far through the next item's interval. */
  percentUsed: number;
  costPerRide: number | null;
}

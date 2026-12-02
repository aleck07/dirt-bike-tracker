import type { ComponentAction, ComponentCategory, Condition } from './validators';

export type { ComponentAction, ComponentCategory, Condition };

export type MaintenanceStatus = 'ok' | 'due_soon' | 'overdue';

/** Row shapes as returned by Supabase (snake_case, matching 001_init.sql). */
/** Schedule fields shared by template rows and per-vehicle components. One row is one task. */
interface ScheduleFields {
  name: string;
  category: ComponentCategory;
  action: ComponentAction;
  /** Null for date-only items (coolant, brake fluid). At least one interval is set. */
  interval_hours: number | null;
  interval_months: number | null;
  /** Also due once after the first break-in ride. */
  at_break_in: boolean;
  /** Part of the grouped pre-ride checklist, not flagged on its own. */
  pre_ride: boolean;
  notes: string | null;
}

export interface VehicleTemplate {
  id: string;
  make: string;
  model: string;
  year: number | null;
  stroke: 2 | 4;
  displacement_cc: number | null;
}

export interface TemplateComponent extends ScheduleFields {
  id: string;
  template_id: string;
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

export interface Component extends ScheduleFields {
  id: string;
  vehicle_id: string;
  user_id: string;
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

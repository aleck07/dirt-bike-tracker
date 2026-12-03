import type { ComponentAction, ComponentCategory, Condition } from './validators';

export type { ComponentAction, ComponentCategory, Condition };

export type MaintenanceStatus = 'ok' | 'due_soon' | 'overdue';

// One row is one task, e.g. "inspect engine oil"
interface ScheduleFields {
  name: string;
  category: ComponentCategory;
  action: ComponentAction;
  interval_hours: number | null;
  interval_months: number | null;
  at_break_in: boolean;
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
  variant: string | null;
  break_in_hours: number | null;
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
  season_hours: number | null;
  season_start_month: number | null;
  season_end_month: number | null;
  created_at: string;
}

export interface Component extends ScheduleFields {
  id: string;
  vehicle_id: string;
  user_id: string;
  cost: number | null;
  initial_hours: number | null;
  initial_on: string | null;
  initial_time: string | null;
  last_done_on: string | null;
}

export interface Ride {
  id: string;
  vehicle_id: string;
  user_id: string;
  ridden_on: string;
  ridden_time: string;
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
  serviced_time: string;
  vehicle_hours: number;
  cost: number | null;
  notes: string | null;
  early_failure: boolean;
  created_at: string;
}

export interface VehicleSummary {
  id: string;
  name: string;
  subtitle: string;
  totalHours: number;
  status: MaintenanceStatus;
  nextItem: string | null;
  dueLabel: string | null;
  percentUsed: number;
  costPerRide: number | null;
  seasonHours: number;
}

export type VehicleRow = Vehicle & {
  components: Component[];
  rides: Ride[];
  services: Service[];
  vehicle_templates?: Pick<VehicleTemplate, 'break_in_hours'> | null;
};

export interface PartStatus extends Component {
  intervalHours: number | null;
  basis: 'rated' | 'measured' | 'break_in';
  measured: number | null;
  used: number;
  remaining: number | null;
  dueOn: string | null;
  daysLeft: number | null;
  dueLabel: string;
  percentUsed: number;
  status: MaintenanceStatus;
}

export interface VehicleDetail extends VehicleSummary {
  parts: PartStatus[];
  preRide: Component[];
  rides: Ride[];
  services: Service[];
}

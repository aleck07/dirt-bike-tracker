import type { Component, ComponentAction, ComponentCategory, Condition, MaintenanceStatus, Ride, Service } from './types';

export const DUE_SOON_HOURS = 2;

// Wear relative to trail riding. Categories not listed are 1.0.
export const CONDITION_MULTIPLIERS: Record<Condition, Partial<Record<ComponentCategory, number>>> = {
  trail: {},
  sand: { air_intake: 1.5, drivetrain: 1.4, engine_top_end: 1.3, suspension: 1.2, brakes: 1.2 },
  mud: { air_intake: 1.3, drivetrain: 1.6, brakes: 1.5, suspension: 1.3, cooling: 1.3 },
  dust: { air_intake: 1.8, engine_top_end: 1.2 },
  racing: { engine_top_end: 1.6, engine_bottom_end: 1.3, engine_oil: 1.3, transmission: 1.3, drivetrain: 1.3, suspension: 1.3 },
};

// The harshest condition wins, so mud + racing isn't counted twice
export function adjustedHours(ride: Pick<Ride, 'hours' | 'conditions'>, category: ComponentCategory): number {
  const multipliers = ride.conditions.map((c) => CONDITION_MULTIPLIERS[c][category] ?? 1);
  return ride.hours * Math.max(1, ...multipliers);
}

// Sortable "date time" key
export const when = (date: string, time: string) => `${date} ${time.slice(0, 5)}`;

// When this task was last reset, oldest first
export function resetTimes(component: Component, components: Component[], services: Service[]) {
  // A new part also resets the other tasks on it, e.g. replacing the chain resets lubricating it
  const resetBy = components
    .filter((c) => c.id === component.id || (c.name === component.name && c.action === 'replace'))
    .map((c) => c.id);

  return services
    .filter((s) => resetBy.includes(s.component_id))
    .map((s) => ({ at: when(s.serviced_on, s.serviced_time), earlyFailure: s.early_failure }))
    .sort((a, b) => a.at.localeCompare(b.at));
}

// Wear from rides after `from`, up to and including `to`
function wearBetween(category: ComponentCategory, rides: Ride[], from = '', to?: string) {
  return rides
    .filter((r) => {
      const at = when(r.ridden_on, r.ridden_time);
      return at > from && (!to || at <= to);
    })
    .reduce((sum, r) => sum + adjustedHours(r, category), 0);
}

// A ride with several conditions counts under each, so shares can add up to more than 1
export function conditionSummary(rides: Ride[], categories: ComponentCategory[]) {
  const logged = rides.reduce((sum, r) => sum + r.hours, 0);
  const conditions = (Object.keys(CONDITION_MULTIPLIERS) as Condition[]).map((condition) => {
    const hours = rides.filter((r) => r.conditions.includes(condition)).reduce((sum, r) => sum + r.hours, 0);
    const peak = Math.max(1, ...Object.values(CONDITION_MULTIPLIERS[condition]));
    return { condition, peak, share: logged > 0 ? hours / logged : 0 };
  });
  const harder = [...new Set(categories)]
    .map((category) => ({ category, hours: wearBetween(category, rides) }))
    .filter((c) => c.hours - logged > 0.05)
    .sort((a, b) => b.hours - a.hours);

  return { logged, conditions, harder };
}

export function hoursSinceService(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
): number {
  const reset = resetTimes(component, components, services).at(-1)?.at;
  const { initial_hours, initial_on, initial_time } = component;

  if (initial_hours != null && initial_on && initial_time) {
    const added = when(initial_on, initial_time);
    if (!reset || added >= reset) return initial_hours + wearBetween(component.category, rides, added);
  }
  return wearBetween(component.category, rides, reset);
}

export const DUE_SOON_DAYS = 14;

export function status(intervalHours: number | null, used: number): MaintenanceStatus {
  if (intervalHours === null) return 'ok';
  const remaining = intervalHours - used;
  if (remaining <= 0) return 'overdue';
  return remaining <= DUE_SOON_HOURS ? 'due_soon' : 'ok';
}

// Average wear between services, once a part has been serviced twice with riding in between
export function measuredLife(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
): number | null {
  const resets = resetTimes(component, components, services);
  const failedAt = new Set(resets.filter((r) => r.earlyFailure).map((r) => r.at));
  const lives = resets
    .slice(1)
    .flatMap((to, i) => (failedAt.has(to.at) ? [] : [wearBetween(component.category, rides, resets[i].at, to.at)]))
    .filter((hours) => hours > 0);

  return lives.length > 0 ? lives.reduce((a, b) => a + b, 0) / lives.length : null;
}

// The shorter of the two, so past habits can bring a service forward but never push it past the manual
export function effectiveInterval(component: Component, components: Component[], rides: Ride[], services: Service[]) {
  const rated = component.interval_hours;
  const measured = rated === null ? null : measuredLife(component, components, rides, services);
  return rated !== null && measured !== null && measured < rated
    ? { intervalHours: measured, basis: 'measured' as const }
    : { intervalHours: rated, basis: 'rated' as const };
}

// Until a new bike's break-in task has been done once, it comes due at the break-in hours instead
export function taskInterval(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
  breakInHours: number | null,
) {
  const breakingIn =
    breakInHours !== null &&
    component.at_break_in &&
    !component.initial_on &&
    !component.last_done_on &&
    (component.interval_hours === null || breakInHours < component.interval_hours) &&
    resetTimes(component, components, services).length === 0;
  return breakingIn
    ? { intervalHours: breakInHours, basis: 'break_in' as const }
    : effectiveInterval(component, components, rides, services);
}

// Adds calendar months, staying inside the target month: 31 Jan + 1 is the end of February
function addMonths(date: string, months: number) {
  const [year, month, day] = date.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export const monthsFrom = (component: Component) => component.last_done_on ?? component.initial_on;

// The month limit counts from the last time the task was done, or else from when it was added
export function dateDue(
  component: Component,
  components: Component[],
  services: Service[],
  addedOn: string,
  today: string,
) {
  if (component.interval_months == null) return null;
  const reset = resetTimes(component, components, services).at(-1)?.at.slice(0, 10);
  const since = [reset, monthsFrom(component)].filter((d) => d != null).sort().at(-1) ?? addedOn;
  const dueOn = addMonths(since, component.interval_months);
  const daysLeft = daysBetween(today, dueOn);
  const dateStatus: MaintenanceStatus = daysLeft <= 0 ? 'overdue' : daysLeft <= DUE_SOON_DAYS ? 'due_soon' : 'ok';
  return { dueOn, daysLeft, elapsed: Math.max(0, daysBetween(since, today) / daysBetween(since, dueOn)), status: dateStatus };
}

// Months are counted from year 0, so a season can cross into the next year
const monthIndex = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
const monthName = (index: number) => `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;

// The season underway, or else the next one to start
function seasonWindow(from: number, to: number, today: string) {
  const length = ((to - from + 12) % 12) + 1;
  const now = monthIndex(today);
  const offset = ((now % 12) - (from - 1) + 12) % 12;
  return { start: offset < length ? now - offset : now - offset + 12, length };
}

function monthsInto(date: string, start: number) {
  const [year, month, day] = date.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return monthIndex(date) - start + (day - 1) / daysInMonth;
}

export interface SeasonCalendar {
  from: number;
  to: number;
  today: string;
  addedOn: string;
}

export interface ForecastItem {
  componentId: string;
  name: string;
  action: ComponentAction;
  intervalHours: number | null;
  intervalMonths: number | null;
  basis: 'rated' | 'measured';
  wearFactor: number;
  dueNow: boolean;
  // Planned riding hours from today at which the task falls due
  dueAtHours: number[];
  unitCost: number | null;
  totalCost: number;
}

export interface Forecast {
  plannedHours: number;
  items: ForecastItem[];
  serviceCount: number;
  unpricedCount: number;
  totalCost: number;
  costPerHour: number | null;
  costPerRide: number | null;
  // First and last month (YYYY-MM) that date limits were checked against
  season: { start: string; end: string } | null;
}

const EPSILON = 1e-6;

function wearFactor(category: ComponentCategory, rides: Ride[]) {
  const clock = rides.reduce((sum, r) => sum + r.hours, 0);
  return clock > 0 ? wearBetween(category, rides) / clock : 1;
}

// When each task's limits fall, as planned riding hours. Infinity means it has no limit of that kind.
interface Limits {
  firstHours: number;
  firstDate: number;
  dateGap: number;
}

// Walks the tasks on one part through the season together, because a new part resets all of them
function schedule(tasks: ForecastItem[], limits: Limits[], plannedHours: number) {
  const next = limits.map((l) => Math.min(l.firstHours, l.firstDate));
  const after = (i: number, at: number) => {
    const { intervalHours, wearFactor } = tasks[i];
    const byHours = intervalHours === null ? Infinity : at + intervalHours / wearFactor;
    const byDate = at + limits[i].dateGap;
    // A date landing right on the end of the season belongs to the next one
    return Math.min(byHours, byDate < plannedHours - EPSILON ? byDate : Infinity);
  };

  for (let at = Math.min(...next); at <= plannedHours + EPSILON; at = Math.min(...next)) {
    const due = tasks.map((_, i) => i).filter((i) => next[i] <= at + EPSILON);
    const replaced = due.filter((i) => tasks[i].action === 'replace');
    for (const i of replaced.length > 0 ? replaced : due) tasks[i].dueAtHours.push(at);
    for (const i of replaced.length > 0 ? tasks.keys() : due) next[i] = after(i, at);
  }
}

export function forecast(
  components: Component[],
  rides: Ride[],
  services: Service[],
  plannedHours: number,
  breakInHours: number | null = null,
  calendar: SeasonCalendar | null = null,
): Forecast {
  const season = calendar && seasonWindow(calendar.from, calendar.to, calendar.today);
  const tracked = components.filter(
    (c) => !c.pre_ride && (c.interval_hours !== null || (calendar !== null && c.interval_months != null)),
  );

  // Planned hours are spread evenly over the months, which puts dates and hours on one scale
  function dateLimits(c: Component) {
    const date = calendar && dateDue(c, components, services, calendar.addedOn, calendar.today);
    if (!date || !season) return { overdue: false, firstDate: Infinity, dateGap: Infinity };
    const perMonth = plannedHours / season.length;
    const overdue = date.daysLeft <= 0;
    const first = overdue ? 0 : Math.max(0, monthsInto(date.dueOn, season.start)) * perMonth;
    return {
      overdue,
      firstDate: first < plannedHours - EPSILON ? first : Infinity,
      dateGap: c.interval_months! * perMonth,
    };
  }

  const items = [...Map.groupBy(tracked, (c) => c.name).values()].flatMap((group) => {
    const tasks: ForecastItem[] = group.map((c) => {
      const interval = effectiveInterval(c, components, rides, services);
      return {
        componentId: c.id,
        name: c.name,
        action: c.action,
        basis: interval.basis,
        intervalHours: interval.intervalHours,
        intervalMonths: calendar ? (c.interval_months ?? null) : null,
        wearFactor: wearFactor(c.category, rides),
        dueNow: false,
        dueAtHours: [],
        unitCost: c.cost,
        totalCost: 0,
      };
    });
    const limits = group.map((c, i) => {
      const used = hoursSinceService(c, components, rides, services);
      const first = taskInterval(c, components, rides, services, breakInHours).intervalHours;
      const { overdue, firstDate, dateGap } = dateLimits(c);
      tasks[i].dueNow = overdue || (first !== null && used >= first - EPSILON);
      const firstHours = first === null ? Infinity : Math.max(0, first - used) / tasks[i].wearFactor;
      return { firstHours, firstDate, dateGap };
    });
    schedule(tasks, limits, plannedHours);
    return tasks
      .filter((t) => t.dueAtHours.length > 0)
      .map((t) => ({ ...t, totalCost: (t.unitCost ?? 0) * t.dueAtHours.length }));
  });
  items.sort((a, b) => a.dueAtHours[0] - b.dueAtHours[0] || a.name.localeCompare(b.name));

  const totalCost = items.reduce((sum, i) => sum + i.totalCost, 0);
  const hasCosts = items.some((i) => i.unitCost !== null);
  const costPerHour = hasCosts && plannedHours > 0 ? totalCost / plannedHours : null;
  const rideHours = rides.reduce((sum, r) => sum + r.hours, 0);

  return {
    plannedHours,
    items,
    serviceCount: items.reduce((sum, i) => sum + i.dueAtHours.length, 0),
    unpricedCount: items.filter((i) => i.unitCost === null).length,
    totalCost,
    costPerHour,
    costPerRide: costPerHour !== null && rides.length > 0 ? costPerHour * (rideHours / rides.length) : null,
    season: season && { start: monthName(season.start), end: monthName(season.start + season.length - 1) },
  };
}

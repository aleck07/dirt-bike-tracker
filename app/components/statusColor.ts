import type { MaintenanceStatus } from '@/lib/types';

export const STATUS_COLOR = { ok: 'success', due_soon: 'warning', overdue: 'error' } as const satisfies Record<
  MaintenanceStatus,
  string
>;

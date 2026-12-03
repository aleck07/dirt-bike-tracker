'use client';
import Chip, { type ChipProps } from '@mui/material/Chip';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import ErrorOutlined from '@mui/icons-material/ErrorOutlined';
import type { MaintenanceStatus } from '@/lib/types';
import { STATUS_COLOR } from './statusColor';

// Label and icon so status never relies on color alone
const config: Record<MaintenanceStatus, { label: string; icon: React.ReactElement }> = {
  ok: { label: 'On schedule', icon: <CheckCircleOutlined /> },
  due_soon: { label: 'Due soon', icon: <ScheduleOutlined /> },
  overdue: { label: 'Overdue', icon: <ErrorOutlined /> },
};

export default function StatusChip({
  status,
  ...props
}: { status: MaintenanceStatus } & Omit<ChipProps, 'color' | 'label' | 'icon'>) {
  return <Chip color={STATUS_COLOR[status]} {...config[status]} {...props} />;
}

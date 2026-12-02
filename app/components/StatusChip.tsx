import Chip, { type ChipProps } from '@mui/material/Chip';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import ErrorOutlined from '@mui/icons-material/ErrorOutlined';
import type { MaintenanceStatus } from '@/lib/types';

type StatusColor = 'success' | 'warning' | 'error';

// Status is never shown by color alone (colors.md): every chip has a label and an icon.
const config: Record<MaintenanceStatus, { label: string; color: StatusColor; icon: React.ReactElement }> = {
  ok: { label: 'On schedule', color: 'success', icon: <CheckCircleOutlined /> },
  due_soon: { label: 'Due soon', color: 'warning', icon: <ScheduleOutlined /> },
  overdue: { label: 'Overdue', color: 'error', icon: <ErrorOutlined /> },
};

export function statusColor(status: MaintenanceStatus): StatusColor {
  return config[status].color;
}

export default function StatusChip({
  status,
  ...props
}: { status: MaintenanceStatus } & Omit<ChipProps, 'color' | 'label' | 'icon'>) {
  const { label, color, icon } = config[status];
  return <Chip color={color} label={label} icon={icon} {...props} />;
}

'use client';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import StatusChip from '@/app/components/StatusChip';
import { STATUS_COLOR } from '@/app/components/statusColor';
import { label, money, remainingLabel } from '@/lib/format';
import type { ComponentCategory, PartStatus } from '@/lib/types';

const groups: { label: string; categories: ComponentCategory[] }[] = [
  {
    label: 'Engine',
    categories: ['engine_oil', 'engine_top_end', 'engine_bottom_end', 'air_intake', 'ignition', 'fuel', 'cooling'],
  },
  { label: 'Drivetrain', categories: ['transmission', 'drivetrain'] },
  { label: 'Suspension', categories: ['suspension'] },
  { label: 'Brakes', categories: ['brakes'] },
  { label: 'Other', categories: ['controls', 'chassis', 'other'] },
];

const columns = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr 1fr', sm: 'minmax(0, 1.5fr) 64px 64px minmax(0, 1.5fr)' },
  columnGap: 2,
  rowGap: 1,
  alignItems: 'start',
};
const fullOnPhone = { gridColumn: { xs: '1 / -1', sm: 'auto' } };

const hours = (value: number) => `${Number(value.toFixed(1))} h`;

function Figure({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <Typography variant="body2" component="div">
      <Box component="span" sx={{ color: 'text.secondary', display: { sm: 'none' } }}>
        {name}{' '}
      </Box>
      {children}
    </Typography>
  );
}

function TaskRow({ part }: { part: PartStatus }) {
  const { remaining, intervalHours, measured } = part;
  const task = `${part.name} (${part.action})`;
  const details = [part.interval_months !== null && `Every ${part.interval_months} months`, part.cost !== null && money(part.cost)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Box sx={columns}>
      <Box sx={fullOnPhone}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {label(part.action)}
        </Typography>
        {details && (
          <Typography variant="body2" color="text.secondary">
            {details}
          </Typography>
        )}
        {part.notes && (
          <Typography variant="body2" color="text.secondary">
            {part.notes}
          </Typography>
        )}
      </Box>
      <Figure name="Rated">{part.interval_hours === null ? '—' : hours(part.interval_hours)}</Figure>
      <Figure name="Your avg">
        <Box component="span" sx={{ fontWeight: 600 }}>
          {measured === null ? '—' : hours(measured)}
        </Box>
      </Figure>
      <Box sx={fullOnPhone}>
        {remaining === null ? (
          <Typography variant="body2" color="text.secondary">
            Date reminders aren&apos;t tracked yet
          </Typography>
        ) : (
          <>
            <LinearProgress
              variant="determinate"
              aria-label={`${task} wear`}
              value={Math.min(100, (part.used / intervalHours!) * 100)}
              color={STATUS_COLOR[part.status]}
              sx={{ mt: 0.75, mb: 0.75 }}
            />
            <Typography variant="body2" color="text.secondary">
              {Number(part.used.toFixed(1))} / {hours(intervalHours!)}
              {part.basis === 'measured' && ' (your avg)'} · {remainingLabel(remaining)}
            </Typography>
          </>
        )}
        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 1 }}>
          {remaining !== null && <StatusChip status={part.status} />}
          <LinkButton
            href={`/services/new?vehicle=${part.vehicle_id}&part=${part.id}`}
            size="small"
            variant="outlined"
            aria-label={`Log service: ${task}`}
          >
            Log service
          </LinkButton>
        </Stack>
      </Box>
    </Box>
  );
}

export default function MaintenanceSchedule({ parts }: { parts: PartStatus[] }) {
  const [filter, setFilter] = useState('All');
  const filters = [
    { label: 'All', matches: () => true },
    { label: 'Needs attention', matches: (p: PartStatus) => p.status !== 'ok' },
    ...groups
      .map((g) => ({ label: g.label, matches: (p: PartStatus) => g.categories.includes(p.category) }))
      .filter((f) => parts.some(f.matches)),
  ];
  const active = filters.find((f) => f.label === filter) ?? filters[0];
  const shown = [...Map.groupBy(parts.filter(active.matches), (p) => p.name)];

  return (
    <>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', my: 2 }}>
        {filters.map((f) => (
          <Chip
            key={f.label}
            label={f.label}
            clickable
            color="primary"
            variant={f === active ? 'filled' : 'outlined'}
            aria-pressed={f === active}
            onClick={() => setFilter(f.label)}
          />
        ))}
      </Stack>
      {shown.length === 0 ? (
        <Typography color="text.secondary">Nothing is overdue or due soon.</Typography>
      ) : (
        <>
          <Box aria-hidden sx={{ ...columns, display: { xs: 'none', sm: 'grid' } }}>
            {['Task', 'Rated', 'Your avg', 'Hours since service'].map((heading) => (
              <Typography key={heading} variant="overline">
                {heading}
              </Typography>
            ))}
          </Box>
          <List disablePadding>
            {shown.map(([name, tasks]) => (
              <ListItem key={name} disableGutters divider sx={{ display: 'block', py: 2 }}>
                <Typography variant="h3" sx={{ mb: 1 }}>
                  {name}
                </Typography>
                <Stack spacing={2}>
                  {tasks.map((p) => (
                    <TaskRow key={p.id} part={p} />
                  ))}
                </Stack>
              </ListItem>
            ))}
          </List>
        </>
      )}
    </>
  );
}

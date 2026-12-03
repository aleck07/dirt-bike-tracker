'use client';
import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ExpandMore from '@mui/icons-material/ExpandMore';
import LinkButton from '@/app/components/LinkButton';
import StatusChip from '@/app/components/StatusChip';
import { STATUS_COLOR } from '@/app/components/statusColor';
import { CATEGORY_GROUPS } from '@/lib/categories';
import { daysLabel, label, money, remainingLabel } from '@/lib/format';
import type { PartStatus } from '@/lib/types';

const hours = (value: number) => `${Number(value.toFixed(1))} h`;

function ratedLabel(part: PartStatus) {
  return [
    part.interval_hours !== null && hours(part.interval_hours),
    part.interval_months !== null && `${part.interval_months} mo`,
  ]
    .filter(Boolean)
    .join(' / ');
}

function Detail({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="overline" component="div">
        {name}
      </Typography>
      <Typography variant="body2">{children}</Typography>
    </Box>
  );
}

function TaskRow({ part, title }: { part: PartStatus; title: string }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { remaining, intervalHours, measured, dueOn } = part;
  const task = `${part.name} (${part.action})`;
  const summary = [
    title !== label(part.action) && label(part.action),
    `every ${ratedLabel(part)}`,
    part.basis === 'break_in' && `break-in at ${hours(intervalHours!)}`,
    part.basis === 'measured' && `your avg ${hours(intervalHours!)}`,
  ].filter(Boolean);

  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: 'minmax(0, 1fr) minmax(0, 1fr) auto' },
          gridTemplateAreas: { xs: '"title actions" "progress progress"', md: '"title progress actions"' },
          columnGap: 3,
          rowGap: 1,
          alignItems: 'center',
        }}
      >
        <Box sx={{ gridArea: 'title' }}>
          <Typography sx={{ fontWeight: 500 }}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {summary.join(' · ')}
          </Typography>
        </Box>
        <Box sx={{ gridArea: 'progress' }}>
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {part.dueLabel}
            </Typography>
            {part.status !== 'ok' && <StatusChip status={part.status} />}
          </Stack>
          <LinearProgress
            variant="determinate"
            aria-label={`${task} wear`}
            value={Math.min(100, part.percentUsed)}
            color={STATUS_COLOR[part.status]}
          />
        </Box>
        <Stack direction="row" spacing={0.5} sx={{ gridArea: 'actions', alignItems: 'center' }}>
          <LinkButton
            href={`/services/new?vehicle=${part.vehicle_id}&part=${part.id}`}
            size="small"
            variant={part.status === 'ok' ? 'text' : 'outlined'}
            aria-label={`Log service: ${task}`}
          >
            Log service
          </LinkButton>
          <IconButton
            aria-label={`Details: ${task}`}
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen(!open)}
          >
            <ExpandMore sx={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
          </IconButton>
        </Stack>
      </Box>
      <Collapse in={open} id={detailsId}>
        <Box sx={{ mt: 1.5, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 2 }}>
            {remaining !== null && (
              <Detail name="Since service">
                {hours(part.used)} of {hours(intervalHours!)} · {remainingLabel(remaining)}
              </Detail>
            )}
            {dueOn !== null && (
              <Detail name="Date limit">
                {dueOn} · {daysLabel(part.daysLeft!)}
              </Detail>
            )}
            <Detail name="Rated">{ratedLabel(part)}</Detail>
            <Detail name="Your average">{measured === null ? 'Not enough history' : hours(measured)}</Detail>
            <Detail name="Price">{part.cost === null ? 'Not set' : money(part.cost)}</Detail>
          </Box>
          {part.notes && (
            <Typography variant="body2" sx={{ mt: 2 }}>
              {part.notes}
            </Typography>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default function MaintenanceSchedule({ parts }: { parts: PartStatus[] }) {
  const [filter, setFilter] = useState('All');
  const attention = parts.filter((p) => p.status !== 'ok').length;
  const filters = [
    { name: 'All', text: 'All', matches: () => true },
    { name: 'Needs attention', text: `Needs attention (${attention})`, matches: (p: PartStatus) => p.status !== 'ok' },
    ...CATEGORY_GROUPS.map((g) => ({
      name: g.label,
      text: g.label,
      matches: (p: PartStatus) => g.categories.includes(p.category),
    })).filter((f) => parts.some(f.matches)),
  ];
  const active = filters.find((f) => f.name === filter) ?? filters[0];
  const shown = [...Map.groupBy(parts.filter(active.matches), (p) => p.name)];

  return (
    <>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2, mb: 1 }}>
        {filters.map((f) => (
          <Chip
            key={f.name}
            label={f.text}
            clickable
            color="primary"
            variant={f === active ? 'filled' : 'outlined'}
            aria-pressed={f === active}
            onClick={() => setFilter(f.name)}
          />
        ))}
      </Stack>
      {shown.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Nothing is overdue or due soon.
        </Typography>
      ) : (
        <List disablePadding>
          {shown.map(([name, tasks]) => (
            <ListItem key={name} disableGutters divider sx={{ display: 'block', py: 2 }}>
              {tasks.length === 1 ? (
                <TaskRow key={tasks[0].id} part={tasks[0]} title={name} />
              ) : (
                <>
                  <Typography variant="h3" sx={{ mb: 1 }}>
                    {name}
                  </Typography>
                  <Stack spacing={1.5} sx={{ pl: 2, borderLeft: 2, borderColor: 'divider' }}>
                    {tasks.map((p) => (
                      <TaskRow key={p.id} part={p} title={label(p.action)} />
                    ))}
                  </Stack>
                </>
              )}
            </ListItem>
          ))}
        </List>
      )}
    </>
  );
}

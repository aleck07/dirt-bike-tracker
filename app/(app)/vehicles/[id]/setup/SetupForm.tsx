'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import { useNow } from '@/app/components/useNow';
import { label } from '@/lib/format';
import type { ComponentAction } from '@/lib/types';

export interface SetupTask {
  id: string;
  name: string;
  action: ComponentAction;
  intervalHours: number | null;
  intervalMonths: number | null;
  used: number;
  hoursSet: boolean;
  monthsFrom: string;
}

const empty = { hours: '', date: '' };

export default function SetupForm({
  vehicleId,
  totalHours,
  tasks,
}: {
  vehicleId: string;
  totalHours: number;
  tasks: SetupTask[];
}) {
  const router = useRouter();
  const now = useNow();
  const [values, setValues] = useState(() => Object.fromEntries(tasks.map((t) => [t.id, empty])));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filled = tasks.filter((t) => values[t.id].hours !== '' || values[t.id].date !== '');
  const bikeHours = Number(totalHours.toFixed(1));
  const fillable = (t: SetupTask) => t.intervalHours !== null && !t.hoursSet && values[t.id].hours === '';

  function update(id: string, change: Partial<typeof empty>) {
    setValues((all) => ({ ...all, [id]: { ...all[id], ...change } }));
  }

  function fillOriginal() {
    setValues((all) =>
      Object.fromEntries(tasks.map((t) => [t.id, fillable(t) ? { ...all[t.id], hours: String(bikeHours) } : all[t.id]])),
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const failed: string[] = [];
    for (const task of filled) {
      const v = values[task.id];
      // Entering only hours must not restart the month countdown
      const lastDoneOn = v.date || (task.intervalMonths === null ? undefined : task.monthsFrom);
      const res = await fetch(`/api/components/${task.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...(v.hours !== '' && { initialHours: Number(v.hours), initialOn: now.today, initialTime: now.time }),
          lastDoneOn,
        }),
      }).catch(() => null);
      if (!res?.ok) failed.push(`${task.name} (${task.action})`);
    }

    setPending(false);
    if (failed.length > 0) {
      setError(`Could not save: ${failed.join(', ')}`);
      return;
    }
    router.push(`/vehicles/${vehicleId}`);
    router.refresh();
  }

  return (
    <Box component="form" onSubmit={onSubmit} sx={{ maxWidth: 1000 }}>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
            <Typography variant="body2">
              Enter what you know and leave the rest blank. If something has never been done, use the bike&apos;s{' '}
              {bikeHours} h.
            </Typography>
            <Button variant="outlined" onClick={fillOriginal} disabled={!tasks.some(fillable)} sx={{ flexShrink: 0 }}>
              Fill unset with {bikeHours} h
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {tasks.map((t) => {
            const task = `${t.name} (${t.action})`;
            const every = [
              t.intervalHours !== null && `${t.intervalHours} h`,
              t.intervalMonths !== null && `${t.intervalMonths} mo`,
            ].filter(Boolean);
            return (
              <Box
                key={t.id}
                role="group"
                aria-label={task}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr 1fr', md: 'minmax(0, 1fr) 200px 200px' },
                  gap: 2,
                  alignItems: 'center',
                  py: 1.5,
                  borderBottom: 1,
                  borderColor: 'divider',
                  '&:last-of-type': { borderBottom: 0 },
                }}
              >
                <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
                  <Typography sx={{ fontWeight: 500 }}>{t.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {label(t.action)} every {every.join(' / ')}
                    {t.intervalHours !== null && ` · now counted as ${Number(t.used.toFixed(1))} h ago`}
                  </Typography>
                </Box>
                {t.intervalHours === null ? (
                  <Box />
                ) : (
                  <TextField
                    label="Hours since done"
                    type="number"
                    size="small"
                    slotProps={{ htmlInput: { min: 0, max: 100000, step: 0.1, inputMode: 'decimal' } }}
                    value={values[t.id].hours}
                    onChange={(e) => update(t.id, { hours: e.target.value })}
                  />
                )}
                {t.intervalMonths !== null && (
                  <TextField
                    label="Date last done"
                    type="date"
                    size="small"
                    slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: now.today || undefined } }}
                    value={values[t.id].date}
                    onChange={(e) => update(t.id, { date: e.target.value })}
                  />
                )}
              </Box>
            );
          })}
        </CardContent>
      </Card>

      <Box sx={{ position: 'sticky', bottom: 0, bgcolor: 'background.default', py: 2, zIndex: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
          <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
            Skip
          </LinkButton>
          <Button type="submit" variant="contained" loading={pending} disabled={filled.length === 0}>
            Save
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

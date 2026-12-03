'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DeleteButton from '@/app/components/DeleteButton';
import LinkButton from '@/app/components/LinkButton';
import type { Component } from '@/lib/types';

type Part = Pick<Component, 'id' | 'name' | 'action' | 'interval_hours' | 'interval_months' | 'cost'> & {
  serviceCount: number;
};
type Values = { hours: string; months: string; cost: string };

const toValues = (p: Part): Values => ({
  hours: p.interval_hours?.toString() ?? '',
  months: p.interval_months?.toString() ?? '',
  cost: p.cost?.toString() ?? '',
});

const toNumber = (value: string) => (value === '' ? null : Number(value));

const fields = [
  { key: 'hours', label: 'Hours', props: { min: 0.1, step: 0.1, inputMode: 'decimal' } },
  { key: 'months', label: 'Months', props: { min: 1, max: 600, step: 1, inputMode: 'numeric' } },
  { key: 'cost', label: 'Price ($)', props: { min: 0, step: 0.01, inputMode: 'decimal' } },
] as const;

export default function PartsForm({ vehicleId, parts }: { vehicleId: string; parts: Part[] }) {
  const router = useRouter();
  const [values, setValues] = useState(() => Object.fromEntries(parts.map((p) => [p.id, toValues(p)])));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changed = parts.filter((p) => JSON.stringify(values[p.id]) !== JSON.stringify(toValues(p)));
  const missingInterval = (id: string) => !values[id].hours && !values[id].months;

  function removalWarning({ serviceCount }: Part) {
    return [
      serviceCount === 0
        ? 'This removes it from this bike.'
        : `This also permanently deletes its ${serviceCount} logged ${serviceCount === 1 ? 'service' : 'services'}.`,
      changed.length > 0 && 'Unsaved changes on this page will be lost.',
    ]
      .filter(Boolean)
      .join(' ');
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (changed.some((p) => missingInterval(p.id))) {
      setError('Every part needs an interval in hours or months');
      return;
    }
    setPending(true);
    setError(null);

    const failed: string[] = [];
    for (const part of changed) {
      const v = values[part.id];
      const res = await fetch(`/api/components/${part.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          intervalHours: toNumber(v.hours),
          intervalMonths: toNumber(v.months),
          cost: toNumber(v.cost),
        }),
      }).catch(() => null);
      if (!res?.ok) failed.push(`${part.name} (${part.action})`);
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
    <Card sx={{ width: '100%', maxWidth: 720 }}>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          <Stack spacing={2} divider={<Divider />}>
            {parts.map((p) => (
              <Box key={p.id} role="group" aria-label={`${p.name} (${p.action})`}>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 500 }}>
                    {p.name} ({p.action})
                  </Typography>
                  <DeleteButton
                    url={`/api/components/${p.id}`}
                    label="Remove"
                    confirmLabel="Remove"
                    title={`Remove ${p.name} (${p.action})`}
                    ariaLabel={`Remove ${p.name} (${p.action})`}
                    warning={removalWarning(p)}
                    redirectTo={`/vehicles/${vehicleId}/parts`}
                  />
                </Stack>
                <Stack direction="row" spacing={1}>
                  {fields.map((f) => (
                    <TextField
                      key={f.key}
                      label={f.label}
                      type="number"
                      size="small"
                      fullWidth
                      error={f.key !== 'cost' && missingInterval(p.id)}
                      slotProps={{ htmlInput: f.props }}
                      value={values[p.id][f.key]}
                      onChange={(e) => setValues({ ...values, [p.id]: { ...values[p.id], [f.key]: e.target.value } })}
                    />
                  ))}
                </Stack>
              </Box>
            ))}
          </Stack>
          {/* Stays in view while scrolling a long list */}
          <Box sx={{ position: 'sticky', bottom: 0, bgcolor: 'background.paper', py: 1.5, zIndex: 2 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 1.5 }}>
                {error}
              </Alert>
            )}
            <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
              <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
                Cancel
              </LinkButton>
              <Button type="submit" variant="contained" loading={pending} disabled={changed.length === 0}>
                {changed.length > 0 ? `Save ${changed.length} ${changed.length === 1 ? 'part' : 'parts'}` : 'Save'}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

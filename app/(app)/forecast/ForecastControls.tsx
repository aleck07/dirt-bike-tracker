'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { MONTHS, type Plan } from './plan';

export default function ForecastControls({ vehicles, plan }: { vehicles: { id: string; name: string }[]; plan: Plan }) {
  const router = useRouter();
  const [hours, setHours] = useState(String(plan.hours));
  const [from, setFrom] = useState(String(plan.from));
  const [to, setTo] = useState(String(plan.to));
  const [saving, setSaving] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Loads the other bike's own plan, so this one's numbers are never saved onto it
  function pickVehicle(id: string) {
    startNavigation(() => router.push(`/forecast?vehicle=${id}`));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch(`/api/vehicles/${plan.vehicleId}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ seasonHours: Number(hours), seasonStartMonth: Number(from), seasonEndMonth: Number(to) }),
    }).catch(() => null);

    setSaving(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the season plan');
    }

    startNavigation(() => {
      router.push(`/forecast?${new URLSearchParams({ vehicle: plan.vehicleId, hours, from, to })}`);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
            <TextField
              select
              label="Vehicle"
              value={plan.vehicleId}
              onChange={(e) => pickVehicle(e.target.value)}
              fullWidth
            >
              {vehicles.map((v) => (
                <MenuItem key={v.id} value={v.id}>
                  {v.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Planned hours"
              type="number"
              required
              fullWidth
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: 2000, step: 'any', inputMode: 'decimal' } }}
            />
            <TextField select label="Season starts" value={from} onChange={(e) => setFrom(e.target.value)} fullWidth>
              {MONTHS.map((m, i) => (
                <MenuItem key={m} value={String(i + 1)}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Season ends" value={to} onChange={(e) => setTo(e.target.value)} fullWidth>
              {MONTHS.map((m, i) => (
                <MenuItem key={m} value={String(i + 1)}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
            <Button type="submit" variant="contained" loading={saving || navigating} sx={{ flexShrink: 0 }}>
              Save plan
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

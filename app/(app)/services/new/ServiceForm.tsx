'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LinkButton from '@/app/components/LinkButton';
import { useNow } from '@/app/components/useNow';
import type { Component } from '@/lib/types';

type Part = Pick<Component, 'id' | 'name' | 'action' | 'cost'>;

export default function ServiceForm({
  vehicleId,
  vehicleName,
  totalHours,
  parts,
  initialPartId,
}: {
  vehicleId: string;
  vehicleName: string;
  totalHours: number;
  parts: Part[];
  initialPartId: string;
}) {
  const router = useRouter();
  const now = useNow();
  const [partId, setPartId] = useState(initialPartId);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [pickedTime, setPickedTime] = useState<string | null>(null);
  const [hours, setHours] = useState(totalHours.toFixed(1));
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const date = pickedDate ?? now.today;
  const time = pickedTime ?? now.time;
  const usualCost = parts.find((p) => p.id === partId)?.cost;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        componentId: partId,
        servicedOn: date,
        servicedTime: time,
        vehicleHours: Number(hours),
        cost: cost === '' ? undefined : Number(cost),
        notes: notes.trim() || undefined,
      }),
    }).catch(() => null);

    setPending(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the service');
      return;
    }

    setPickedDate(null);
    setPickedTime(null);
    setCost('');
    setNotes('');
    router.push(`/vehicles/${vehicleId}`);
    router.refresh();
  }

  return (
    <Card sx={{ maxWidth: 560 }}>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Vehicle" value={vehicleName} disabled />
          <TextField select label="Part" value={partId} onChange={(e) => setPartId(e.target.value)}>
            {parts.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name} ({p.action})
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Date"
              type="date"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: now.today || undefined } }}
              value={date}
              onChange={(e) => setPickedDate(e.target.value)}
            />
            <TextField
              label="Time"
              type="time"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={time}
              onChange={(e) => setPickedTime(e.target.value)}
            />
            <TextField
              label="Hour meter"
              type="number"
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 0.1, inputMode: 'decimal' } }}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </Stack>
          <TextField
            label="Cost"
            type="number"
            helperText={usualCost == null ? 'Optional' : `Leave blank to use $${usualCost.toFixed(2)}`}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
              htmlInput: { min: 0, step: 0.01, inputMode: 'decimal' },
            }}
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
          <TextField
            label="Notes"
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
              Cancel
            </LinkButton>
            <Button type="submit" variant="contained" loading={pending}>
              Log service
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

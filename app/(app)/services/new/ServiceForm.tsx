'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import DeleteButton from '@/app/components/DeleteButton';
import LinkButton from '@/app/components/LinkButton';
import { useNow } from '@/app/components/useNow';
import type { Component, Service } from '@/lib/types';

type Part = Pick<Component, 'id' | 'name' | 'action' | 'cost'>;

export default function ServiceForm({
  vehicleId,
  vehicleName,
  totalHours,
  parts,
  initialPartId,
  service,
}: {
  vehicleId: string;
  vehicleName: string;
  totalHours: number;
  parts: Part[];
  initialPartId: string;
  service?: Service;
}) {
  const router = useRouter();
  const now = useNow();
  const [partId, setPartId] = useState(initialPartId);
  const [pickedDate, setPickedDate] = useState<string | null>(service?.serviced_on ?? null);
  const [pickedTime, setPickedTime] = useState<string | null>(service?.serviced_time.slice(0, 5) ?? null);
  const [hours, setHours] = useState(service ? String(service.vehicle_hours) : '');
  const [cost, setCost] = useState(service?.cost?.toString() ?? '');
  const [notes, setNotes] = useState(service?.notes ?? '');
  const [earlyFailure, setEarlyFailure] = useState(service?.early_failure ?? false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const date = pickedDate ?? now.today;
  const time = pickedTime ?? now.time;
  const usualCost = parts.find((p) => p.id === partId)?.cost;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch(service ? `/api/services/${service.id}` : '/api/services', {
      method: service ? 'PATCH' : 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        componentId: partId,
        servicedOn: date,
        servicedTime: time,
        vehicleHours: Number(hours || totalHours.toFixed(1)),
        cost: cost === '' ? (service ? null : undefined) : Number(cost),
        notes: notes.trim() || (service ? null : undefined),
        earlyFailure: earlyFailure === (service?.early_failure ?? false) ? undefined : earlyFailure,
      }),
    }).catch(() => null);

    setPending(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the service');
      return;
    }

    if (!service) {
      setPickedDate(null);
      setPickedTime(null);
      setHours('');
      setCost('');
      setNotes('');
      setEarlyFailure(false);
    }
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
              required={Boolean(service)}
              fullWidth
              placeholder={service ? undefined : totalHours.toFixed(1)}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, step: 0.1, inputMode: 'decimal' } }}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </Stack>
          <TextField
            label="Cost"
            type="number"
            helperText={service || usualCost == null ? 'Optional' : `Leave blank to use $${usualCost.toFixed(2)}`}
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
          <FormControl>
            <FormControlLabel
              control={<Checkbox checked={earlyFailure} onChange={(e) => setEarlyFailure(e.target.checked)} />}
              label="Early failure"
            />
            <FormHelperText>
              Leaves the life that ended here out of your average. The part still resets and the cost still counts.
            </FormHelperText>
          </FormControl>
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            {service && (
              <Box sx={{ mr: 'auto !important' }}>
                <DeleteButton
                  url={`/api/services/${service.id}`}
                  label="Delete service"
                  warning="The part goes back to counting hours from the service before this one."
                  redirectTo={`/vehicles/${vehicleId}`}
                />
              </Box>
            )}
            <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
              Cancel
            </LinkButton>
            <Button type="submit" variant="contained" loading={pending}>
              {service ? 'Save' : 'Log service'}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

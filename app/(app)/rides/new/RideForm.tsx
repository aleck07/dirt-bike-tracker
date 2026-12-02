'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import { useNow } from '@/app/components/useNow';
import { Condition } from '@/lib/validators';

export default function RideForm({
  vehicles,
  initialVehicleId,
}: {
  vehicles: { id: string; name: string }[];
  initialVehicleId: string;
}) {
  const router = useRouter();
  const now = useNow();
  const [vehicleId, setVehicleId] = useState(initialVehicleId);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [pickedTime, setPickedTime] = useState<string | null>(null);
  const [hours, setHours] = useState('');
  const [conditions, setConditions] = useState<Condition[]>(['trail']);
  const [notes, setNotes] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const date = pickedDate ?? now.today;
  const time = pickedTime ?? now.time;

  function toggle(condition: Condition) {
    const next = conditions.includes(condition)
      ? conditions.filter((c) => c !== condition)
      : [...conditions, condition];
    setConditions(next.length > 0 ? next : ['trail']);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch('/api/rides', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        vehicleId,
        riddenOn: date,
        riddenTime: time,
        hours: Number(hours),
        conditions,
        notes: notes.trim() || undefined,
      }),
    }).catch(() => null);

    setPending(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the ride');
      return;
    }

    setPickedDate(null);
    setPickedTime(null);
    setHours('');
    setConditions(['trail']);
    setNotes('');
    router.push(`/vehicles/${vehicleId}`);
    router.refresh();
  }

  return (
    <Card sx={{ maxWidth: 560 }}>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField select label="Vehicle" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
            {vehicles.map((v) => (
              <MenuItem key={v.id} value={v.id}>
                {v.name}
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Hours"
              type="number"
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0.1, max: 24, step: 0.1, inputMode: 'decimal' } }}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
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
              label="Start time"
              type="time"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={time}
              onChange={(e) => setPickedTime(e.target.value)}
            />
          </Stack>
          <Box>
            <Typography variant="overline" component="p" sx={{ mb: 1 }}>
              Conditions
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {Condition.options.map((c) => {
                const selected = conditions.includes(c);
                return (
                  <Chip
                    key={c}
                    clickable
                    color="primary"
                    variant={selected ? 'filled' : 'outlined'}
                    aria-pressed={selected}
                    label={c[0].toUpperCase() + c.slice(1)}
                    onClick={() => toggle(c)}
                  />
                );
              })}
            </Stack>
          </Box>
          <TextField
            label="Notes"
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            <LinkButton href="/garage" variant="outlined">
              Cancel
            </LinkButton>
            <Button type="submit" variant="contained" loading={pending}>
              Log ride
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

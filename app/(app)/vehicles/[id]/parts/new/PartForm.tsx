'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LinkButton from '@/app/components/LinkButton';
import { useNow } from '@/app/components/useNow';
import { label } from '@/lib/format';
import { ComponentAction, ComponentCategory } from '@/lib/validators';

const empty = { name: '', category: '', action: 'replace', hours: '', months: '', cost: '', notes: '', usedHours: '' };

export default function PartForm({
  vehicleId,
  parts,
}: {
  vehicleId: string;
  parts: { name: string; category: string }[];
}) {
  const router = useRouter();
  const now = useNow();
  const [values, setValues] = useState(empty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const names = [...new Set(parts.map((p) => p.name))].sort((a, b) => a.localeCompare(b));
  const existing = (name: string) => parts.find((p) => p.name.toLowerCase() === name.trim().toLowerCase());

  function field(key: keyof typeof empty) {
    return {
      value: values[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [key]: e.target.value }),
    };
  }

  function setName(name: string) {
    setValues((v) => ({ ...v, name, category: existing(name)?.category ?? v.category }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.hours && !values.months) {
      setError('A part needs an interval in hours or months');
      return;
    }
    setPending(true);
    setError(null);

    const optionalNumber = (value: string) => (value === '' ? undefined : Number(value));

    const res = await fetch('/api/components', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        vehicleId,
        // Tasks are linked by exact name, so reuse the existing spelling
        name: existing(values.name)?.name ?? values.name,
        category: values.category,
        action: values.action,
        intervalHours: optionalNumber(values.hours),
        intervalMonths: optionalNumber(values.months),
        cost: optionalNumber(values.cost),
        notes: values.notes.trim() || undefined,
        ...(values.usedHours !== '' && {
          initialHours: Number(values.usedHours),
          initialOn: now.today,
          initialTime: now.time,
        }),
      }),
    }).catch(() => null);

    setPending(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the part');
      return;
    }

    setValues(empty);
    router.push(`/vehicles/${vehicleId}`);
    router.refresh();
  }

  return (
    <Card sx={{ maxWidth: 560 }}>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <Autocomplete
            freeSolo
            options={names}
            inputValue={values.name}
            onInputChange={(_, name) => setName(name)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Part name"
                required
                helperText="Pick an existing part to add another task to it"
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Category"
              required
              fullWidth
              disabled={Boolean(existing(values.name))}
              helperText={existing(values.name) && 'Same as the existing part'}
              {...field('category')}
            >
              {ComponentCategory.options.map((c) => (
                <MenuItem key={c} value={c}>
                  {label(c)}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Task" fullWidth {...field('action')}>
              {ComponentAction.options.map((a) => (
                <MenuItem key={a} value={a}>
                  {label(a)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Every (hours)"
              type="number"
              fullWidth
              slotProps={{ htmlInput: { min: 0.1, max: 99999, step: 0.1, inputMode: 'decimal' } }}
              {...field('hours')}
            />
            <TextField
              label="Every (months)"
              type="number"
              fullWidth
              slotProps={{ htmlInput: { min: 1, max: 600, step: 1, inputMode: 'numeric' } }}
              {...field('months')}
            />
            <TextField
              label="Price"
              type="number"
              fullWidth
              slotProps={{
                input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                htmlInput: { min: 0, step: 0.01, inputMode: 'decimal' },
              }}
              {...field('cost')}
            />
          </Stack>
          <TextField
            label="Hours already on this part"
            type="number"
            helperText="Enter 0 for a new part. Rides dated before now are then left out. Leave blank to count every logged ride."
            slotProps={{ htmlInput: { min: 0, max: 100000, step: 0.1, inputMode: 'decimal' } }}
            {...field('usedHours')}
          />
          <TextField label="Notes" multiline minRows={2} slotProps={{ htmlInput: { maxLength: 1000 } }} {...field('notes')} />
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
              Cancel
            </LinkButton>
            <Button type="submit" variant="contained" loading={pending}>
              Add part
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

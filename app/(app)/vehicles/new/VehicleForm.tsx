'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LinkButton from '@/app/components/LinkButton';
import type { VehicleTemplate } from '@/lib/types';

const empty = {
  templateId: '',
  name: '',
  make: '',
  model: '',
  year: '',
  stroke: '4',
  displacementCc: '',
  startingHours: '',
};

const optionalNumber = (value: string) => (value === '' ? undefined : Number(value));

function templateLabel(t: VehicleTemplate) {
  return [t.year, t.make, t.model].filter(Boolean).join(' ');
}

export default function VehicleForm({ templates }: { templates: VehicleTemplate[] }) {
  const router = useRouter();
  const [values, setValues] = useState(empty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function field(key: keyof typeof empty) {
    return {
      value: values[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [key]: e.target.value }),
    };
  }

  function pickTemplate(id: string) {
    const t = templates.find((t) => t.id === id);
    if (!t) return setValues({ ...values, templateId: '' });

    // Generic templates only tell us the engine type
    const specific = t.make !== 'Generic';
    setValues({
      ...values,
      templateId: id,
      stroke: String(t.stroke),
      make: specific ? t.make : values.make,
      model: specific ? t.model : values.model,
      year: specific ? String(t.year ?? '') : values.year,
      displacementCc: specific ? String(t.displacement_cc ?? '') : values.displacementCc,
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        templateId: values.templateId || undefined,
        name: values.name,
        make: values.make,
        model: values.model,
        year: optionalNumber(values.year),
        stroke: Number(values.stroke),
        displacementCc: optionalNumber(values.displacementCc),
        startingHours: optionalNumber(values.startingHours),
      }),
    }).catch(() => null);

    setPending(false);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      setError(body?.issues?.[0]?.message ?? body?.error ?? 'Could not save the vehicle');
      return;
    }

    setValues(empty);
    router.push('/garage');
    router.refresh();
  }

  return (
    <Card sx={{ maxWidth: 560 }}>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            select
            label="Template"
            value={values.templateId}
            onChange={(e) => pickTemplate(e.target.value)}
            helperText="Copies the parts and service intervals. You can change them later."
          >
            <MenuItem value="">No template</MenuItem>
            {templates.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {templateLabel(t)}
              </MenuItem>
            ))}
          </TextField>
          <TextField label="Nickname" required slotProps={{ htmlInput: { maxLength: 80 } }} {...field('name')} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Make" required fullWidth {...field('make')} />
            <TextField label="Model" required fullWidth {...field('model')} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Year"
              type="number"
              fullWidth
              slotProps={{ htmlInput: { min: 1950, max: 2100 } }}
              {...field('year')}
            />
            <TextField select label="Engine" fullWidth {...field('stroke')}>
              <MenuItem value="2">2-stroke</MenuItem>
              <MenuItem value="4">4-stroke</MenuItem>
            </TextField>
            <TextField
              label="Displacement (cc)"
              type="number"
              fullWidth
              slotProps={{ htmlInput: { min: 1, max: 2000 } }}
              {...field('displacementCc')}
            />
          </Stack>
          <TextField
            label="Current hours"
            type="number"
            slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
            helperText="From the hour meter. Leave blank for a new bike."
            {...field('startingHours')}
          />
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            <LinkButton href="/garage" variant="outlined">
              Cancel
            </LinkButton>
            <Button type="submit" variant="contained" loading={pending}>
              Add vehicle
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

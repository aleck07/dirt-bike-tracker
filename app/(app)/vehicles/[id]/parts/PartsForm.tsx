'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ExpandMore from '@mui/icons-material/ExpandMore';
import DeleteButton from '@/app/components/DeleteButton';
import LinkButton from '@/app/components/LinkButton';
import { label, money } from '@/lib/format';
import type { Component, ComponentAction, ComponentCategory } from '@/lib/types';
import { ComponentAction as Actions, ComponentCategory as Categories } from '@/lib/validators';

type Part = Pick<
  Component,
  'id' | 'name' | 'category' | 'action' | 'interval_hours' | 'interval_months' | 'cost' | 'notes'
> & { serviceCount: number };
type Values = {
  category: ComponentCategory;
  action: ComponentAction;
  hours: string;
  months: string;
  cost: string;
  notes: string;
};

const toValues = (p: Part): Values => ({
  category: p.category,
  action: p.action,
  hours: p.interval_hours?.toString() ?? '',
  months: p.interval_months?.toString() ?? '',
  cost: p.cost?.toString() ?? '',
  notes: p.notes ?? '',
});

const toNumber = (value: string) => (value === '' ? null : Number(value));

const fields = [
  { key: 'hours', label: 'Every (hours)', props: { min: 0.1, step: 0.1, inputMode: 'decimal' } },
  { key: 'months', label: 'Every (months)', props: { min: 1, max: 600, step: 1, inputMode: 'numeric' } },
  { key: 'cost', label: 'Price', props: { min: 0, step: 0.01, inputMode: 'decimal' } },
] as const;

type Field = (typeof fields)[number]['key'];

function fieldError(v: Values, key: Field) {
  if (key !== 'cost' && !v.hours && !v.months) return 'Set hours or months';
  if (v[key] === '') return null;
  const value = Number(v[key]);
  if (key === 'hours') return value > 0 && value <= 99_999 ? null : 'Must be above 0';
  if (key === 'months') return Number.isInteger(value) && value >= 1 && value <= 600 ? null : 'Whole number, 1 to 600';
  return value >= 0 ? null : "Can't be negative";
}

function summarize(tasks: Values[]) {
  return tasks
    .map((v) => {
      const every = [v.hours && `${v.hours} h`, v.months && `${v.months} mo`].filter(Boolean).join(' / ');
      const price = v.cost === '' ? '' : `, ${money(Number(v.cost))}`;
      return `${label(v.action)}${every && ` every ${every}`}${price}`;
    })
    .join(' · ');
}

export default function PartsForm({ vehicleId, parts }: { vehicleId: string; parts: Part[] }) {
  const router = useRouter();
  const [values, setValues] = useState(() => Object.fromEntries(parts.map((p) => [p.id, toValues(p)])));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const groups = [...Map.groupBy(parts, (p) => p.name)];
  const [open, setOpen] = useState<string[]>(() => (groups.length === 1 ? [groups[0][0]] : []));

  const isChanged = (p: Part) => JSON.stringify(values[p.id]) !== JSON.stringify(toValues(p));
  const changed = parts.filter(isChanged);
  const duplicateTask = (p: Part) =>
    parts.some((o) => o.id !== p.id && o.name === p.name && values[o.id].action === values[p.id].action);
  const isInvalid = (p: Part) => duplicateTask(p) || fields.some((f) => fieldError(values[p.id], f.key) !== null);
  const shown = groups.filter(([name]) => name.toLowerCase().includes(search.trim().toLowerCase()));
  const allOpen = shown.every(([name]) => open.includes(name));

  function update(ids: string[], change: Partial<Values>) {
    setValues((all) => ({ ...all, ...Object.fromEntries(ids.map((id) => [id, { ...all[id], ...change }])) }));
  }

  function toggle(name: string, expanded: boolean) {
    setOpen((names) => (expanded ? [...names, name] : names.filter((n) => n !== name)));
  }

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
    const invalid = changed.filter(isInvalid);
    if (invalid.length > 0) {
      setSearch('');
      setOpen((names) => [...new Set([...names, ...invalid.map((p) => p.name)])]);
      setError('Fix the highlighted fields before saving');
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
          category: v.category,
          action: v.action,
          notes: v.notes.trim() || null,
          intervalHours: toNumber(v.hours),
          intervalMonths: toNumber(v.months),
          cost: toNumber(v.cost),
        }),
      }).catch(() => null);
      if (!res?.ok) {
        const body = await res?.json().catch(() => null);
        failed.push(`${part.name} (${v.action})${body?.error ? `: ${body.error}` : ''}`);
      }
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
    // Fields inside closed sections can't show the browser's own messages, so they are checked in onSubmit
    <Box component="form" noValidate onSubmit={onSubmit} sx={{ maxWidth: 1100 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, mb: 2 }}>
        <TextField
          label="Search parts"
          type="search"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, maxWidth: { sm: 360 } }}
        />
        <Stack direction="row" spacing={1} sx={{ ml: { sm: 'auto !important' } }}>
          <Button disabled={shown.length === 0} onClick={() => setOpen(allOpen ? [] : shown.map(([name]) => name))}>
            {allOpen && shown.length > 0 ? 'Collapse all' : 'Expand all'}
          </Button>
          <LinkButton href={`/vehicles/${vehicleId}/parts/new`} variant="outlined">
            Add part
          </LinkButton>
        </Stack>
      </Stack>

      {shown.length === 0 && <Typography color="text.secondary">No parts match “{search}”.</Typography>}
      {shown.map(([name, tasks]) => {
        const edited = tasks.some(isChanged);
        const invalid = tasks.some((p) => isChanged(p) && isInvalid(p));
        return (
          <Accordion
            key={name}
            disableGutters
            elevation={0}
            expanded={open.includes(name)}
            onChange={(_, expanded) => toggle(name, expanded)}
            sx={{ border: 1, borderColor: 'divider', mb: 1, borderRadius: 2, '&::before': { display: 'none' } }}
          >
            <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 2.5, py: 0.5 }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center', width: '100%', pr: 2, minWidth: 0 }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 500 }}>{name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {summarize(tasks.map((p) => values[p.id]))}
                  </Typography>
                </Box>
                {invalid ? (
                  <Chip color="error" label="Check fields" />
                ) : (
                  edited && <Chip color="warning" label="Unsaved" />
                )}
              </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 2.5, pb: 2.5 }}>
              <Stack spacing={2.5} divider={<Divider />}>
                <TextField
                  select
                  label="Category"
                  size="small"
                  sx={{ maxWidth: { sm: 280 }, mt: 1 }}
                  value={values[tasks[0].id].category}
                  onChange={(e) =>
                    update(
                      tasks.map((t) => t.id),
                      { category: e.target.value as ComponentCategory },
                    )
                  }
                >
                  {Categories.options.map((c) => (
                    <MenuItem key={c} value={c}>
                      {label(c)}
                    </MenuItem>
                  ))}
                </TextField>
                {tasks.map((p) => (
                  <Stack key={p.id} spacing={2} role="group" aria-label={`${name} (${p.action})`}>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', md: '1.2fr 1fr 1fr 1fr auto' },
                        gap: 1.5,
                        alignItems: 'start',
                      }}
                    >
                      <TextField
                        select
                        label="Task"
                        size="small"
                        error={duplicateTask(p)}
                        helperText={duplicateTask(p) && 'This part already has this task'}
                        value={values[p.id].action}
                        onChange={(e) => update([p.id], { action: e.target.value as ComponentAction })}
                      >
                        {Actions.options.map((a) => (
                          <MenuItem key={a} value={a}>
                            {label(a)}
                          </MenuItem>
                        ))}
                      </TextField>
                      {fields.map((f) => {
                        const problem = fieldError(values[p.id], f.key);
                        return (
                          <TextField
                            key={f.key}
                            label={f.label}
                            type="number"
                            size="small"
                            error={problem !== null}
                            helperText={problem}
                            slotProps={{
                              htmlInput: f.props,
                              ...(f.key === 'cost' && {
                                input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                              }),
                            }}
                            value={values[p.id][f.key]}
                            onChange={(e) => update([p.id], { [f.key]: e.target.value })}
                          />
                        );
                      })}
                      <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, justifySelf: 'end' }}>
                        <DeleteButton
                          url={`/api/components/${p.id}`}
                          label="Remove"
                          confirmLabel="Remove"
                          title={`Remove ${name} (${p.action})`}
                          ariaLabel={`Remove ${name} (${p.action})`}
                          warning={removalWarning(p)}
                          redirectTo={`/vehicles/${vehicleId}/parts`}
                        />
                      </Box>
                    </Box>
                    <TextField
                      label="Notes"
                      size="small"
                      multiline
                      slotProps={{ htmlInput: { maxLength: 1000 } }}
                      value={values[p.id].notes}
                      onChange={(e) => update([p.id], { notes: e.target.value })}
                    />
                  </Stack>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* Stays in view while scrolling a long list */}
      <Box sx={{ position: 'sticky', bottom: 0, bgcolor: 'background.default', py: 2, zIndex: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary" aria-live="polite" sx={{ mr: 'auto !important' }}>
            {changed.length === 0
              ? 'No unsaved changes'
              : `${changed.length} unsaved ${changed.length === 1 ? 'task' : 'tasks'}`}
          </Typography>
          <LinkButton href={`/vehicles/${vehicleId}`} variant="outlined">
            Cancel
          </LinkButton>
          <Button type="submit" variant="contained" loading={pending} disabled={changed.length === 0}>
            Save changes
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

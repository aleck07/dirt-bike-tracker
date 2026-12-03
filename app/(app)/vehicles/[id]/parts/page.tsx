import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { z } from 'zod';
import EmptyState from '@/app/components/EmptyState';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import PartsForm from './PartsForm';

export const metadata: Metadata = { title: 'Edit parts · RevLog' };

async function Form({ params }: { params: PageProps<'/vehicles/[id]/parts'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const vehicle = await getVehicle(await createClient(), id);
  if (!vehicle) notFound();

  if (vehicle.parts.length === 0) {
    return (
      <EmptyState title="No parts yet">
        <LinkButton href={`/vehicles/${id}/parts/new`} variant="contained">
          Add part
        </LinkButton>
      </EmptyState>
    );
  }

  const parts = vehicle.parts
    .map(({ id, name, category, action, interval_hours, interval_months, cost, notes }) => ({
      id,
      name,
      category,
      action,
      notes,
      interval_hours,
      interval_months,
      cost,
      serviceCount: vehicle.services.filter((s) => s.component_id === id).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.action.localeCompare(b.action));

  // Keyed on the saved values so the form never shows stale ones
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <LinkButton href={`/vehicles/${id}/parts/new`} variant="outlined">
        Add part
      </LinkButton>
      <PartsForm key={JSON.stringify(parts)} vehicleId={id} parts={parts} />
    </Stack>
  );
}

export default function PartsPage({ params }: PageProps<'/vehicles/[id]/parts'>) {
  return (
    <>
      <PageHeader title="Edit parts" subtitle="Tasks, service intervals and what each job costs you" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 720 }} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

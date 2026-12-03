import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { z } from 'zod';
import EmptyState from '@/app/components/EmptyState';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import PartsForm from './PartsForm';

export const metadata: Metadata = { title: 'Edit parts · RevLog' };

async function Parts({ params }: { params: PageProps<'/vehicles/[id]/parts'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const vehicle = await getVehicle(await createClient(), id);
  if (!vehicle) notFound();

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

  return (
    <>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs sx={{ mb: 1 }}>
            <TextLink href="/garage">Garage</TextLink>
            <TextLink href={`/vehicles/${id}`}>{vehicle.name}</TextLink>
            <Typography color="text.secondary">Edit parts</Typography>
          </Breadcrumbs>
        }
        title="Edit parts"
        subtitle="Open a part to change its tasks, intervals and prices"
      />
      {parts.length === 0 ? (
        <EmptyState title="No parts yet">
          <LinkButton href={`/vehicles/${id}/parts/new`} variant="contained">
            Add part
          </LinkButton>
        </EmptyState>
      ) : (
        // Keyed on the saved values so the form never shows stale ones
        <PartsForm key={JSON.stringify(parts)} vehicleId={id} parts={parts} />
      )}
    </>
  );
}

export default function PartsPage({ params }: PageProps<'/vehicles/[id]/parts'>) {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
      <Parts params={params} />
    </Suspense>
  );
}

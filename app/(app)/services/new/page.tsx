import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { z } from 'zod';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import ServiceForm from './ServiceForm';

export const metadata: Metadata = { title: 'Log service · RevLog' };

async function Form({ searchParams }: { searchParams: PageProps<'/services/new'>['searchParams'] }) {
  const { vehicle: vehicleId, part } = await searchParams;
  if (!z.uuid().safeParse(vehicleId).success) notFound();

  const vehicle = await getVehicle(await createClient(), vehicleId as string);
  if (!vehicle) notFound();

  if (vehicle.parts.length === 0) {
    return <EmptyState title="No parts to service">This bike was added without a template.</EmptyState>;
  }

  const selected = vehicle.parts.find((p) => p.id === part) ?? vehicle.parts[0];
  return (
    <ServiceForm
      key={selected.id}
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      totalHours={vehicle.totalHours}
      parts={vehicle.parts.map(({ id, name, action, cost }) => ({ id, name, action, cost }))}
      initialPartId={selected.id}
    />
  );
}

export default function NewServicePage({ searchParams }: PageProps<'/services/new'>) {
  return (
    <>
      <PageHeader title="Log service" subtitle="Resets the hours on the part you worked on" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}

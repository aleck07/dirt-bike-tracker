import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { z } from 'zod';
import PageHeader from '@/app/components/PageHeader';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import PartForm from './PartForm';

export const metadata: Metadata = { title: 'Add part · RevLog' };

async function Form({ params }: { params: PageProps<'/vehicles/[id]/parts/new'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const vehicle = await getVehicle(await createClient(), id);
  if (!vehicle) notFound();

  return <PartForm key={id} vehicleId={id} parts={vehicle.parts.map(({ name, category }) => ({ name, category }))} />;
}

export default function NewPartPage({ params }: PageProps<'/vehicles/[id]/parts/new'>) {
  return (
    <>
      <PageHeader title="Add part" subtitle="Track a new maintenance task on this bike" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

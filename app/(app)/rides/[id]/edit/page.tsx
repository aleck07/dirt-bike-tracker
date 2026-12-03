import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { z } from 'zod';
import PageHeader from '@/app/components/PageHeader';
import { createClient } from '@/lib/supabase/server';
import RideForm from '../../new/RideForm';

export const metadata: Metadata = { title: 'Edit ride · RevLog' };

async function Form({ params }: { params: PageProps<'/rides/[id]/edit'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const [ride, vehicles] = await Promise.all([
    supabase.from('rides').select('*').eq('id', id).maybeSingle(),
    supabase.from('vehicles').select('id, name').order('created_at'),
  ]);
  if (ride.error) throw ride.error;
  if (vehicles.error) throw vehicles.error;
  if (!ride.data) notFound();

  return <RideForm key={id} ride={ride.data} vehicles={vehicles.data} initialVehicleId={ride.data.vehicle_id} />;
}

export default function EditPage({ params }: PageProps<'/rides/[id]/edit'>) {
  return (
    <>
      <PageHeader title="Edit ride" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

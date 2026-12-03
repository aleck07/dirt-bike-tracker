import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import VehicleView from './VehicleView';

async function Vehicle({ params }: { params: PageProps<'/vehicles/[id]'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const vehicle = await getVehicle(await createClient(), id);
  if (!vehicle) notFound();

  return <VehicleView vehicle={vehicle} />;
}

export default function VehiclePage({ params }: PageProps<'/vehicles/[id]'>) {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
      <Vehicle params={params} />
    </Suspense>
  );
}

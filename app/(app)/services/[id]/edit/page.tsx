import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { z } from 'zod';
import PageHeader from '@/app/components/PageHeader';
import { getVehicle } from '@/lib/garage';
import { createClient } from '@/lib/supabase/server';
import ServiceForm from '../../new/ServiceForm';

export const metadata: Metadata = { title: 'Edit service · RevLog' };

async function Form({ params }: { params: PageProps<'/services/[id]/edit'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: service, error } = await supabase.from('services').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!service) notFound();

  const vehicle = await getVehicle(supabase, service.vehicle_id);
  if (!vehicle) notFound();

  return (
    <ServiceForm
      key={id}
      service={service}
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      totalHours={vehicle.totalHours}
      parts={vehicle.parts.map(({ id, name, action, cost }) => ({ id, name, action, cost }))}
      initialPartId={service.component_id}
    />
  );
}

export default function EditPage({ params }: PageProps<'/services/[id]/edit'>) {
  return (
    <>
      <PageHeader title="Edit service" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import Skeleton from '@mui/material/Skeleton';
import PageHeader from '@/app/components/PageHeader';
import { createClient } from '@/lib/supabase/server';
import VehicleForm from './VehicleForm';

export const metadata: Metadata = { title: 'Add vehicle · RevLog' };

async function Form() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('vehicle_templates').select('*').order('make').order('model').order('variant');
  if (error) throw error;

  return <VehicleForm templates={data} />;
}

export default function NewVehiclePage() {
  return (
    <>
      <PageHeader title="Add vehicle" subtitle="Pick a template to fill in its maintenance schedule" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form />
      </Suspense>
    </>
  );
}

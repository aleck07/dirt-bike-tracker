import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Skeleton from '@mui/material/Skeleton';
import { z } from 'zod';
import PageHeader from '@/app/components/PageHeader';
import { createClient } from '@/lib/supabase/server';
import VehicleForm from '../../new/VehicleForm';

export const metadata: Metadata = { title: 'Edit bike · RevLog' };

async function Form({ params }: { params: PageProps<'/vehicles/[id]/edit'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: vehicle, error } = await supabase.from('vehicles').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!vehicle) notFound();

  return <VehicleForm key={id} vehicle={vehicle} />;
}

export default function EditPage({ params }: PageProps<'/vehicles/[id]/edit'>) {
  return (
    <>
      <PageHeader title="Edit bike" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

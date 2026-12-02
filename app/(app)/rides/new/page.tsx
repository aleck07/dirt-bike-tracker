import { Suspense } from 'react';
import type { Metadata } from 'next';
import Skeleton from '@mui/material/Skeleton';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { createClient } from '@/lib/supabase/server';
import RideForm from './RideForm';

export const metadata: Metadata = { title: 'Log ride · RevLog' };

async function Form({ searchParams }: { searchParams: PageProps<'/rides/new'>['searchParams'] }) {
  const { vehicle } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from('vehicles').select('id, name').order('created_at');
  if (error) throw error;

  if (data.length === 0) {
    return (
      <EmptyState title="No vehicles yet">
        <TextLink href="/vehicles/new">Add a bike</TextLink> before logging a ride.
      </EmptyState>
    );
  }

  const selected = data.find((v) => v.id === vehicle)?.id ?? data[0].id;
  return <RideForm key={selected} vehicles={data} initialVehicleId={selected} />;
}

export default function NewRidePage({ searchParams }: PageProps<'/rides/new'>) {
  return (
    <>
      <PageHeader title="Log ride" subtitle="Harsher conditions add more wear to the parts they affect" />
      <Suspense fallback={<Skeleton variant="rounded" height={420} sx={{ maxWidth: 560 }} />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}

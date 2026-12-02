import { Suspense } from 'react';
import type { Metadata } from 'next';
import Skeleton from '@mui/material/Skeleton';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { getVehicleRows } from '@/lib/garage';
import { vehicleStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import StatsView from './StatsView';

export const metadata: Metadata = { title: 'Part life · RevLog' };

async function PartLife() {
  const vehicles = await getVehicleRows(await createClient());

  if (vehicles.length === 0) {
    return (
      <EmptyState title="No vehicles yet">
        <TextLink href="/vehicles/new">Add a bike</TextLink> to start tracking part life and costs.
      </EmptyState>
    );
  }

  return <StatsView vehicles={vehicles.map(vehicleStats)} />;
}

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Part life" subtitle="How long your parts really last, and what riding costs you" />
      <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
        <PartLife />
      </Suspense>
    </>
  );
}

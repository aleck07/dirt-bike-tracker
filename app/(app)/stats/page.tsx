import { Suspense } from 'react';
import type { Metadata } from 'next';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { getVehicleRows } from '@/lib/garage';
import { vehicleStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import StatsView from './StatsView';
import VehicleSwitcher from './VehicleSwitcher';

export const metadata: Metadata = { title: 'Part life · RevLog' };

async function PartLife({ searchParams }: { searchParams: PageProps<'/stats'>['searchParams'] }) {
  const { vehicle: requested } = await searchParams;
  const vehicles = await getVehicleRows(await createClient());

  if (vehicles.length === 0) {
    return (
      <EmptyState title="No vehicles yet">
        <TextLink href="/vehicles/new">Add a bike</TextLink> to start tracking part life and costs.
      </EmptyState>
    );
  }

  const vehicle = vehicles.find((v) => v.id === requested) ?? vehicles[0];

  return (
    <Stack spacing={2}>
      <VehicleSwitcher vehicles={vehicles.map(({ id, name }) => ({ id, name }))} selected={vehicle.id} />
      <StatsView stats={vehicleStats(vehicle)} />
    </Stack>
  );
}

export default function StatsPage({ searchParams }: PageProps<'/stats'>) {
  return (
    <>
      <PageHeader title="Part life" subtitle="How long your parts really last, and what riding costs you" />
      <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
        <PartLife searchParams={searchParams} />
      </Suspense>
    </>
  );
}

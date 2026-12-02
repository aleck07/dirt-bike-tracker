import { Suspense } from 'react';
import type { Metadata } from 'next';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import VehicleCard from '@/app/components/VehicleCard';
import EmptyState from '@/app/components/EmptyState';
import { createClient } from '@/lib/supabase/server';
import type { VehicleSummary } from '@/lib/types';

export const metadata: Metadata = { title: 'Garage · RevLog' };

async function Vehicles() {
  const supabase = await createClient();
  void supabase;
  // TODO: load vehicles + components/rides/services and build summaries
  // (same logic as GET /api/vehicles; share it in a lib/queries.ts).
  const vehicles: VehicleSummary[] = [];

  if (vehicles.length === 0) {
    return <EmptyState title="No vehicles yet">Add your first bike to start tracking hours.</EmptyState>;
  }
  return (
    <Grid container spacing={2}>
      {vehicles.map((v) => (
        <Grid key={v.id} size={{ xs: 12, md: 4 }}>
          <VehicleCard vehicle={v} />
        </Grid>
      ))}
    </Grid>
  );
}

function VehiclesSkeleton() {
  return (
    <Grid container spacing={2}>
      {[0, 1, 2].map((i) => (
        <Grid key={i} size={{ xs: 12, md: 4 }}>
          <Skeleton variant="rounded" height={260} />
        </Grid>
      ))}
    </Grid>
  );
}

export default function GaragePage() {
  return (
    <>
      <PageHeader
        title="Garage"
        subtitle="Your vehicles and what needs attention"
        actions={
          <>
            {/* TODO: routes or dialogs for these forms */}
            <LinkButton href="/garage" variant="outlined">Add vehicle</LinkButton>
            <LinkButton href="/garage" variant="contained">Log ride</LinkButton>
          </>
        }
      />
      <Suspense fallback={<VehiclesSkeleton />}>
        <Vehicles />
      </Suspense>
    </>
  );
}

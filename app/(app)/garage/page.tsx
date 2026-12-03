import { Suspense } from 'react';
import type { Metadata } from 'next';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import StatCard from '@/app/components/StatCard';
import VehicleCard from '@/app/components/VehicleCard';
import EmptyState from '@/app/components/EmptyState';
import { money } from '@/lib/format';
import { compareUrgency, getVehicleRows, toDetail } from '@/lib/garage';
import { averageCostPerRide, sum, vehicleStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import { requestTimeZone } from '@/lib/time-zone';
import NeedsAttention from './NeedsAttention';

export const metadata: Metadata = { title: 'Garage · RevLog' };

async function Garage() {
  const rows = await getVehicleRows(await createClient());

  if (rows.length === 0) {
    return <EmptyState title="No vehicles yet">Add your first bike to start tracking hours.</EmptyState>;
  }

  const timeZone = await requestTimeZone();
  const vehicles = rows.map((row) => toDetail(row, timeZone));
  const stats = rows.map(vehicleStats);
  const attention = vehicles
    .flatMap((vehicle) => vehicle.parts.filter((p) => p.status !== 'ok').map((part) => ({ part, vehicle })))
    .sort((a, b) => compareUrgency(a.part, b.part));
  const overdue = attention.filter((a) => a.part.status === 'overdue').length;
  const across = `Across ${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'}`;

  const totals = [
    { label: 'Needs attention', value: attention.length, caption: `${overdue} overdue, ${attention.length - overdue} due soon` },
    {
      label: 'Hours this season',
      value: `${sum(vehicles.map((v) => v.seasonHours)).toFixed(1)} h`,
      caption: across,
    },
    { label: 'Avg cost per ride', value: money(averageCostPerRide(stats)), caption: 'From logged services' },
    { label: 'Parts tracked', value: sum(stats.map((s) => s.partCount)), caption: across },
  ];

  return (
    <Stack spacing={4}>
      <Grid container spacing={2}>
        {totals.map((t) => (
          <Grid key={t.label} size={{ xs: 6, lg: 3 }}>
            <StatCard {...t} />
          </Grid>
        ))}
      </Grid>
      <div>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Vehicles
        </Typography>
        <Grid container spacing={2}>
          {vehicles.map((v) => (
            <Grid key={v.id} size={{ xs: 12, md: 6, lg: 4, xl: 3 }}>
              <VehicleCard vehicle={v} />
            </Grid>
          ))}
        </Grid>
      </div>
      <NeedsAttention items={attention} />
    </Stack>
  );
}

function GarageSkeleton() {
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
            <LinkButton href="/vehicles/new" variant="outlined">Add vehicle</LinkButton>
            <LinkButton href="/rides/new" variant="contained">Log ride</LinkButton>
          </>
        }
      />
      <Suspense fallback={<GarageSkeleton />}>
        <Garage />
      </Suspense>
    </>
  );
}

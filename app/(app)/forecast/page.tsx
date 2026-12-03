import { Suspense } from 'react';
import type { Metadata } from 'next';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { breakInHours, getVehicleRows, seasonCalendar } from '@/lib/garage';
import { forecast } from '@/lib/maintenance';
import { createClient } from '@/lib/supabase/server';
import { requestTimeZone } from '@/lib/time-zone';
import ForecastControls from './ForecastControls';
import ForecastView from './ForecastView';
import { readPlan } from './plan';

export const metadata: Metadata = { title: 'Season forecast · RevLog' };

async function SeasonForecast({ searchParams }: { searchParams: PageProps<'/forecast'>['searchParams'] }) {
  const params = await searchParams;
  const vehicles = await getVehicleRows(await createClient());

  if (vehicles.length === 0) {
    return (
      <EmptyState title="No vehicles yet">
        <TextLink href="/vehicles/new">Add a bike</TextLink> to see its forecast.
      </EmptyState>
    );
  }

  const vehicle = vehicles.find((v) => v.id === params.vehicle) ?? vehicles[0];
  const plan = readPlan(params, vehicle);

  const result = forecast(
    vehicle.components,
    vehicle.rides,
    vehicle.services,
    plan.hours,
    breakInHours(vehicle),
    seasonCalendar(vehicle, plan, await requestTimeZone()),
  );

  return (
    <Stack spacing={2}>
      <ForecastControls key={JSON.stringify(plan)} vehicles={vehicles.map(({ id, name }) => ({ id, name }))} plan={plan} />
      <ForecastView forecast={result} plan={plan} />
    </Stack>
  );
}

export default function ForecastPage({ searchParams }: PageProps<'/forecast'>) {
  return (
    <>
      <PageHeader title="Season forecast" subtitle="When services fall due and what the season will cost" />
      <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
        <SeasonForecast searchParams={searchParams} />
      </Suspense>
    </>
  );
}

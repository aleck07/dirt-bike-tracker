import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { z } from 'zod';
import EmptyState from '@/app/components/EmptyState';
import PageHeader from '@/app/components/PageHeader';
import TextLink from '@/app/components/TextLink';
import { getVehicleRow, seasonCalendar, toDetail } from '@/lib/garage';
import { monthsFrom, resetTimes } from '@/lib/maintenance';
import { savedPlan } from '@/lib/season';
import { createClient } from '@/lib/supabase/server';
import { requestTimeZone } from '@/lib/time-zone';
import SetupForm from './SetupForm';

export const metadata: Metadata = { title: 'Last done · RevLog' };

async function Setup({ params }: { params: PageProps<'/vehicles/[id]/setup'>['params'] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const row = await getVehicleRow(await createClient(), id);
  if (!row) notFound();

  const timeZone = await requestTimeZone();
  const vehicle = toDetail(row, timeZone);
  const { addedOn } = seasonCalendar(row, savedPlan(row), timeZone);
  // Once a task has a logged service, the service history is what counts
  const tasks = vehicle.parts
    .filter((p) => resetTimes(p, row.components, row.services).length === 0)
    .sort((a, b) => a.name.localeCompare(b.name) || a.action.localeCompare(b.action))
    .map((p) => ({
      id: p.id,
      name: p.name,
      action: p.action,
      intervalHours: p.interval_hours,
      intervalMonths: p.interval_months,
      used: p.used,
      hoursSet: p.initial_hours !== null,
      monthsFrom: monthsFrom(p) ?? addedOn,
    }));

  return (
    <>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs sx={{ mb: 1 }}>
            <TextLink href="/garage">Garage</TextLink>
            <TextLink href={`/vehicles/${id}`}>{vehicle.name}</TextLink>
            <Typography color="text.secondary">Last done</Typography>
          </Breadcrumbs>
        }
        title="When was it last done?"
        subtitle="For work done before you started logging it here"
      />
      {tasks.length === 0 ? (
        <EmptyState title="Nothing to set">
          Every task already has a logged service, or this bike has no tasks yet.
        </EmptyState>
      ) : (
        <SetupForm key={JSON.stringify(tasks)} vehicleId={id} totalHours={vehicle.totalHours} tasks={tasks} />
      )}
    </>
  );
}

export default function SetupPage({ params }: PageProps<'/vehicles/[id]/setup'>) {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
      <Setup params={params} />
    </Suspense>
  );
}

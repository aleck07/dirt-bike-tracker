import { Suspense } from 'react';
import type { Metadata } from 'next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PageHeader from '@/app/components/PageHeader';
import EmptyState from '@/app/components/EmptyState';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Season forecast · RevLog' };

async function Forecast() {
  const supabase = await createClient();
  void supabase;
  // TODO: pick a vehicle, call forecast() (GET /api/vehicles/:id/forecast?hours=)
  // and show services due across the season, part costs, cost per ride/hour.
  return (
    <Card>
      <CardContent>
        <Typography variant="h2" sx={{ mb: 2 }}>Planned riding</Typography>
        {/* TODO: client component that drives ?hours= */}
        <TextField label="Planned hours this season" type="number" defaultValue={70} sx={{ mb: 3, maxWidth: 260 }} />
        <EmptyState title="Add a vehicle to see its forecast" />
      </CardContent>
    </Card>
  );
}

export default function ForecastPage() {
  return (
    <>
      <PageHeader title="Season forecast" subtitle="When services fall due and what the season will cost" />
      <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
        <Forecast />
      </Suspense>
    </>
  );
}

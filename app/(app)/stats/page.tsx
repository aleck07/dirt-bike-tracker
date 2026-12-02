import { Suspense } from 'react';
import type { Metadata } from 'next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import PageHeader from '@/app/components/PageHeader';
import StatCard from '@/app/components/StatCard';
import EmptyState from '@/app/components/EmptyState';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Part life · RevLog' };

async function PartLife() {
  const supabase = await createClient();
  void supabase;
  // TODO: per vehicle, GET /api/vehicles/:id/stats logic: rated interval vs measuredLife,
  // plus totals. Charts: secondary = actual life, primary = rated (colors.md).
  return (
    <>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          ['Hours this season', '0 h'],
          ['Avg cost per ride', 'n/a'],
          ['Parts tracked', '0'],
        ].map(([label, value]) => (
          <Grid key={label} size={{ xs: 12, sm: 4 }}>
            <StatCard label={label} value={value} />
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent>
          <Typography variant="h2" sx={{ mb: 2 }}>Rated vs your actual life</Typography>
          <EmptyState title="Not enough service history">
            Measured life appears after a part has been serviced twice.
          </EmptyState>
        </CardContent>
      </Card>
    </>
  );
}

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Part life" subtitle="How long your parts really last compared to the rated interval" />
      <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
        <PartLife />
      </Suspense>
    </>
  );
}

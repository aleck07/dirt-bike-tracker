import { Suspense } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import EmptyState from '@/app/components/EmptyState';
import { createClient } from '@/lib/supabase/server';
import { Condition } from '@/lib/validators';

async function VehicleDetail({ params }: { params: PageProps<'/vehicles/[id]'>['params'] }) {
  const { id } = await params;
  const supabase = await createClient();
  void supabase;
  // TODO: load the vehicle (notFound() if missing), its components with status, and rides.
  const name = 'Vehicle';

  return (
    <>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs sx={{ mb: 1 }}>
            <Link component={NextLink} href="/garage">Garage</Link>
            <Typography color="text.secondary">{name}</Typography>
          </Breadcrumbs>
        }
        title={name}
        subtitle={`Vehicle ${id}`}
        actions={
          <>
            <LinkButton href={`/vehicles/${id}`} variant="outlined">Log service</LinkButton>
            <LinkButton href={`/vehicles/${id}`} variant="contained">Log ride</LinkButton>
          </>
        }
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h2" sx={{ mb: 2 }}>Maintenance</Typography>
              {/* TODO: components table: item, StatusChip, remaining hours, "Log service" */}
              <EmptyState title="No components">Components are copied from a template when the vehicle is added.</EmptyState>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card>
            <CardContent>
              <Typography variant="h2" sx={{ mb: 2 }}>Rides</Typography>
              {/* TODO: make these filter the list (?condition=) via GET /api/vehicles/:id/rides */}
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1, mb: 2 }}>
                {Condition.options.map((c) => (
                  <Chip key={c} label={c[0].toUpperCase() + c.slice(1)} variant="outlined" color="primary" />
                ))}
              </Stack>
              <EmptyState title="No rides logged" />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}

export default function VehiclePage({ params }: PageProps<'/vehicles/[id]'>) {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={400} />}>
      <VehicleDetail params={params} />
    </Suspense>
  );
}

import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import StatCard from '@/app/components/StatCard';
import TextLink from '@/app/components/TextLink';
import { money } from '@/lib/format';
import type { VehicleDetail } from '@/lib/types';
import MaintenanceSchedule from './MaintenanceSchedule';
import PreRideChecklist from './PreRideChecklist';
import RecentActivity from './RecentActivity';
import RidingConditions from './RidingConditions';

export default function VehicleView({ vehicle }: { vehicle: VehicleDetail }) {
  const overdue = vehicle.parts.filter((p) => p.status === 'overdue').length;
  const dueSoon = vehicle.parts.filter((p) => p.status === 'due_soon').length;
  const totals = [
    { label: 'Total hours', value: `${vehicle.totalHours.toFixed(1)} h`, caption: `${vehicle.rides.length} rides logged` },
    { label: 'Needs attention', value: overdue + dueSoon, caption: `${overdue} overdue, ${dueSoon} due soon` },
    {
      label: 'Next up',
      value: vehicle.dueLabel ?? 'n/a',
      caption: vehicle.nextItem ?? 'No parts yet',
    },
    { label: 'Cost per ride', value: money(vehicle.costPerRide), caption: 'From logged services' },
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs sx={{ mb: 1 }}>
            <TextLink href="/garage">Garage</TextLink>
            <Typography color="text.secondary">{vehicle.name}</Typography>
          </Breadcrumbs>
        }
        title={vehicle.name}
        subtitle={vehicle.subtitle}
        actions={
          <>
            <LinkButton href={`/vehicles/${vehicle.id}/edit`} variant="outlined">
              Edit bike
            </LinkButton>
            {vehicle.parts.length > 0 && (
              <LinkButton href={`/services/new?vehicle=${vehicle.id}`} variant="outlined">
                Log service
              </LinkButton>
            )}
            <LinkButton href={`/rides/new?vehicle=${vehicle.id}`} variant="contained">
              Log ride
            </LinkButton>
          </>
        }
      />
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {totals.map((t) => (
          <Grid key={t.label} size={{ xs: 6, lg: 3 }}>
            <StatCard {...t} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardContent>
              <Stack
                direction="row"
                useFlexGap
                spacing={1}
                sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography variant="h2">Maintenance schedule</Typography>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {vehicle.parts.length > 0 && (
                    <LinkButton href={`/vehicles/${vehicle.id}/setup`} size="small">
                      Set last done
                    </LinkButton>
                  )}
                  {vehicle.parts.length > 0 && (
                    <LinkButton href={`/vehicles/${vehicle.id}/parts`} size="small">
                      Edit parts
                    </LinkButton>
                  )}
                  <LinkButton href={`/vehicles/${vehicle.id}/parts/new`} size="small" variant="outlined">
                    Add part
                  </LinkButton>
                </Stack>
              </Stack>
              {vehicle.parts.length === 0 ? (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  No parts yet. Add one to start tracking maintenance.
                </Typography>
              ) : (
                <MaintenanceSchedule key={vehicle.id} parts={vehicle.parts} />
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2}>
            {vehicle.preRide.length > 0 && <PreRideChecklist items={vehicle.preRide} />}
            <RidingConditions vehicle={vehicle} />
            <RecentActivity key={vehicle.id} vehicle={vehicle} />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import StatCard from '@/app/components/StatCard';
import TextLink from '@/app/components/TextLink';
import { money } from '@/lib/format';
import type { VehicleStats } from '@/lib/stats';
import CostPerRide from './CostPerRide';
import LifeBars, { LifeLegend } from './LifeBars';
import SpendByGroup from './SpendByGroup';

export default function StatsView({ stats }: { stats: VehicleStats }) {
  const rides = `${stats.rideCount} ${stats.rideCount === 1 ? 'ride' : 'rides'}`;
  const totals = [
    { label: 'Cost per ride', value: money(stats.costPerRide), caption: `${money(stats.spent)} over ${rides}` },
    {
      label: 'Cost per hour',
      value: money(stats.costPerHour),
      caption: `Expected ${money(stats.ratedCostPerHour)} from rated intervals`,
    },
    {
      label: 'Parts wearing early',
      value: stats.lives.length > 0 ? `${stats.wearingEarly} of ${stats.lives.length}` : 'n/a',
      caption: 'Tasks with a shorter life than rated',
    },
  ];

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {totals.map((t) => (
          <Grid key={t.label} size={{ xs: 12, sm: 4 }}>
            <StatCard {...t} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h2" sx={{ mb: 2 }}>
                Rated vs your actual life
              </Typography>
              {stats.lives.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nothing to compare yet. A part appears once it has been serviced twice, with rides in between.
                </Typography>
              ) : (
                <>
                  <LifeLegend />
                  {stats.lives.map((part) => (
                    <LifeBars key={part.id} part={part} />
                  ))}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2}>
            <CostPerRide key={stats.id} rides={stats.rideCosts} unassigned={stats.unassignedCost} />
            <SpendByGroup groups={stats.spendByGroup} />
          </Stack>
        </Grid>
      </Grid>

      <Typography variant="body2" color="text.secondary">
        Costs come from the services you&apos;ve logged. Part hours are weighted for riding conditions.{' '}
        <TextLink href={`/vehicles/${stats.id}`}>See the maintenance schedule</TextLink>
      </Typography>
    </Stack>
  );
}

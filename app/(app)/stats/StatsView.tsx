import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import StatCard from '@/app/components/StatCard';
import TextLink from '@/app/components/TextLink';
import { money } from '@/lib/format';
import { sum, type VehicleStats } from '@/lib/stats';
import LifeBars, { LifeLegend } from './LifeBars';

export default function StatsView({ vehicles }: { vehicles: VehicleStats[] }) {
  // Only bikes with recorded prices count toward the average
  const costed = vehicles.filter((v) => v.costPerRide !== null);
  const costedRides = sum(costed.map((v) => v.rideCount));
  const totals = [
    ['Hours logged', `${sum(vehicles.map((v) => v.rideHours)).toFixed(1)} h`],
    ['Spent on service', money(sum(vehicles.map((v) => v.spent)))],
    ['Avg cost per ride', money(costedRides > 0 ? sum(costed.map((v) => v.spent)) / costedRides : null)],
    ['Parts tracked', String(sum(vehicles.map((v) => v.partCount)))],
  ];

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {totals.map(([label, value]) => (
          <Grid key={label} size={{ xs: 6, md: 3 }}>
            <StatCard label={label} value={value} />
          </Grid>
        ))}
      </Grid>

      {vehicles.map((v) => (
        <Card key={v.id}>
          <CardContent>
            <Typography variant="h2" sx={{ mb: 2 }}>
              <TextLink href={`/vehicles/${v.id}`} color="inherit" underline="hover">
                {v.name}
              </TextLink>
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {[
                ['Cost per ride', money(v.costPerRide)],
                ['Cost per hour', money(v.costPerHour)],
                ['Expected per hour', money(v.ratedCostPerHour)],
              ].map(([label, value]) => (
                <Grid key={label} size={4}>
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                  <Typography variant="stat" sx={{ fontSize: '1.75rem' }}>
                    {value}
                  </Typography>
                </Grid>
              ))}
            </Grid>

            <Typography variant="h3" sx={{ mb: 1 }}>
              Rated vs your actual life
            </Typography>
            {v.lives.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Nothing to compare yet. A part appears once it has been serviced twice, with rides in between.
              </Typography>
            ) : (
              <>
                <LifeLegend />
                {v.lives.map((part) => (
                  <LifeBars key={part.id} part={part} />
                ))}
              </>
            )}
          </CardContent>
        </Card>
      ))}

      <Typography variant="body2" color="text.secondary">
        Cost per ride and per hour come from the services you&apos;ve logged. Expected per hour comes from your part
        prices and rated intervals. Part hours are weighted for riding conditions.
      </Typography>
    </Stack>
  );
}

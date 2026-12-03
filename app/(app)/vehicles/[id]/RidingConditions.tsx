import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { label } from '@/lib/format';
import { conditionSummary } from '@/lib/maintenance';
import type { VehicleDetail } from '@/lib/types';

export default function RidingConditions({ vehicle }: { vehicle: VehicleDetail }) {
  const { logged, conditions, harder } = conditionSummary(
    vehicle.rides,
    vehicle.parts.map((p) => p.category),
  );

  return (
    <Card>
      <CardContent>
        <Typography variant="h2">Riding conditions</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {logged > 0
            ? 'Harsher conditions count for more than clock hours.'
            : 'Log a ride to see how conditions affect wear.'}
        </Typography>
        <Stack spacing={1.5}>
          {conditions.filter((c) => c.share > 0).map(({ condition, peak, share }) => (
            <div key={condition}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {label(condition)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {peak > 1 ? `up to ×${peak}` : '×1'} · {Math.round(share * 100)}% of hours
                </Typography>
              </Stack>
              <LinearProgress variant="determinate" aria-label={`${label(condition)} share of hours`} value={share * 100} />
            </div>
          ))}
        </Stack>
        {logged > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {logged.toFixed(1)} h logged
            </Typography>
          </>
        )}
        {harder.map((c) => (
          <Stack key={c.category} direction="row" sx={{ justifyContent: 'space-between', mt: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              {label(c.category)}
            </Typography>
            <Typography variant="body2">{c.hours.toFixed(1)} h wear-adjusted</Typography>
          </Stack>
        ))}
      </CardContent>
    </Card>
  );
}

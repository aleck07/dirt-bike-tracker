'use client';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { money, remainingLabel } from '@/lib/format';
import type { VehicleSummary } from '@/lib/types';
import StatusChip from './StatusChip';
import { STATUS_COLOR } from './statusColor';

export default function VehicleCard({ vehicle: v }: { vehicle: VehicleSummary }) {
  return (
    <Card>
      <CardActionArea component={Link} href={`/vehicles/${v.id}`}>
        <CardContent>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h3">{v.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {v.subtitle}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="stat" sx={{ fontSize: '2rem' }}>
                {v.totalHours.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                total hours
              </Typography>
            </Box>
          </Stack>
          <StatusChip status={v.status} sx={{ my: 2 }} />
          {v.nextItem && (
            <>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Next: {v.nextItem}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {v.hoursRemaining !== null && remainingLabel(v.hoursRemaining)}
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, v.percentUsed)}
                color={STATUS_COLOR[v.status]}
              />
            </>
          )}
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Cost / ride <b>{money(v.costPerRide)}</b>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Season <b>{v.seasonHours.toFixed(1)} h</b>
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

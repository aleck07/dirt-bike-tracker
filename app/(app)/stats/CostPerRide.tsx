'use client';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { BarChart } from '@mui/x-charts/BarChart';
import { tokens } from '@/app/tokens';
import { money } from '@/lib/format';
import { sum, type RideCost } from '@/lib/stats';

const RECENT = 8;

const shortDate = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function CostPerRide({ rides, unassigned }: { rides: RideCost[]; unassigned: number }) {
  const [asTable, setAsTable] = useState(false);
  const recent = rides.slice(-RECENT);
  const dates = new Map(recent.map((r) => [r.id, shortDate(r.date)]));
  const hasCost = recent.some((r) => r.cost > 0);

  return (
    <Card>
      <CardContent>
        <Typography variant="h2">Cost per ride</Typography>
        {!hasCost ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Nothing to chart yet. Log a service with a cost after some rides.
          </Typography>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary">
              Last {recent.length} {recent.length === 1 ? 'ride' : 'rides'} · average{' '}
              {money(sum(recent.map((r) => r.cost)) / recent.length)}
            </Typography>
            {asTable ? (
              <Table size="small" aria-label="Cost of recent rides">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Hours</TableCell>
                    <TableCell align="right">Cost</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recent.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{dates.get(r.id)}</TableCell>
                      <TableCell align="right">{r.hours}</TableCell>
                      <TableCell align="right">{money(r.cost)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <BarChart
                height={240}
                hideLegend
                borderRadius={4}
                grid={{ horizontal: true }}
                xAxis={[
                  {
                    scaleType: 'band',
                    data: recent.map((r) => r.id),
                    valueFormatter: (id: string) => dates.get(id) ?? '',
                    categoryGapRatio: 0.35,
                  },
                ]}
                yAxis={[{ valueFormatter: (value: number) => `$${value}`, width: 48 }]}
                series={[
                  {
                    label: 'Cost',
                    data: recent.map((r) => Math.round(r.cost * 100) / 100),
                    color: tokens.primary,
                    valueFormatter: money,
                  },
                ]}
              />
            )}
            <Button size="small" onClick={() => setAsTable(!asTable)}>
              {asTable ? 'Show chart' : 'Show table'}
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              A service&apos;s cost is shared by the rides since that task was last done, so recent rides fill in as you
              log services.
              {unassigned > 0 && ` ${money(unassigned)} had no rides to share it and isn't shown.`}
            </Typography>
          </>
        )}
      </CardContent>
    </Card>
  );
}

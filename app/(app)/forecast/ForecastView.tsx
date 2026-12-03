import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EmptyState from '@/app/components/EmptyState';
import StatCard from '@/app/components/StatCard';
import { tokens } from '@/app/tokens';
import { money } from '@/lib/format';
import type { Forecast, ForecastItem } from '@/lib/maintenance';
import { MONTHS, seasonMonths, type Plan } from './plan';

const monthYear = (value: string) => `${MONTHS[Number(value.slice(5)) - 1]} ${value.slice(0, 4)}`;

const hours = (value: number) => `${Number(value.toFixed(1))} h`;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function monthAt(at: number, planned: number, months: string[]) {
  return months[Math.min(months.length - 1, Math.floor((at / planned) * months.length))];
}

function Dot({ color }: { color: string }) {
  return <Box component="span" sx={{ display: 'block', width: 10, height: 10, borderRadius: '50%', bgcolor: color }} />;
}

function TimelineRow({ item, planned, months }: { item: ForecastItem; planned: number; months: string[] }) {
  const count = item.dueAtHours.length;
  const first = item.dueNow ? 'Due now' : `First in ${monthAt(item.dueAtHours[0], planned, months)}`;
  const limits = [
    item.intervalHours !== null &&
      `${hours(item.intervalHours)} ${item.basis === 'measured' ? '(your average)' : '(rated)'}`,
    item.intervalMonths !== null && `${item.intervalMonths} months`,
  ].filter(Boolean);
  const every = `every ${limits.join(' or ')}`;

  return (
    <ListItem disableGutters divider sx={{ display: 'block', py: 1.5 }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {item.name} ({item.action})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {first}, {every}
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
          {plural(count, 'time')}
        </Typography>
      </Stack>
      <Box aria-hidden sx={{ mt: 1, px: '5px', py: '5px', bgcolor: tokens.light, borderRadius: 1 }}>
        <Box sx={{ position: 'relative', height: 10 }}>
          {item.dueAtHours.map((at, i) => (
            <Box
              key={i}
              title={`${monthAt(at, planned, months)}, ${hours(at)} into the season`}
              sx={{ position: 'absolute', left: `${(at / planned) * 100}%`, transform: 'translateX(-50%)' }}
            >
              <Dot color={i === 0 && item.dueNow ? tokens.danger : tokens.primary} />
            </Box>
          ))}
        </Box>
      </Box>
    </ListItem>
  );
}

export default function ForecastView({ forecast, plan }: { forecast: Forecast; plan: Plan }) {
  const { items, plannedHours } = forecast;
  const months = seasonMonths(plan);
  const hasCosts = forecast.costPerHour !== null;

  if (items.length === 0) {
    return (
      <EmptyState title="Nothing falls due this season">
        No service comes up in {hours(plannedHours)} of riding or before the season ends.
      </EmptyState>
    );
  }

  const totals = [
    {
      label: 'Planned hours',
      value: hours(plannedHours),
      caption: `About ${hours(plannedHours / months.length)} a month`,
    },
    { label: 'Services expected', value: forecast.serviceCount, caption: `Across ${plural(items.length, 'task')}` },
    {
      label: 'Projected spend',
      value: money(hasCosts ? forecast.totalCost : null),
      caption: forecast.unpricedCount > 0 ? `Not counting ${plural(forecast.unpricedCount, 'unpriced task')}` : 'From your part prices',
    },
    { label: 'Cost per hour', value: money(forecast.costPerHour), caption: `Per ride ${money(forecast.costPerRide)}` },
  ];

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {totals.map((t) => (
          <Grid key={t.label} size={{ xs: 6, lg: 3 }}>
            <StatCard {...t} />
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <Stack direction="row" useFlexGap spacing={2} sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Typography variant="h2">When parts need service</Typography>
            <Stack direction="row" spacing={2}>
              {[
                ['Due now', tokens.danger],
                ['Expected', tokens.primary],
              ].map(([label, color]) => (
                <Stack key={label} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                  <Dot color={color} />
                  <Typography variant="body2">{label}</Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
          <Box aria-hidden sx={{ display: 'flex', mt: 2, px: '5px' }}>
            {months.map((m) => (
              <Typography key={m} variant="overline" sx={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  {m}
                </Box>
                <Box component="span" sx={{ display: { sm: 'none' } }}>
                  {m[0]}
                </Box>
              </Typography>
            ))}
          </Box>
          <List disablePadding>
            {items.map((item) => (
              <TimelineRow key={item.componentId} item={item} planned={plannedHours} months={months} />
            ))}
          </List>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h2">Stock up before the season</Typography>
          <List>
            {items.map((i) => (
              <ListItem key={i.componentId} disableGutters divider sx={{ justifyContent: 'space-between', gap: 2 }}>
                <Typography variant="body2">
                  {i.name} ({i.action}) × {i.dueAtHours.length}
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                  {i.unitCost === null ? 'No price' : money(i.totalCost)}
                </Typography>
              </ListItem>
            ))}
            <ListItem disableGutters sx={{ justifyContent: 'space-between' }}>
              <Typography sx={{ fontWeight: 500 }}>Projected total</Typography>
              <Typography sx={{ fontWeight: 500 }}>{money(hasCosts ? forecast.totalCost : null)}</Typography>
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Typography variant="body2" color="text.secondary">
        Each task uses its rated interval, or your own average when that is shorter. Wear assumes you keep riding in the
        same mix of conditions, and that hours are spread evenly across the season.
        {forecast.season && ` Date limits are checked against ${monthYear(forecast.season.start)} to ${monthYear(forecast.season.end)}.`}{' '}
        Pre-ride checks are left out.
      </Typography>
    </Stack>
  );
}

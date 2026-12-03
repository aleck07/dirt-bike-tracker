import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EmptyState from '@/app/components/EmptyState';
import LinkButton from '@/app/components/LinkButton';
import PageHeader from '@/app/components/PageHeader';
import StatusChip from '@/app/components/StatusChip';
import { STATUS_COLOR } from '@/app/components/statusColor';
import TextLink from '@/app/components/TextLink';
import { when } from '@/lib/maintenance';
import type { PartStatus, VehicleDetail } from '@/lib/types';
import PreRideChecklist from './PreRideChecklist';

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

function intervalLabel(p: PartStatus) {
  const limits = [
    p.intervalHours !== null &&
      (p.basis === 'measured'
        ? `${Number(p.intervalHours.toFixed(1))} h (your average, rated ${p.interval_hours} h)`
        : `${p.intervalHours} h`),
    p.interval_months !== null && `${p.interval_months} months`,
  ].filter(Boolean);
  const price = p.cost === null ? '' : ` · $${p.cost.toFixed(2)}`;
  return `${capitalize(p.action)} every ${limits.join(' or ')}${price}`;
}

function TaskRow({ part }: { part: PartStatus }) {
  const { remaining } = part;
  return (
    <Box>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2">{intervalLabel(part)}</Typography>
          {part.notes && (
            <Typography variant="body2" color="text.secondary">
              {part.notes}
            </Typography>
          )}
        </Box>
        {remaining !== null && <StatusChip status={part.status} />}
      </Stack>
      {remaining === null ? (
        <Typography variant="body2" color="text.secondary">
          Date reminders aren&apos;t tracked yet
        </Typography>
      ) : (
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mt: 1 }}>
          <LinearProgress
            variant="determinate"
            aria-label={`${part.name} (${part.action}) wear`}
            value={Math.min(100, (part.used / part.intervalHours!) * 100)}
            color={STATUS_COLOR[part.status]}
            sx={{ flexGrow: 1 }}
          />
          <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
            {remaining < 0 ? `${(-remaining).toFixed(1)} h over` : `${remaining.toFixed(1)} h left`}
          </Typography>
        </Stack>
      )}
      <LinkButton
        href={`/services/new?vehicle=${part.vehicle_id}&part=${part.id}`}
        size="small"
        variant="outlined"
        aria-label={`Log service: ${part.name} (${part.action})`}
        sx={{ mt: 1 }}
      >
        Log service
      </LinkButton>
    </Box>
  );
}

function ServiceHistory({ vehicle }: { vehicle: VehicleDetail }) {
  function partName(id: string) {
    const part = vehicle.parts.find((p) => p.id === id);
    return part ? `${part.name} (${part.action})` : 'Part';
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h2">Service history</Typography>
        <List>
          {vehicle.services.map((s) => (
            <ListItem
              key={s.id}
              disableGutters
              divider
              secondaryAction={
                <LinkButton
                  href={`/services/${s.id}/edit`}
                  size="small"
                  aria-label={`Edit service: ${partName(s.component_id)} on ${s.serviced_on}`}
                >
                  Edit
                </LinkButton>
              }
            >
              <ListItemText
                primary={partName(s.component_id)}
                secondary={[when(s.serviced_on, s.serviced_time), `${s.vehicle_hours} h`, s.cost !== null && `$${s.cost.toFixed(2)}`, s.early_failure && 'Early failure', s.notes]
                  .filter(Boolean)
                  .join(' · ')}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default function VehicleView({ vehicle }: { vehicle: VehicleDetail }) {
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
        subtitle={`${vehicle.subtitle} · ${vehicle.totalHours.toFixed(1)} h`}
        actions={
          <>
            <LinkButton href={`/vehicles/${vehicle.id}/edit`} variant="outlined">
              Edit bike
            </LinkButton>
            <LinkButton href={`/rides/new?vehicle=${vehicle.id}`} variant="contained">
              Log ride
            </LinkButton>
          </>
        }
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h2">Parts</Typography>
                <Stack direction="row" spacing={1}>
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
                <List>
                  {[...Map.groupBy(vehicle.parts, (p) => p.name)].map(([name, tasks]) => (
                    <ListItem key={name} disableGutters divider sx={{ display: 'block', py: 2 }}>
                      <Typography variant="h3" sx={{ mb: 1 }}>
                        {name}
                      </Typography>
                      <Stack spacing={2}>
                        {tasks.map((p) => (
                          <TaskRow key={p.id} part={p} />
                        ))}
                      </Stack>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2}>
            {vehicle.preRide.length > 0 && <PreRideChecklist items={vehicle.preRide} />}
            {vehicle.rides.length === 0 ? (
              <EmptyState title="No rides logged" />
            ) : (
              <Card>
                <CardContent>
                  <Typography variant="h2">Rides</Typography>
                  <List>
                    {vehicle.rides.map((r) => (
                      <ListItem
                        key={r.id}
                        disableGutters
                        divider
                        secondaryAction={
                          <LinkButton href={`/rides/${r.id}/edit`} size="small" aria-label={`Edit ride on ${r.ridden_on}`}>
                            Edit
                          </LinkButton>
                        }
                      >
                        <ListItemText
                          primary={`${r.hours} h`}
                          secondary={[when(r.ridden_on, r.ridden_time), r.conditions.map(capitalize).join(', '), r.notes]
                            .filter(Boolean)
                            .join(' · ')}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}
            {vehicle.services.length > 0 && <ServiceHistory vehicle={vehicle} />}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}

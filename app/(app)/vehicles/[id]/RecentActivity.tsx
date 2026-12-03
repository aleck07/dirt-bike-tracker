'use client';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import { label, money } from '@/lib/format';
import { when } from '@/lib/maintenance';
import type { VehicleDetail } from '@/lib/types';

const PREVIEW = 6;

export default function RecentActivity({ vehicle }: { vehicle: VehicleDetail }) {
  const [showAll, setShowAll] = useState(false);

  function partName(id: string) {
    const part = vehicle.parts.find((p) => p.id === id);
    return part ? `${part.name} (${part.action})` : 'Part';
  }

  const activity = [
    ...vehicle.rides.map((r) => ({
      id: r.id,
      at: when(r.ridden_on, r.ridden_time),
      title: `Ride · ${r.hours} h`,
      details: [r.conditions.map(label).join(', '), r.notes],
      cost: null,
      href: `/rides/${r.id}/edit`,
      editLabel: `Edit ride on ${r.ridden_on}`,
    })),
    ...vehicle.services.map((s) => ({
      id: s.id,
      at: when(s.serviced_on, s.serviced_time),
      title: `Service · ${partName(s.component_id)}`,
      details: [`${s.vehicle_hours} h`, s.early_failure && 'Early failure', s.notes],
      cost: s.cost,
      href: `/services/${s.id}/edit`,
      editLabel: `Edit service: ${partName(s.component_id)} on ${s.serviced_on}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <Card>
      <CardContent>
        <Typography variant="h2">Recent activity</Typography>
        {activity.length === 0 ? (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            No rides or services logged yet.
          </Typography>
        ) : (
          <List>
            {(showAll ? activity : activity.slice(0, PREVIEW)).map((a) => (
              <ListItem
                key={a.id}
                disableGutters
                divider
                secondaryAction={
                  <LinkButton href={a.href} size="small" aria-label={a.editLabel}>
                    Edit
                  </LinkButton>
                }
              >
                <ListItemText
                  primary={a.cost === null ? a.title : `${a.title} · ${money(a.cost)}`}
                  secondary={[a.at, ...a.details].filter(Boolean).join(' · ')}
                />
              </ListItem>
            ))}
          </List>
        )}
        {activity.length > PREVIEW && (
          <Button size="small" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${activity.length}`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

'use client';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Collapse from '@mui/material/Collapse';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Component } from '@/lib/types';

export default function PreRideChecklist({ items }: { items: Component[] }) {
  // Not saved: the checklist starts fresh each ride
  const [checked, setChecked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const done = checked.length === items.length;

  function toggle(id: string) {
    setChecked((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  return (
    <Card>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h2">Pre-ride check</Typography>
          <Button variant="outlined" size="small" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Open checklist'}
          </Button>
        </Stack>
        <Collapse in={open} unmountOnExit>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary" aria-live="polite">
              {done ? 'All checked. Ready to ride.' : `${checked.length} of ${items.length} checked`}
            </Typography>
            <Button size="small" onClick={() => setChecked([])} disabled={checked.length === 0}>
              Reset
            </Button>
          </Stack>
          <LinearProgress
            variant="determinate"
            aria-label="Checklist progress"
            color={done ? 'success' : 'primary'}
            value={(checked.length / items.length) * 100}
          />
          <List dense>
            {items.map((item) => (
              <ListItem key={item.id} disableGutters disablePadding>
                <FormControlLabel
                  control={<Checkbox checked={checked.includes(item.id)} onChange={() => toggle(item.id)} />}
                  label={item.notes ? `${item.name} (${item.notes})` : item.name}
                />
              </ListItem>
            ))}
          </List>
        </Collapse>
      </CardContent>
    </Card>
  );
}

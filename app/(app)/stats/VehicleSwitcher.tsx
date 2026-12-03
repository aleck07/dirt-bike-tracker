'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

export default function VehicleSwitcher({
  vehicles,
  selected,
}: {
  vehicles: { id: string; name: string }[];
  selected: string;
}) {
  const router = useRouter();
  const [pending, startNavigation] = useTransition();

  return (
    <TextField
      select
      label="Vehicle"
      value={selected}
      disabled={pending}
      onChange={(e) => startNavigation(() => router.push(`/stats?vehicle=${e.target.value}`))}
      sx={{ width: '100%', maxWidth: 320 }}
    >
      {vehicles.map((v) => (
        <MenuItem key={v.id} value={v.id}>
          {v.name}
        </MenuItem>
      ))}
    </TextField>
  );
}

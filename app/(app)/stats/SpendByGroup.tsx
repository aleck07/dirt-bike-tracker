import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { tokens } from '@/app/tokens';
import { money } from '@/lib/format';
import { sum, type VehicleStats } from '@/lib/stats';

export default function SpendByGroup({ groups }: { groups: VehicleStats['spendByGroup'] }) {
  const total = sum(groups.map((g) => g.cost));

  return (
    <Card>
      <CardContent>
        <Typography variant="h2">Where the money goes</Typography>
        {groups.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No service costs logged yet.
          </Typography>
        ) : (
          <Stack spacing={1.5} sx={{ mt: 2 }}>
            {groups.map((g) => (
              <div key={g.label}>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {g.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {money(g.cost)} · {Math.round((g.cost / total) * 100)}%
                  </Typography>
                </Stack>
                <Box
                  aria-hidden
                  sx={{ height: 10, width: `${(g.cost / total) * 100}%`, bgcolor: tokens.primary, borderRadius: '0 4px 4px 0' }}
                />
              </div>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

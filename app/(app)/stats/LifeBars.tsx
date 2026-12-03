import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { PartLife } from '@/lib/stats';
import { tokens } from '@/app/tokens';

// Colors from colors.md: primary is rated life, secondary is actual
const series = [
  { key: 'rated', label: 'Rated', color: tokens.primary },
  { key: 'measured', label: 'Yours', color: tokens.secondary },
] as const;

export function LifeLegend() {
  return (
    <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
      {series.map((s) => (
        <Stack key={s.key} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: s.color }} />
          <Typography variant="body2">{s.label}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

export default function LifeBars({ part }: { part: PartLife }) {
  const longest = Math.max(part.rated, part.measured);
  const difference = Math.round((part.measured / part.rated - 1) * 100);

  return (
    <Box sx={{ mb: 2.5 }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', mb: 0.75 }}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {part.name} ({part.action})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {part.serviceCount} {part.serviceCount === 1 ? 'service' : 'services'} logged
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {difference === 0 ? 'Matches rated' : `${Math.abs(difference)}% ${difference > 0 ? 'longer' : 'shorter'}`}
        </Typography>
      </Stack>
      <Box sx={{ display: 'grid', gap: '2px' }}>
        {series.map((s) => (
          <Stack key={s.key} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box sx={{ flexGrow: 1 }}>
              <Box
                sx={{ height: 10, width: `${(part[s.key] / longest) * 100}%`, bgcolor: s.color, borderRadius: '0 4px 4px 0' }}
              />
            </Box>
            <Typography variant="body2" sx={{ width: 96, textAlign: 'right' }}>
              {s.label} {Number(part[s.key].toFixed(1))} h
            </Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import LinkButton from '@/app/components/LinkButton';
import StatusChip from '@/app/components/StatusChip';
import TextLink from '@/app/components/TextLink';
import { remainingLabel } from '@/lib/format';
import type { PartStatus, VehicleDetail } from '@/lib/types';

export type AttentionItem = { part: PartStatus; vehicle: VehicleDetail };

const wideOnly = { display: { xs: 'none', md: 'table-cell' } };
const cell = { px: { xs: 0.5, md: 2 } };

export default function NeedsAttention({ items }: { items: AttentionItem[] }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h2" sx={{ mb: 1 }}>
          Needs attention
        </Typography>
        {items.length === 0 ? (
          <Typography color="text.secondary">Nothing is overdue or due soon.</Typography>
        ) : (
          <Table aria-label="Tasks that are overdue or due soon">
            <TableHead>
              <TableRow>
                <TableCell sx={cell}>Item</TableCell>
                <TableCell sx={wideOnly}>Vehicle</TableCell>
                <TableCell sx={wideOnly}>Status</TableCell>
                <TableCell sx={cell}>Remaining</TableCell>
                <TableCell sx={cell} />
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map(({ part, vehicle }) => (
                <TableRow key={part.id}>
                  <TableCell sx={cell}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {part.name} ({part.action})
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: { md: 'none' } }}>
                      {vehicle.name}
                    </Typography>
                  </TableCell>
                  <TableCell sx={wideOnly}>
                    <TextLink href={`/vehicles/${vehicle.id}`} color="inherit" underline="hover">
                      {vehicle.name}
                    </TextLink>
                  </TableCell>
                  <TableCell sx={wideOnly}>
                    <StatusChip status={part.status} />
                  </TableCell>
                  <TableCell sx={cell}>{remainingLabel(part.remaining!)}</TableCell>
                  <TableCell sx={cell} align="right">
                    <LinkButton
                      href={`/services/new?vehicle=${vehicle.id}&part=${part.id}`}
                      size="small"
                      variant="outlined"
                      aria-label={`Log service: ${part.name} (${part.action}) on ${vehicle.name}`}
                    >
                      Log service
                    </LinkButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

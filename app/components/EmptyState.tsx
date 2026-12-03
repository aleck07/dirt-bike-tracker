import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

export default function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <Card variant="outlined">
      <CardContent sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h3" sx={{ mb: 1 }}>
          {title}
        </Typography>
        {children && <Typography color="text.secondary">{children}</Typography>}
      </CardContent>
    </Card>
  );
}

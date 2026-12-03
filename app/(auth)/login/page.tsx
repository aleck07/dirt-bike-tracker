import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Logo from '@/app/components/Logo';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Sign in · RevLog' };

export default function LoginPage() {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 }, '&:last-child': { pb: { xs: 3, sm: 4 } } }}>
          <Typography variant="h1" sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <Logo variant="stacked" height={144} />
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            Track hours, wear and service for your bikes.
          </Typography>
          <LoginForm />
        </CardContent>
      </Card>
    </Box>
  );
}

'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import { createClient } from '@/lib/supabase/client';

const DRAWER_WIDTH = 240;

const nav = [
  // Vehicle pages live under the garage, so they highlight Garage.
  { label: 'Garage', href: '/garage', icon: <HomeOutlined />, match: ['/garage', '/vehicles'] },
  { label: 'Part life', href: '/stats', icon: <BarChartOutlined />, match: ['/stats'] },
  { label: 'Season forecast', href: '/forecast', icon: <CalendarTodayOutlined />, match: ['/forecast'] },
];

function NavLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
  return (
    <List component="nav" sx={{ display: 'grid', gap: 0.5 }}>
      {nav.map((item) => {
        const selected = pathname !== null && item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        return (
          <ListItemButton
            key={item.href}
            component={Link}
            href={item.href}
            selected={selected}
            aria-current={selected ? 'page' : undefined}
            onClick={onNavigate}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        );
      })}
    </List>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate: () => void }) {
  return <NavLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  async function signOut() {
    await createClient().auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Typography variant="h1" component="div" sx={{ fontSize: '1.75rem', mb: 3, mt: 1 }}>
        RevLog
      </Typography>
      {/* usePathname suspends on routes with unknown dynamic params (/vehicles/[id])
          under cacheComponents, so the active-link list gets its own boundary. */}
      <Suspense fallback={<NavLinks pathname={null} onNavigate={closeMobile} />}>
        <ActiveNavLinks onNavigate={closeMobile} />
      </Suspense>
      <Box sx={{ flexGrow: 1 }} />
      <List>
        <ListItemButton onClick={signOut}>
          <ListItemIcon>
            <LogoutOutlined />
          </ListItemIcon>
          <ListItemText primary="Sign out" />
        </ListItemButton>
      </List>
    </Box>
  );

  const paperSx = { '& .MuiDrawer-paper': { width: DRAWER_WIDTH, p: 2, boxSizing: 'border-box' } };

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh' }}>
      {/* Phones: top bar + slide-out drawer */}
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{ display: { md: 'none' }, borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar>
          <IconButton edge="start" aria-label="Open navigation" onClick={() => setMobileOpen(true)} sx={{ mr: 1 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h1" component="div" sx={{ fontSize: '1.5rem' }}>
            RevLog
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, ...paperSx }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop: permanent sidebar */}
      <Drawer
        variant="permanent"
        sx={{ display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH, flexShrink: 0, ...paperSx }}
      >
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 6 }, maxWidth: 1200 }}>
        <Toolbar sx={{ display: { md: 'none' } }} />
        {children}
      </Box>
    </Box>
  );
}

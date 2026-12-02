import AppShell from '../components/AppShell';

// Auth is enforced in proxy.ts: signed-out users never reach this layout.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

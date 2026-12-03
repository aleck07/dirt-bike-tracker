import AppShell from '../components/AppShell';
import TimeZoneCookie from '../components/TimeZoneCookie';

// Auth is enforced in proxy.ts: signed-out users never reach this layout.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <TimeZoneCookie />
      {children}
    </AppShell>
  );
}

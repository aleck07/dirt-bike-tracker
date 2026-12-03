'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import { createClient } from '@/lib/supabase/client';

type Mode = 'sign_in' | 'sign_up';

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('sign_in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const supabase = createClient();

    if (mode === 'sign_in') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        setPending(false);
        return;
      }
      router.replace('/garage');
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
    });
    setPending(false);
    if (error) {
      setError(error.message);
    } else if (data.session) {
      // Email confirmation is off for this project: already signed in.
      router.replace('/garage');
      router.refresh();
    } else {
      setNotice('Check your email for a confirmation link.');
    }
  }

  return (
    <>
      <Tabs value={mode} onChange={(_, v: Mode) => setMode(v)} variant="fullWidth" sx={{ mb: 3 }}>
        <Tab value="sign_in" label="Sign in" />
        <Tab value="sign_up" label="Sign up" />
      </Tabs>
      <Stack component="form" spacing={2} onSubmit={onSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        {notice && <Alert severity="success">{notice}</Alert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete={mode === 'sign_in' ? 'current-password' : 'new-password'}
          required
          slotProps={{ htmlInput: { minLength: 6 } }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" size="large" loading={pending}>
          {mode === 'sign_in' ? 'Sign in' : 'Create account'}
        </Button>
      </Stack>
    </>
  );
}

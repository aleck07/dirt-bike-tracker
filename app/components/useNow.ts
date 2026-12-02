import { useSyncExternalStore } from 'react';

// en-CA formats the date as YYYY-MM-DD, both in the rider's own time zone
function localNow() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${now.toLocaleDateString('en-CA')} ${time}`;
}
const subscribe = () => () => {};

// Empty on the server, which doesn't know the rider's time zone
export function useNow() {
  const [today = '', time = ''] = useSyncExternalStore(subscribe, localNow, () => '')
    .split(' ')
    .filter(Boolean);
  return { today, time };
}

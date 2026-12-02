import { useSyncExternalStore } from 'react';

// en-CA formats as YYYY-MM-DD in the rider's own time zone
const localToday = () => new Date().toLocaleDateString('en-CA');
const subscribe = () => () => {};

// Empty on the server, which doesn't know the rider's time zone
export function useToday() {
  return useSyncExternalStore(subscribe, localToday, () => '');
}

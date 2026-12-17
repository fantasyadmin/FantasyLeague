import { useSyncExternalStore } from 'react';

// The map picker is a separate screen; it hands the chosen point back through this tiny store.
let value = null;
const subs = new Set();
export const setPickedLocation = (v) => { value = v; subs.forEach((f) => f()); };
export const usePickedLocation = () =>
  useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => value);

import { useSyncExternalStore } from 'react';

// Match timer state lives outside the screen, so leaving the screen (or the app going to the background) never loses the time.
// Time is derived from timestamps, not from counting ticks, so it stays accurate.
let state = { mode: 'down', minutes: 20, running: false, startedAt: 0, accumulated: 0, finished: false };
const subs = new Set();
const set = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };

export const timerActions = {
  setMode: (mode) => set({ mode, running: false, accumulated: 0, startedAt: 0, finished: false }),
  setMinutes: (minutes) => set({ minutes: Math.min(120, Math.max(1, minutes)), running: false, accumulated: 0, startedAt: 0, finished: false }),
  start: () => set({ running: true, startedAt: Date.now() }),
  pause: () => set({ running: false, accumulated: state.accumulated + (Date.now() - state.startedAt) }),
  reset: () => set({ running: false, accumulated: 0, startedAt: 0, finished: false }),
  markFinished: () => set({ running: false, finished: true, accumulated: state.minutes * 60000 }),
};

export const elapsedMs = (s) => s.accumulated + (s.running ? Date.now() - s.startedAt : 0);
export const useTimerState = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);

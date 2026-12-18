import { useEffect, useState, useSyncExternalStore } from 'react';
import { api } from '../api/endpoints';
import { storage } from '../state/storage';

export const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
export const mmssUp = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * The game clock. The server owns the time: every answer carries `elapsed_ms` at the moment it was sent, and this hook
 * only adds the time that passed on this device since then, so every phone shows the same clock.
 */
export function useGameClock(game, receivedAt) {
  const [, tick] = useState(0);
  const live = !!game && game.status === 'live';
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(id);
  }, [live]);
  if (!game) return null;
  const elapsed = game.elapsed_ms + (live ? Math.max(0, Date.now() - (receivedAt || Date.now())) : 0);
  const total = game.duration_min * 60000;
  return { elapsed, remaining: total - elapsed, total, live, over: total - elapsed <= 0 };
}

export const scoreName = (g) => `${g.score_a} : ${g.score_b}`;

// ---- events that could not be sent (no signal on the pitch) wait here and are sent again, in order ----
const K_QUEUE = 'fl.gameQueue';
let queue = [];
let loaded = false;
let flushing = false;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const save = () => storage.set(K_QUEUE, JSON.stringify(queue)).catch(() => {});
const isNetwork = (e) => !e || e.status === 0 || e.status === 408 || e.status >= 500;

async function load() {
  if (loaded) return;
  loaded = true;
  try { const raw = await storage.get(K_QUEUE); if (raw) queue = JSON.parse(raw); } catch { queue = []; }
  emit();
}

export async function flushQueue(onSent) {
  await load();
  if (flushing) return;
  flushing = true;
  try {
    while (queue.length) {
      try {
        const state = await api.gameEvent(queue[0].body);
        queue.shift(); save(); emit();
        if (onSent) onSent(state);
      } catch (e) {
        if (isNetwork(e)) break;
        queue.shift(); save(); emit();   // the server refused it for good (e.g. the game was sent for approval): drop it
      }
    }
  } finally { flushing = false; }
}

/** Sends an event; when there is no connection it is kept and retried. Resolves with the new state, or { queued: true }. */
export async function sendGameEvent(body, onSent) {
  await load();
  if (queue.length) { queue.push({ body }); save(); emit(); flushQueue(onSent); return { queued: true }; }
  try {
    const state = await api.gameEvent(body);
    return state;
  } catch (e) {
    if (!isNetwork(e)) throw e;
    queue.push({ body }); save(); emit();
    return { queued: true };
  }
}

export const pendingCount = () => queue.length;

export const usePendingEvents = () => {
  useEffect(() => { load(); }, []);
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => queue.length);
};

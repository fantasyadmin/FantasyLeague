import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/endpoints';
import { matchDate } from '../lib/format';
import { pendingCount } from '../lib/liveGame';

const notFoundAsNull = async (fn) => {
  try { return await fn(); } catch (e) { if (e && e.status === 404) return null; throw e; }
};

export const useTeams = (leagueId) =>
  useQuery({ queryKey: ['teams', leagueId], queryFn: () => api.teams(leagueId), enabled: !!leagueId });

export const useMyTeam = (teamId) =>
  useQuery({ queryKey: ['team', teamId], queryFn: () => api.team(teamId), enabled: !!teamId });

export const useNextMatch = (leagueId) =>
  useQuery({ queryKey: ['nextMatch', leagueId], queryFn: () => notFoundAsNull(() => api.nextMatch(leagueId)), enabled: !!leagueId });

export const useLastMatch = (leagueId) =>
  useQuery({ queryKey: ['lastMatch', leagueId], queryFn: () => notFoundAsNull(() => api.lastMatch(leagueId)), enabled: !!leagueId });

export const usePending = (leagueId, enabled) =>
  useQuery({ queryKey: ['pending', leagueId], queryFn: async () => (await api.pendingResults(leagueId)).m1 || [], enabled: !!leagueId && !!enabled });

/** Who is coming (and the team split). Polls while a screen is looking at it, so answers show up within seconds. */
export const useRoster = (matchId, { live = true } = {}) =>
  useQuery({
    queryKey: ['roster', matchId], queryFn: () => api.roster(matchId), enabled: !!matchId,
    refetchInterval: live ? 8000 : false, refetchOnWindowFocus: true, refetchOnReconnect: true, staleTime: 3000,
  });

/**
 * The match of "tonight": one that started in the last 8 hours (games are played after the first whistle) or starts within the hour.
 * The live-game screens, the live bar and the scorekeeper choice all work on this match.
 */
export function useTonightMatch(leagueId) {
  const next = useNextMatch(leagueId);
  const last = useLastMatch(leagueId);
  const now = Date.now();
  const l = last.data, n = next.data;
  let match = null;
  if (l && now - matchDate(l).getTime() <= 8 * 3600000) match = l;
  else if (n && matchDate(n).getTime() - now <= 3600000) match = n;
  return { match, loading: next.isLoading || last.isLoading };
}

/** The live game of a match (clock, score, events, scorekeepers). Polls every 3 seconds while a game is running. */
export const useGameState = (matchId, { enabled = true } = {}) =>
  useQuery({
    queryKey: ['game', matchId], queryFn: () => api.gameState(matchId), enabled: !!matchId && enabled,
    // while events wait to be sent, the server's older copy must not overwrite what the scorekeeper just entered
    refetchInterval: (q) => (pendingCount() > 0 ? false : q.state.data && q.state.data.phase === 'live' ? 3000 : 10000),
    refetchOnWindowFocus: true, refetchOnReconnect: true, staleTime: 1000,
  });

/** After anything that changes scores, prices, teams or matches. */
export function useInvalidateGame() {
  const qc = useQueryClient();
  return () => Promise.all(['me', 'teams', 'team', 'nextMatch', 'lastMatch', 'pending', 'roster', 'game'].map((k) => qc.invalidateQueries({ queryKey: [k] })));
}

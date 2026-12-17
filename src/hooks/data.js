import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/endpoints';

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

/** After anything that changes scores, prices, teams or matches. */
export function useInvalidateGame() {
  const qc = useQueryClient();
  return () => Promise.all(['me', 'teams', 'team', 'nextMatch', 'lastMatch', 'pending', 'roster'].map((k) => qc.invalidateQueries({ queryKey: [k] })));
}

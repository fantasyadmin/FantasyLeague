import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/endpoints';
import { setToken, setUnauthorizedHandler } from '../api/client';
import { storage } from './storage';

const SessionContext = createContext(null);
const K_TOKEN = 'fl.token';
const K_LEAGUE = 'fl.league';

/**
 * Signed-in session: token (kept in secure storage), the active league and the "me" payload
 * (player + active league + own team + league members). Replaces the ten separate contexts of the old app.
 */
export function SessionProvider({ children }) {
  const qc = useQueryClient();
  const [boot, setBoot] = useState({ ready: false, token: null, leagueId: null });

  useEffect(() => {
    (async () => {
      const [t, l] = await Promise.all([storage.get(K_TOKEN), storage.get(K_LEAGUE)]);
      if (t) setToken(t);
      setBoot({ ready: true, token: t, leagueId: l ? Number(l) : null });
    })();
  }, []);

  const signOut = useCallback(async () => {
    setToken(null);
    await Promise.all([storage.remove(K_TOKEN), storage.remove(K_LEAGUE)]);
    qc.clear();
    setBoot({ ready: true, token: null, leagueId: null });
  }, [qc]);

  useEffect(() => { setUnauthorizedHandler(() => { signOut(); }); }, [signOut]);

  const meQuery = useQuery({
    queryKey: ['me', boot.leagueId],
    enabled: boot.ready && !!boot.token,
    queryFn: () => api.me(boot.leagueId),
    staleTime: 20 * 1000,
    retry: (count, e) => (e && (e.status === 0 || e.status === 408 || e.status >= 500) ? count < 2 : false),
  });

  // A 404 from "Me" means the profile is incomplete or the league is gone: drop to the sign-in screen.
  useEffect(() => {
    if (meQuery.error && meQuery.error.status === 404) signOut();
  }, [meQuery.error, signOut]);

  // The server hands out a fresh token with every "Me" (sliding session).
  useEffect(() => {
    const p = meQuery.data;
    if (p && p.token) { setToken(p.token); storage.set(K_TOKEN, p.token); }
  }, [meQuery.data]);

  const applyAuth = useCallback(async (payload) => {
    setToken(payload.token);
    await Promise.all([storage.set(K_TOKEN, payload.token), storage.remove(K_LEAGUE)]);
    qc.clear();
    qc.setQueryData(['me', null], payload);
    setBoot({ ready: true, token: payload.token, leagueId: null });
  }, [qc]);

  const signIn = useCallback(async (email, password) => applyAuth(await api.login(email, password)), [applyAuth]);

  const switchLeague = useCallback(async (leagueId) => {
    await storage.set(K_LEAGUE, String(leagueId));
    setBoot((b) => ({ ...b, leagueId }));
  }, []);

  const value = useMemo(() => {
    const me = meQuery.data || null;
    const members = me ? me.usres_in_league || [] : [];
    return {
      status: !boot.ready ? 'loading' : !boot.token ? 'out' : me ? 'in' : meQuery.isError ? 'error' : 'loading',
      me,
      user: me && { id: me.user_id, nickname: me.nickname, picture: me.picture, price: me.player_score, stats: me },
      league: me && {
        id: me.league_id, name: me.league_name, rules: me.league_rules, invite: me.invite_url,
        isManager: !!me.league_manager, all: me.leagues || [],
      },
      team: me && { id: me.team_id, budget: me.team_budget, points: me.team_points },
      members,
      error: meQuery.error,
      refreshing: meQuery.isFetching,
      refresh: () => meQuery.refetch(),
      signIn, signOut, applyAuth, switchLeague,
    };
  }, [boot, meQuery.data, meQuery.error, meQuery.isError, meQuery.isFetching, meQuery.refetch, signIn, signOut, applyAuth, switchLeague]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);

import React, { useEffect, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Button, Icon, Pressable, Text, useToast } from '../ui';
import { useSession } from '../state/session';
import { useGameState, useTonightMatch } from '../hooks/data';
import { api } from '../api/endpoints';
import { flushQueue, mmss, useGameClock } from '../lib/liveGame';
import { ALERTS, cancelGameAlerts, ring, scheduleGameAlerts } from '../lib/gameAlerts';
import { teamLook } from '../lib/teams';
import { navigationRef, useRouteName } from '../navigation/ref';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

const TAB_ROUTES = ['Home', 'Table', 'Team', 'NewGame'];

function Pulse({ children, color, size = 220 }) {
  const s = useSharedValue(1);
  useEffect(() => { s.value = withRepeat(withSequence(withTiming(1.12, { duration: 520, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 520, easing: Easing.in(Easing.quad) })), -1); }, [s]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: 0.35 + (s.value - 1) * 2 }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color }, a]} />
      {children}
    </View>
  );
}

/** Full-screen call for the scorekeeper: "last minute!" / "last attack!". Cannot be missed, closed with one big button. */
function AnnounceModal({ kind, onDone, busy }) {
  const a = ALERTS[kind];
  const insets = useSafeAreaInsets();
  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View accessibilityViewIsModal style={{ flex: 1, backgroundColor: '#B3321C', alignItems: 'center', justifyContent: 'space-between', paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32, paddingHorizontal: 24 }}>
        <Text variant="body" tone="#FFE3DC" center>הכרזה לשחקנים</Text>
        <View style={{ alignItems: 'center', gap: 20 }}>
          <Pulse color="rgba(255,255,255,0.28)">
            <Icon name={kind === 'last_minute' ? 'timer-outline' : 'flash'} size={92} color="#FFFFFF" />
          </Pulse>
          <Text variant="display" tone="#FFFFFF" center accessibilityLiveRegion="assertive" style={{ fontSize: 52, lineHeight: 62 }}>{a.title}</Text>
          <Text variant="subheading" tone="#FFE3DC" center>{kind === 'last_minute' ? 'צעקו לכולם: נשארה דקה אחרונה!' : 'צעקו לכולם: התקפה אחרונה!'}</Text>
        </View>
        <Pressable onPress={onDone} disabled={busy} accessibilityLabel="הכרזתי" style={{ alignSelf: 'stretch' }}>
          <View style={{ minHeight: 76, borderRadius: 24, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.6 : 1 }}>
            <Text variant="title" tone="#B3321C">הכרזתי</Text>
          </View>
        </Pressable>
      </View>
    </Modal>
  );
}

function LiveDot() {
  const o = useSharedValue(1);
  useEffect(() => { o.value = withRepeat(withSequence(withTiming(0.25, { duration: 700 }), withTiming(1, { duration: 700 })), -1); }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF5A45' }, a]} />;
}

/**
 * Lives above every screen while a game is on: the floating "live" bar (tap to open the game) and, for the scorekeeper,
 * the last-minute / last-attack prompts and the scheduled device alerts.
 */
export default function GameHost() {
  const { league } = useSession();
  const { colors, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const qc = useQueryClient();
  const route = useRouteName();
  const { match } = useTonightMatch(league.id);
  const q = useGameState(match && match.match_id);
  const st = q.data;
  const game = st && st.game && (st.game.status === 'live' || st.game.status === 'paused') ? st.game : null;
  const clock = useGameClock(game, q.dataUpdatedAt);
  const [dismissed, setDismissed] = useState({});
  const [busy, setBusy] = useState(false);
  const rang = useRef({});
  const nudged = useRef({});

  const done = game ? game.events.filter((e) => e.type === 'last_minute' || e.type === 'last_attack').map((e) => e.type) : [];
  const remaining = clock ? clock.remaining : Infinity;
  const live = !!game && game.status === 'live';
  let pending = null;
  if (live && game.i_am_scorekeeper) {
    if (remaining <= 10000 && !done.includes('last_attack')) pending = 'last_attack';
    else if (remaining <= 60000 && remaining > 10000 && game.duration_min > 1 && !done.includes('last_minute')) pending = 'last_minute';
  }
  if (pending && dismissed[`${game.game_id}-${pending}`]) pending = null;

  // ring once when a prompt appears
  useEffect(() => {
    if (!pending) return;
    const k = `${game.game_id}-${pending}`;
    if (rang.current[k]) return;
    rang.current[k] = true;
    ring(pending);
  }, [pending, game]);

  // players (not only the scorekeeper) feel a short buzz at the same moments
  useEffect(() => {
    if (!live || game.i_am_scorekeeper) return;
    const kind = remaining <= 10000 ? 'last_attack' : remaining <= 60000 ? 'last_minute' : null;
    if (!kind) return;
    const k = `${game.game_id}-${kind}`;
    if (nudged.current[k]) return;
    nudged.current[k] = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  }, [live, game, remaining]);

  // device alerts for the scorekeeper: scheduled while the clock runs, cancelled when it stops
  const gid = game && game.game_id;
  const mine = !!game && game.i_am_scorekeeper;
  useEffect(() => {
    if (!gid) return undefined;
    if (live && mine) {
      const left = game.duration_min * 60000 - (game.elapsed_ms + Math.max(0, Date.now() - (q.dataUpdatedAt || Date.now())));
      scheduleGameAlerts(gid, left, done);
    } else cancelGameAlerts(gid);
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gid, live, mine, game && game.duration_min, done.join(',')]);

  // events that could not be sent are retried while the app is open
  useEffect(() => {
    const t = setInterval(() => flushQueue((state) => match && qc.setQueryData(['game', match.match_id], state)), 5000);
    return () => clearInterval(t);
  }, [match, qc]);

  const announce = async () => {
    setBusy(true);
    try {
      const state = await api.gameControl(game.game_id, 'announce', { kind: pending });
      qc.setQueryData(['game', match.match_id], state);
      setDismissed((d) => ({ ...d, [`${game.game_id}-${pending}`]: true }));
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (!game) return null;
  const onTabs = TAB_ROUTES.includes(route);
  const hidden = route === 'LiveGame' || route === 'GameSetup' || route === 'Onboarding';
  const a = teamLook(game.team_a, match), b = teamLook(game.team_b, match);
  const banner = live && remaining <= 10000 ? 'התקפה אחרונה!' : live && remaining <= 60000 && game.duration_min > 1 ? 'דקה אחרונה!' : null;

  return (
    <>
      {pending ? <AnnounceModal kind={pending} onDone={announce} busy={busy} /> : null}
      {!hidden ? (
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom: (onTabs ? 66 + insets.bottom : insets.bottom) + 10, alignItems: 'center' }}>
          <Pressable onPress={() => navigationRef.isReady() && navigationRef.navigate('LiveGame')} accessibilityLabel={`משחק חי, ${mmss(Math.max(0, remaining))}, פתח`} style={{ width: '100%', maxWidth: 560 }}>
            <View style={[row, shadow.raised, { alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 16, borderRadius: 20, backgroundColor: banner ? '#B3321C' : colors.header }]}>
              <LiveDot />
              <View style={[row, { alignItems: 'center', gap: 8, flex: 1 }]}>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: a.hex, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' }} />
                <Text variant="numberLg" tone="onHeader" style={{ fontSize: 22, lineHeight: 28 }}>{game.score_a} : {game.score_b}</Text>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: b.hex, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' }} />
                <Text variant="caption" tone="onHeaderMuted" numberOfLines={1} style={{ flexShrink: 1 }}>{banner || (game.status === 'paused' ? 'המשחק נעצר' : 'משחק חי')}</Text>
              </View>
              <Text variant="numberLg" tone="onHeader" style={{ fontSize: 22, lineHeight: 28 }}>{mmss(Math.max(0, remaining))}</Text>
              <Icon name="chevron-back" size={20} color={colors.onHeaderMuted} />
            </View>
          </Pressable>
        </View>
      ) : null}
    </>
  );
}

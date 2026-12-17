import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Badge, Button, Pressable, Screen, Text, Icon } from '../../ui';
import { elapsedMs, timerActions, useTimerState } from '../../lib/timerStore';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const PRESETS = [10, 15, 20, 30, 45, 60];
const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const fmtUp = (ms) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

// Best effort: browsers may refuse a wake lock, which must never break the timer.
function KeepAwake() {
  useEffect(() => {
    activateKeepAwakeAsync('match-timer').catch(() => {});
    return () => { try { Promise.resolve(deactivateKeepAwake('match-timer')).catch(() => {}); } catch (e) { /* ignore */ } };
  }, []);
  return null;
}

/** Match timer: countdown for a chosen game length (default) or a plain stopwatch. Keeps the screen on while running. */
export default function StopWatch() {
  const { colors } = useTheme();
  const t = useTimerState();
  const [, tick] = useState(0);

  useEffect(() => {
    if (!t.running) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 200);
    return () => clearInterval(id);
  }, [t.running]);

  const total = t.minutes * 60000;
  const elapsed = elapsedMs(t);
  const down = t.mode === 'down';
  const remaining = total - elapsed;

  useEffect(() => {
    if (down && t.running && remaining <= 0) {
      timerActions.markFinished();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 600);
    }
  });

  const progress = down ? Math.min(1, Math.max(0, elapsed / total)) : (elapsed % 3600000) / 3600000;
  const size = 280, stroke = 14, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const last = down && !t.finished && remaining <= 60000 && t.running;
  const ringColor = t.finished ? colors.danger : last ? colors.action : colors.link;
  const display = down ? (t.finished ? '00:00' : fmt(remaining)) : fmtUp(elapsed);
  const idle = !t.running && elapsed === 0;

  return (
    <Screen title="טיימר למשחק">
      {t.running ? <KeepAwake /> : null}
      <View style={[row, { gap: 8 }]}>
        {[['down', 'ספירה לאחור'], ['up', 'סטופר']].map(([m, label]) => (
          <Pressable key={m} onPress={() => timerActions.setMode(m)} style={{ flex: 1 }} accessibilityState={{ selected: t.mode === m }}>
            <View style={{ minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: t.mode === m ? colors.primary : colors.surfaceAlt }}>
              <Text variant="label" tone={t.mode === m ? 'onPrimary' : 'text'}>{label}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={{ alignItems: 'center', justifyContent: 'center', height: size }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceAlt} strokeWidth={stroke} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={ringColor} strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - progress)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        </Svg>
        <Text variant="numberLg" tone={t.finished ? 'danger' : 'text'} style={{ fontSize: 64, lineHeight: 74 }} accessibilityLiveRegion="off" accessibilityLabel={`זמן ${display}`}>{display}</Text>
        <View style={{ alignItems: 'center', minHeight: 28, marginTop: 4 }}>
          {t.finished ? <Badge tone="danger" icon="alarm" label="הזמן נגמר!" /> : down ? <Text variant="caption" tone="muted">מתוך {t.minutes} דקות</Text> : null}
        </View>
      </View>

      {down && idle ? (
        <View style={{ gap: 10 }}>
          <Text variant="label" tone="muted">אורך המשחק</Text>
          <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
            {PRESETS.map((m) => (
              <Pressable key={m} onPress={() => timerActions.setMinutes(m)} accessibilityLabel={`${m} דקות`}>
                <View style={{ minWidth: 52, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: t.minutes === m ? colors.primary : colors.surfaceAlt }}>
                  <Text variant="bodyStrong" tone={t.minutes === m ? 'onPrimary' : 'text'}>{m}'</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={[row, { gap: 12 }]}>
        {t.finished ? (
          <Button title="התחל מחדש" icon="refresh" onPress={timerActions.reset} style={{ flex: 1 }} />
        ) : (
          <>
            <Button title={t.running ? 'עצור' : elapsed ? 'המשך' : 'התחל'} icon={t.running ? 'pause' : 'play'} variant={t.running ? 'danger' : 'success'} onPress={t.running ? timerActions.pause : timerActions.start} style={{ flex: 2 }} />
            <Button title="אפס" icon="refresh" variant="soft" disabled={idle} onPress={timerActions.reset} style={{ flex: 1 }} />
          </>
        )}
      </View>
    </Screen>
  );
}

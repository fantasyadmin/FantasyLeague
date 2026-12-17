import { useEffect, useRef } from 'react';
import { useToast } from '../ui';
import { useSession } from '../state/session';
import { useNextMatch, useRoster } from '../hooks/data';

/**
 * Watches the next match's roster (polling) and tells the user what changed while they use the app:
 * managers hear about every answer, players hear when the teams are published.
 */
export default function LiveAlerts() {
  const { user, league } = useSession();
  const toast = useToast();
  const next = useNextMatch(league && league.id);
  const matchId = next.data && next.data.match_id;
  const roster = useRoster(matchId);
  const prev = useRef(null);

  useEffect(() => {
    const r = roster.data;
    if (!r || !user) return;
    const status = {};
    r.members.forEach((m) => { status[m.user_id] = m.status; });
    const published = !!(r.split && r.split.published);
    const before = prev.current;
    prev.current = { matchId: r.match_id, status, published };
    if (!before || before.matchId !== r.match_id) return;

    if (league.isManager) {
      // One message per poll, so a burst of answers is never lost to a newer toast.
      const changed = r.members.filter((m) => m.user_id !== user.id && before.status[m.user_id] !== m.status);
      const yes = changed.filter((m) => m.status === 'yes').map((m) => m.nickname);
      const no = changed.filter((m) => m.status === 'no').map((m) => m.nickname);
      if (yes.length || no.length) {
        const parts = [];
        if (yes.length) parts.push(`אישרו הגעה: ${yes.join(', ')}`);
        if (no.length) parts.push(`ביטלו: ${no.join(', ')}`);
        const text = `${parts.join(' · ')} (סה"כ ${r.counts.yes} מגיעים)`;
        if (yes.length) toast.success(text); else toast.show(text);
      }
    } else if (!before.published && published) {
      toast.success('הכוחות פורסמו! כנסו לפרטי המשחק לראות באיזו קבוצה אתם');
    }
  }, [roster.data, user, league, toast]);

  return null;
}

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

/** Server match → Date. The server sends "d/m/yyyy" and "HH:mm:ss". */
export function matchDate(m) {
  if (!m) return null;
  const [d, mo, y] = String(m.matchDateStr).split('/').map(Number);
  const [h = 0, mi = 0] = String(m.match_time || '00:00').split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi, 0);
}

export const dayName = (d) => `יום ${DAYS[d.getDay()]}`;
export const longDate = (d) => `${dayName(d)}, ${d.getDate()} ב${MONTHS[d.getMonth()]}`;
export const shortDate = (d) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
export const timeText = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** "בעוד 3 ימים" / "היום בשעה 20:00" / "מחר" */
export function untilText(d, now = new Date()) {
  const ms = d - now;
  if (ms <= 0) return 'המשחק מתקיים עכשיו';
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  if (days >= 2) return `בעוד ${days} ימים`;
  if (days === 1) return 'מחר';
  if (hours >= 1) return `בעוד ${hours} שעות`;
  return `בעוד ${Math.max(1, Math.floor(ms / 60000))} דקות`;
}

/** "משחק אחד" / "3 משחקים" (Hebrew needs the singular form). */
export const gamesLabel = (n) => (n === 1 ? 'משחק אחד' : `${n} משחקים`);
export const goalsLabel = (n) => (n === 1 ? 'שער אחד' : `${n} שערים`);

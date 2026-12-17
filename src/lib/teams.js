import { shirtHex, shirtLabel } from '../ui/Swatches';

const EXTRA = ['#1F9D63', '#B7791F', '#8B5CF6', '#0E7490', '#C8422C', '#4472C4'];
const EXTRA_NAMES = ['ירוקה', 'כתומה', 'סגולה', 'טורקיז', 'אדומה', 'כחולה'];

/** Colour + name of team number n (1-based): teams 1 and 2 wear the match shirt colours. */
export function teamLook(n, match) {
  if (n === 1 && match && match.color1) return { hex: shirtHex(match.color1), name: shirtLabel(match.color1), dark: ['yellow', 'whitesmoke'].includes(match.color1) };
  if (n === 2 && match && match.color2) return { hex: shirtHex(match.color2), name: shirtLabel(match.color2), dark: ['yellow', 'whitesmoke'].includes(match.color2) };
  const i = (n - 3 + EXTRA.length) % EXTRA.length;
  return { hex: EXTRA[i], name: EXTRA_NAMES[i], dark: false };
}

/** A sensible number of teams for the confirmed players: about five a side, at least two teams, at least two players per team. */
export function suggestTeamCount(confirmed) {
  if (confirmed < 4) return 2;
  return Math.max(2, Math.min(8, Math.round(confirmed / 5), Math.floor(confirmed / 2)));
}

export const maxTeamCount = (confirmed) => Math.max(2, Math.min(8, Math.floor(confirmed / 2)));

/** Sum of player_score per team, and the gap between the strongest and weakest (same measure the server uses). */
export function teamTotals(teams, scoreOf) {
  const totals = teams.map((ids) => ids.reduce((s, id) => s + (scoreOf(id) || 0), 0));
  const spread = totals.length ? Math.max(...totals) - Math.min(...totals) : 0;
  return { totals, spread };
}

export const sameTeams = (a, b) => a.length === b.length && a.every((t, i) => t.length === b[i].length && t.every((id, j) => id === b[i][j]));

// Roles a player likes to play. The codes are stored on the server (Player.preferred_positions).
export const POSITIONS = [
  { code: 'GK', label: 'שוער', icon: 'hand-left-outline' },
  { code: 'DEF', label: 'בלם', icon: 'shield-outline' },
  { code: 'WB', label: 'מגן', icon: 'swap-horizontal-outline' },
  { code: 'MID', label: 'קשר', icon: 'git-merge-outline' },
  { code: 'WNG', label: 'כנף', icon: 'flash-outline' },
  { code: 'FWD', label: 'חלוץ', icon: 'football-outline' },
  { code: 'ANY', label: 'גמיש', icon: 'shuffle-outline' },
];
export const positionLabel = (code) => (POSITIONS.find((p) => p.code === code) || {}).label || '';
export const MAX_POSITIONS = 3;

/** Next selection after tapping a role. "Flexible" replaces everything, any other role replaces "flexible". */
export function togglePosition(positions, code) {
  if (positions.includes(code)) return positions.filter((p) => p !== code);
  if (code === 'ANY') return ['ANY'];
  const base = positions.filter((p) => p !== 'ANY');
  return base.length >= MAX_POSITIONS ? base : [...base, code];
}

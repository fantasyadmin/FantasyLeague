/** League standings from the session members (each carries its fantasy team's points). Ties share a place. */
export function standings(members) {
  const sorted = [...(members || [])].sort((a, b) => (b.team_points || 0) - (a.team_points || 0));
  let place = 0;
  return sorted.map((m, i) => {
    if (i === 0 || (m.team_points || 0) !== (sorted[i - 1].team_points || 0)) place = i + 1;
    return { ...m, place };
  });
}

export function myPlace(members, userId) {
  const s = standings(members);
  const me = s.find((m) => m.user_id === userId);
  return { place: me ? me.place : null, of: s.length };
}

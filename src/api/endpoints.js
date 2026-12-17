import { request } from './client';

// Every server call the app makes, in one list.
export const api = {
  // --- account
  login: (email, password) => request('LogIn', { body: { email: email.trim(), password }, auth: false }),
  me: (leagueId) => request('Me', { body: leagueId ? { league_id: leagueId } : {} }),
  sendEmail: (email) => request('SendEmail', { body: { email: email.trim() }, auth: false }),
  register: (data) => request('Register', { body: data, auth: false }),
  forgotPassword: (email) => request('ForgotPassword', { body: { email: email.trim() }, auth: false }),
  changePassword: (userId, oldPassword, password) =>
    request('ChangePassword', { body: { user_id: userId, old_password: oldPassword, password }, expire: false }),
  editPlayer: (userId, picture) => request('EditPlayer', { body: { user_id: userId, picture } }),

  // --- league
  createLeague: (d) => request('CreateNewLeague', { body: d }),
  uploadSignature: () => request('UploadSignature', { body: {} }),
  joinLeague: (leagueId) => request('JoinLeague', { body: { league_id: leagueId } }),
  editLeague: (d) => request('EditLeague', { body: d }),
  resetLeague: (leagueId) => request('ResetLeague', { body: { league_id: leagueId } }),
  removePlayer: (leagueId, userId) => request('DeletePL', { body: { league_id: leagueId, user_id: userId } }),
  nominateManager: (leagueId, userId) => request('ChangeManager', { body: { league_id: leagueId, user_id: userId } }),
  teams: (leagueId) => request('TeamsInLeague', { body: { league_id: leagueId } }),

  // --- fantasy team
  buy: (teamId, userId) => request('AddPlayer', { body: { team_id: teamId, user_id: userId } }),
  sell: (teamId, userId) => request('ManageFantasyTeam', { method: 'PUT', body: { team_id: teamId, user_id: userId } }),
  team: (teamId) => request('GetFantasyTeam', { body: { team_id: teamId } }),
  diamond: (userId) => request('PlayerDiamond', { body: { user_id: userId } }),

  // --- matches
  nextMatch: (leagueId) => request('NextMatch', { body: { league_id: leagueId } }),
  lastMatch: (leagueId) => request('LastMatch', { body: { league_id: leagueId } }),
  createMatch: (d) => request('Match', { body: d }),
  cancelMatch: (matchId) => request('Match', { method: 'DELETE', body: { match_id: matchId } }),
  submitResults: (d) => request('MatchResults', { body: d }),
  pendingResults: (leagueId) => request('MatchActiveInLeague', { body: { league_id: leagueId } }),
  roster: (matchId) => request('Roster', { body: { match_id: matchId } }),
  setAttendance: (matchId, status) => request('Attendance', { body: { match_id: matchId, status } }),
  splitTeams: (matchId, teamCount, mode) => request('SplitTeams', { body: { match_id: matchId, team_count: teamCount, mode } }),
  saveSplit: (matchId, teams, publish) =>
    request('SaveSplit', { body: { match_id: matchId, publish, teams: teams.map((ids, i) => ({ team_no: i + 1, user_ids: ids })) } }),
  decideResult: (userId, matchId, approve) =>
    request('SmartCalc', { body: { user_id: userId, match_id: matchId, apporval_status: approve ? 1 : 0 } }),
};

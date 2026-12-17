// Central configuration. Override the server with EXPO_PUBLIC_API_BASE (see .env.example).
export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE || 'https://proj.ruppin.ac.il/bgroup89/prod/api';

export const SUPPORT_EMAIL = 'fantasyleaguehood@gmail.com';
export const INVITE_LANDING = 'www.FantasyLeagueSchoona.com';

// Game economy (mirrors the server's GameEconomy, used for display only).
export const ECONOMY = { startingBudget: 100, teamSize: 4 };

// Design tokens. Brand colours are taken from the logo: deep navy shield, teal inner panel, coral ribbon, brand blue.
export const brand = {
  navy: '#0A2540',
  navyDeep: '#06182A',
  teal: '#0F5C7E',
  blue: '#4472C4',
  coral: '#E2573F',
  coralDeep: '#C8422C', // white text on this passes 4.5:1
  gold: '#F2B632',
  grass: '#1F9D63',
};

const shared = {
  brand,
  gold: brand.gold,
};

export const lightColors = {
  ...shared,
  mode: 'light',
  bg: '#F3F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#E9EFF6',
  text: '#0B1B2B',
  textMuted: '#4F6378',
  border: '#D9E2EC',
  primary: brand.navy,
  onPrimary: '#FFFFFF',
  action: brand.coralDeep,
  onAction: '#FFFFFF',
  link: '#2554C7',
  success: '#13723F', // 5.5:1 on successBg (#17824F was 4.3 there)
  successBg: '#E3F5EC',
  danger: '#B42318',
  dangerBg: '#FDECEA',
  warningBg: '#FFF4D6',
  goldInk: '#946200', // gold for icons on light surfaces (brand gold is only 1.6:1 there)
  header: brand.navy,
  onHeader: '#FFFFFF',
  onHeaderMuted: '#B9CDE0',
  scrim: 'rgba(6,24,42,0.55)',
  shadow: '#0A2540',
};

export const darkColors = {
  ...shared,
  mode: 'dark',
  bg: '#06182A',
  surface: '#0D2A45',
  surfaceAlt: '#143A5E',
  text: '#EAF2F8',
  textMuted: '#9DB4C8',
  border: '#1F4468',
  primary: '#7FB8E6',
  onPrimary: '#06182A',
  action: '#EE6A52',
  onAction: '#1A0A06',
  link: '#8DB4FF',
  success: '#4CC38A',
  successBg: '#0F3A2A',
  danger: '#FF8A7D',
  dangerBg: '#3C1512',
  warningBg: '#3D3210',
  goldInk: brand.gold,
  header: '#0A2540',
  onHeader: '#FFFFFF',
  onHeaderMuted: '#9DB4C8',
  scrim: 'rgba(0,0,0,0.65)',
  shadow: '#000000',
};

// 4pt rhythm
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 };
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 };

export const fonts = {
  display: 'SecularOne_400Regular',
  regular: 'Heebo_400Regular',
  medium: 'Heebo_500Medium',
  bold: 'Heebo_700Bold',
};

// Type scale (Hebrew needs generous line height)
export const type = {
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 42 },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 34 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 },
  subheading: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  number: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, fontVariant: ['tabular-nums'] },
  numberLg: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, fontVariant: ['tabular-nums'] },
};

export const elevation = (c) => ({
  card: { shadowColor: c.shadow, shadowOpacity: c.mode === 'dark' ? 0.4 : 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  raised: { shadowColor: c.shadow, shadowOpacity: c.mode === 'dark' ? 0.5 : 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
});

export const motion = { fast: 120, base: 200, slow: 320 };

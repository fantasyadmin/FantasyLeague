import { I18nManager } from 'react-native';

// The app is Hebrew. Layout is built so it looks right whether or not the OS flipped the layout direction:
// rows are reversed when the layout is LTR, and text uses its natural (content based) alignment.
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

// The layout is always LTR (allowRTL(false)). I18nManager.isRTL only reflects the phone's language (true on a Hebrew phone),
// which would flip every row the wrong way, so it is deliberately not used.
export const isRTL = false;
export const row = { flexDirection: isRTL ? 'row' : 'row-reverse' };
export const rowReverse = { flexDirection: isRTL ? 'row-reverse' : 'row' };

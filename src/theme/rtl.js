import { I18nManager } from 'react-native';

// The app is Hebrew. Layout is built so it looks right whether or not the OS flipped the layout direction:
// rows are reversed when the layout is LTR, and text uses its natural (content based) alignment.
I18nManager.allowRTL(false);

export const isRTL = I18nManager.isRTL;
export const row = { flexDirection: isRTL ? 'row' : 'row-reverse' };
export const rowReverse = { flexDirection: isRTL ? 'row-reverse' : 'row' };

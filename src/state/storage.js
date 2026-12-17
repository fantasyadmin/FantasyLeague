import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Secure storage on devices, localStorage on web (development only).
export const storage = {
  async get(key) {
    if (Platform.OS === 'web') return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
    try { return await SecureStore.getItemAsync(key); } catch { return null; }
  },
  async set(key, value) {
    if (Platform.OS === 'web') { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); return; }
    try { await SecureStore.setItemAsync(key, value); } catch {}
  },
  async remove(key) {
    if (Platform.OS === 'web') { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); return; }
    try { await SecureStore.deleteItemAsync(key); } catch {}
  },
};

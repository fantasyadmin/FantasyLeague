import { useEffect, useState } from 'react';
import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

const deep = (s) => { let r = s; while (r && r.routes && r.routes[r.index] && r.routes[r.index].state) r = r.routes[r.index].state; return r && r.routes ? r.routes[r.index].name : null; };

/** Name of the screen on top (a tab or a stack screen), so floating UI can step aside on some screens. */
export function useRouteName() {
  const [name, setName] = useState(null);
  useEffect(() => {
    const read = () => { try { setName(navigationRef.isReady() ? (navigationRef.getCurrentRoute() || {}).name || deep(navigationRef.getRootState()) : null); } catch { /* not ready yet */ } };
    read();
    const unsub = navigationRef.addListener('state', read);
    const t = setInterval(read, 1500);   // covers the moment before the container is ready
    return () => { unsub(); clearInterval(t); };
  }, []);
  return name;
}

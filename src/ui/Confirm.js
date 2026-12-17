import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { View } from 'react-native';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { Button } from './Button';
import { row } from '../theme/rtl';

const ConfirmContext = createContext(null);

/** `const ok = await confirm({ title, message, confirmText, danger })` - confirmation before destructive actions. */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolver = useRef(null);
  const confirm = useCallback((opts) => new Promise((resolve) => {
    resolver.current = resolve;
    setState(opts);
  }), []);
  const close = (v) => { setState(null); resolver.current && resolver.current(v); };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Sheet visible={!!state} onClose={() => close(false)} title={state ? state.title : ''} scroll={false}>
        {state ? (
          <>
            <Text tone="muted">{state.message}</Text>
            <View style={[row, { gap: 12, marginTop: 8 }]}>
              <Button title={state.confirmText || 'אישור'} variant={state.danger ? 'danger' : 'primary'} onPress={() => close(true)} style={{ flex: 1 }} />
              <Button title="ביטול" variant="soft" onPress={() => close(false)} style={{ flex: 1 }} />
            </View>
          </>
        ) : null}
      </Sheet>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);

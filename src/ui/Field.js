import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Text } from './Text';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { useTheme } from '../theme/ThemeProvider';
import { fonts, radius } from '../theme/tokens';
import { row } from '../theme/rtl';

/** Labelled text input. Error text sits right below the field; passwords get a show/hide toggle. */
export function Field({ label, value, onChangeText, error, hint, secure, icon, multiline, style, inputStyle, ...rest }) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  const borderColor = error ? colors.danger : focus ? colors.link : colors.border;
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text variant="label" tone="muted">{label}</Text> : null}
      <View
        style={[
          row,
          {
            alignItems: multiline ? 'flex-start' : 'center',
            minHeight: 52,
            borderRadius: radius.md,
            borderWidth: focus || error ? 2 : 1,
            borderColor,
            backgroundColor: colors.surface,
            paddingHorizontal: 14,
            gap: 10,
          },
        ]}
      >
        {icon ? <Icon name={icon} size={20} tone="muted" /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidden}
          multiline={multiline}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label || rest.placeholder}
          style={[
            {
              flex: 1,
              color: colors.text,
              fontFamily: fonts.regular,
              fontSize: 16,
              paddingVertical: multiline ? 12 : 10,
              minHeight: multiline ? 96 : 48,
              textAlignVertical: multiline ? 'top' : 'center',
              writingDirection: 'rtl',
              textAlign: 'right',
              outlineStyle: 'none',
            },
            inputStyle,
          ]}
          {...rest}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} haptic={false} hitSlop={12} accessibilityLabel={hidden ? 'הצג סיסמה' : 'הסתר סיסמה'}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} tone="muted" />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text variant="caption" tone="danger" accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text variant="caption" tone="muted">{hint}</Text> : null}
    </View>
  );
}

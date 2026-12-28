import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from './theme';

export function Button({ title, onPress, color = colors.text, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function Message({ title, body, children }) {
  return (
    <View style={styles.message}>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.background, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  message: { flex: 1, justifyContent: 'center', padding: 32, gap: 16 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
});

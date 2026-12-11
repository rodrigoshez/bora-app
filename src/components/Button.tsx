import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radius, fonts } from '@/theme';
import { tap } from '@/lib/feedback';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'blue';

const variants: Record<Variant, { bg: string; edge: string; text: string; border?: string }> = {
  primary: { bg: colors.green, edge: colors.greenDark, text: '#fff' },
  blue: { bg: colors.blue, edge: colors.blueDark, text: '#fff' },
  danger: { bg: colors.orange, edge: colors.orangeDark, text: '#fff' },
  secondary: { bg: '#fff', edge: colors.line, text: colors.ink, border: colors.line },
  ghost: { bg: 'transparent', edge: 'transparent', text: colors.inkSoft },
};

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: string;
};

/** Botón "3D" con borde inferior que se hunde al presionarlo. */
export function Button({ title, onPress, variant = 'primary', disabled, style, icon }: Props) {
  const v = disabled
    ? { bg: colors.locked, edge: colors.lockedDark, text: '#fff', border: undefined }
    : variants[variant];
  const edge = variant === 'ghost' ? 0 : 4;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={style}
    >
      {({ pressed }) => (
        <View style={[styles.edge, { backgroundColor: v.edge, paddingBottom: pressed ? 0 : edge, marginTop: pressed ? edge : 0 }]}>
          <View style={[styles.face, { backgroundColor: v.bg, borderColor: v.border ?? v.bg, borderWidth: v.border ? 2 : 0 }]}>
            <Text style={[styles.text, { color: v.text }]}>
              {icon ? `${icon}  ` : ''}
              {title}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  edge: { borderRadius: radius.md },
  face: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 17, fontFamily: fonts.w800, letterSpacing: 0.5, textTransform: 'uppercase' },
});

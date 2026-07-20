import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '../theme';
import { AnimatedPressable } from './AnimatedPressable';

type Variant = 'primary' | 'secondary' | 'toggled' | 'danger';
type Size = 'md' | 'sm';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<Variant, { bg: string; border: string; text: string }> = {
  primary: { bg: colors.primary, border: colors.primary, text: colors.textOnPrimary },
  secondary: { bg: colors.surface, border: colors.primary, text: colors.primary },
  toggled: { bg: colors.primaryTint, border: colors.primaryTint, text: colors.primary },
  danger: { bg: colors.surface, border: colors.dangerTint, text: colors.danger },
};

export function PillButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled,
  fullWidth,
  style,
}: Props) {
  const v = VARIANT_STYLES[variant];
  const isSmall = size === 'sm';

  return (
    <AnimatedPressable
      onPress={disabled ? undefined : onPress}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          paddingVertical: isSmall ? spacing.sm : spacing.md,
          paddingHorizontal: isSmall ? spacing.lg : spacing.xl,
        },
        fullWidth && { alignSelf: 'stretch' },
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {Icon ? <Icon size={isSmall ? 15 : 17} color={v.text} strokeWidth={2.25} /> : null}
        <Text style={[typography.button, { color: v.text, fontSize: isSmall ? 13 : 15 }]}>{label}</Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});

import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, typography } from '../theme';
import { AnimatedPressable } from './AnimatedPressable';

interface Props {
  weekday: string;
  day: string;
  active: boolean;
  onPress: () => void;
}

export function DateChip({ weekday, day, active, onPress }: Props) {
  return (
    <AnimatedPressable onPress={onPress} scaleTo={0.95} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[typography.meta, styles.weekday, active && styles.textActive]}>{weekday}</Text>
      <Text style={[typography.cardTitle, styles.day, active && styles.textActive]}>{day}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 56,
    gap: 2,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  weekday: {
    textTransform: 'none',
    letterSpacing: 0,
  },
  day: {
    fontSize: 14,
  },
  textActive: {
    color: colors.textOnPrimary,
  },
});

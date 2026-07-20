import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';

import { colors, mealColor, spacing, typography } from '../theme';
import type { FoodLogEntry } from '../types';
import { AnimatedPressable } from './AnimatedPressable';

interface Props {
  entry: FoodLogEntry;
  onEdit?: () => void;
  onDelete?: () => void;
}

const MEAL_LABEL: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export function FoodLogRow({ entry, onEdit, onDelete }: Props) {
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: mealColor[entry.meal_type] }]} />
      <View style={styles.info}>
        <Text style={typography.cardTitle}>{entry.food_name}</Text>
        <Text style={typography.meta}>{MEAL_LABEL[entry.meal_type] ?? entry.meal_type}</Text>
      </View>
      <Text style={styles.kcal}>{entry.calories} kcal</Text>
      {onEdit ? (
        <AnimatedPressable onPress={onEdit} style={styles.iconButton} scaleTo={0.9}>
          <Pencil size={16} color={colors.textMuted} strokeWidth={2.25} />
        </AnimatedPressable>
      ) : null}
      {onDelete ? (
        <AnimatedPressable onPress={onDelete} style={styles.iconButton} scaleTo={0.9}>
          <Trash2 size={16} color={colors.danger} strokeWidth={2.25} />
        </AnimatedPressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  kcal: {
    ...typography.cardTitle,
    color: colors.primary,
  },
  iconButton: {
    padding: 4,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChefHat } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '../theme';
import type { RecipeSummary } from '../types';
import { Card } from './Card';
import { PillButton } from './PillButton';
import { AnimatedPressable } from './AnimatedPressable';

interface Props {
  recipe: RecipeSummary;
  onPress: () => void;
  onToggleSave: () => void;
  onCook: () => void;
}

export function RecipeCard({ recipe, onPress, onToggleSave, onCook }: Props) {
  return (
    <AnimatedPressable onPress={onPress} scaleTo={0.99}>
      <Card>
        <View style={styles.header}>
          <View style={styles.emojiBadge}>
            <Text style={styles.emoji}>{recipe.emoji}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={typography.cardTitle}>{recipe.name}</Text>
            <View style={styles.metaRow}>
              <ChefHat size={13} color={colors.textMuted} strokeWidth={2.25} />
              <Text style={typography.meta}>{recipe.step_count} steps</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.ingredients}>
          {recipe.ingredient_preview.map((line, i) => (
            <Text key={i} style={styles.ingredientLine} numberOfLines={1}>
              {line}
            </Text>
          ))}
        </View>

        <View style={styles.actions}>
          <PillButton
            label={recipe.is_saved ? 'Saved' : 'Save'}
            variant={recipe.is_saved ? 'toggled' : 'secondary'}
            size="sm"
            onPress={onToggleSave}
            disabled={recipe.is_owned}
            style={styles.actionButton}
          />
          <PillButton label="Cook" variant="primary" size="sm" onPress={onCook} style={styles.actionButton} />
        </View>
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  ingredients: {
    gap: 3,
    marginBottom: spacing.lg,
  },
  ingredientLine: {
    ...typography.body,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
});

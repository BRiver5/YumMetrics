import React, { useEffect } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, spacing, typography } from '../../../src/theme';
import { Card, PillButton, StepTimer } from '../../../src/components';
import { AnimatedPressable } from '../../../src/components/AnimatedPressable';
import {
  useDeleteRecipe,
  useLogRecipeActivity,
  useRecipe,
  useSaveRecipe,
} from '../../../src/api/recipes';

export default function RecipeDetailScreen() {
  const { id, cook } = useLocalSearchParams<{ id: string; cook?: string }>();
  const recipeId = Number(id);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: recipe, isLoading } = useRecipe(recipeId);
  const saveRecipe = useSaveRecipe();
  const deleteRecipe = useDeleteRecipe();
  const logActivity = useLogRecipeActivity();

  useEffect(() => {
    if (!recipeId) return;
    logActivity.mutate({ id: recipeId, type: cook === '1' ? 'cooked' : 'viewed' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeId]);

  if (isLoading || !recipe) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <AnimatedPressable onPress={() => router.back()} scaleTo={0.9} style={styles.backButton}>
          <ArrowLeft size={20} color={colors.textHeading} strokeWidth={2.25} />
        </AnimatedPressable>
        <Text style={[typography.h2, { flex: 1 }]} numberOfLines={1}>
          {recipe.name}
        </Text>
        {recipe.is_owned ? (
          <AnimatedPressable
            onPress={() => deleteRecipe.mutate(recipeId, { onSuccess: () => router.back() })}
            scaleTo={0.9}
            style={styles.backButton}
          >
            <Trash2 size={18} color={colors.danger} strokeWidth={2.25} />
          </AnimatedPressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <Animated.View entering={FadeInDown.duration(360)} style={styles.heroRow}>
          <Text style={styles.emoji}>{recipe.emoji}</Text>
          <Text style={typography.meta}>{recipe.steps.length} steps</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(360).delay(60)}>
          <PillButton
            label={recipe.is_saved ? 'Saved' : 'Save'}
            variant={recipe.is_saved ? 'toggled' : 'secondary'}
            fullWidth
            disabled={recipe.is_owned}
            onPress={() => saveRecipe.mutate({ id: recipeId, saved: recipe.is_saved })}
            style={{ marginTop: spacing.lg }}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(360).delay(120)}>
          <Card style={{ marginTop: spacing.xl }}>
            <Text style={typography.eyebrow}>Ingredients</Text>
            <View style={{ marginTop: spacing.sm, gap: 6 }}>
              {recipe.ingredients.map((ing) => (
                <View key={ing.id} style={styles.ingredientRow}>
                  <View style={styles.bullet} />
                  <Text style={typography.body}>{ing.text}</Text>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(360).delay(160)} style={{ marginTop: spacing.xl }}>
          <Text style={typography.eyebrow}>Steps</Text>
        </Animated.View>

        {recipe.steps.map((step, i) => (
          <Animated.View key={step.id} entering={FadeInDown.duration(320).delay(180 + i * 50)}>
            <Card style={{ marginTop: spacing.md }}>
              <View style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={[typography.body, { flex: 1 }]}>{step.text}</Text>
              </View>
              {step.timer_seconds ? <StepTimer seconds={step.timer_seconds} /> : null}
            </Card>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  emoji: {
    fontSize: 56,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: colors.textOnPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
});

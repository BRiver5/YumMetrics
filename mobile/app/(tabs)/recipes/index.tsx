import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Sparkles } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { apiBaseUrl } from '../../../src/api/client';
import { colors, spacing, typography } from '../../../src/theme';
import { Card, PillButton, RecipeCard, SectionHeader } from '../../../src/components';
import { AnimatedPressable } from '../../../src/components/AnimatedPressable';
import { useRecipes, useSaveAllBuiltin, useSaveRecipe } from '../../../src/api/recipes';
import type { RecipeSummary } from '../../../src/types';

export default function RecipesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: recipes, isLoading, isError, refetch, isRefetching } = useRecipes('all');
  const saveRecipe = useSaveRecipe();
  const saveAllBuiltin = useSaveAllBuiltin();

  const builtin = recipes?.filter((r) => r.is_builtin) ?? [];
  const savedBuiltinCount = builtin.filter((r) => r.is_saved).length;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={typography.h1}>Recipes</Text>
        <AnimatedPressable style={styles.addButton} onPress={() => router.push('/(tabs)/recipes/new')} scaleTo={0.92}>
          <Plus size={20} color={colors.textOnPrimary} strokeWidth={2.5} />
        </AnimatedPressable>
      </View>

      <FlatList
        data={recipes ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        ListHeaderComponent={
          builtin.length > 0 ? (
            <Card style={styles.collectionCard}>
              <SectionHeader icon={Sparkles} label="Starter collection" title="Simple Dishes" />
              <Text style={typography.meta}>{savedBuiltinCount}/{builtin.length} saved to your collection</Text>
              <PillButton
                label="Save all simple dishes"
                variant="secondary"
                fullWidth
                style={{ marginTop: spacing.md }}
                onPress={() => saveAllBuiltin.mutate()}
              />
            </Card>
          ) : null
        }
        renderItem={({ item, index }: { item: RecipeSummary; index: number }) => (
          <Animated.View entering={FadeInDown.duration(320).delay(Math.min(index, 6) * 40)}>
            <RecipeCard
              recipe={item}
              onPress={() => router.push({ pathname: '/(tabs)/recipes/[id]', params: { id: String(item.id) } })}
              onCook={() => router.push({ pathname: '/(tabs)/recipes/[id]', params: { id: String(item.id), cook: '1' } })}
              onToggleSave={() => saveRecipe.mutate({ id: item.id, saved: item.is_saved })}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxxl }} />
          ) : isError ? (
            <View style={styles.emptyState}>
              <Text style={[typography.cardTitle, styles.emptyTitle]}>Couldn't load recipes</Text>
              <Text style={[typography.meta, styles.emptyHint]}>
                Can't reach the backend at {apiBaseUrl}. Check it's running and your phone is on the same
                network.
              </Text>
              <PillButton
                label={isRefetching ? 'Retrying…' : 'Retry'}
                variant="secondary"
                size="sm"
                onPress={() => refetch()}
                style={{ marginTop: spacing.md }}
              />
            </View>
          ) : (
            <Text style={[typography.body, styles.empty]}>No recipes yet. Tap + to add your first one.</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionCard: {
    marginBottom: spacing.md,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xxxl,
    color: colors.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    marginBottom: spacing.xs,
  },
  emptyHint: {
    color: colors.textMuted,
    textAlign: 'center',
  },
});

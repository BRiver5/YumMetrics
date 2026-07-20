import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Clock } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { apiBaseUrl } from '../../../src/api/client';
import { colors, spacing, typography } from '../../../src/theme';
import { Card, PillButton } from '../../../src/components';
import { AnimatedPressable } from '../../../src/components/AnimatedPressable';
import { useBrewPresets } from '../../../src/api/brew';
import { formatDurationLabel } from '../../../src/utils/time';
import type { BrewPreset } from '../../../src/types';

export default function BrewPickerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: presets, isLoading, isError, refetch, isRefetching } = useBrewPresets();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={typography.h1}>Brew</Text>
        <Text style={[typography.body, styles.subtitle]}>Pick a drink to start the timer.</Text>
      </View>

      <FlatList
        data={presets ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        renderItem={({ item, index }: { item: BrewPreset; index: number }) => (
          <Animated.View entering={FadeInDown.duration(320).delay(index * 45)}>
            <AnimatedPressable
              onPress={() =>
                router.push({ pathname: '/(tabs)/brew/[drink]', params: { drink: item.drink_name } })
              }
              scaleTo={0.99}
            >
              <Card style={styles.row}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={typography.cardTitle}>{item.drink_name}</Text>
                  <View style={styles.metaRow}>
                    <Clock size={12} color={colors.textMuted} strokeWidth={2.25} />
                    <Text style={typography.meta}>{formatDurationLabel(item.default_duration_seconds)}</Text>
                  </View>
                </View>
              </Card>
            </AnimatedPressable>
          </Animated.View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxxl }} />
          ) : isError ? (
            <View style={styles.emptyState}>
              <Text style={[typography.cardTitle, styles.emptyTitle]}>Couldn't load drinks</Text>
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
            <Text style={[typography.body, styles.emptyHint]}>No drinks available yet.</Text>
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emoji: {
    fontSize: 30,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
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

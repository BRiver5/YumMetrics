import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Flame, Sparkles, Coffee, BookOpen } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, heroShadow, radius, spacing, typography } from '../../src/theme';
import { Card, PillButton, SectionHeader } from '../../src/components';
import { useTodaySummary } from '../../src/api/foodLogs';
import { useLastBrew } from '../../src/api/brew';
import { useRecentRecipe } from '../../src/api/recipes';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const today = useTodaySummary();
  const lastBrew = useLastBrew();
  const recentRecipe = useRecentRecipe();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: spacing.lg, paddingTop: insets.top + spacing.md, paddingBottom: spacing.xxxl }}
    >
      <Animated.View entering={FadeInDown.duration(360)}>
        <Text style={typography.display}>Hi there 👋</Text>
        <Text style={[typography.body, styles.subtitle]}>Simply good food, tracked.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <LinearGradient
          colors={[colors.primaryTint, colors.surface]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.hero, heroShadow]}
        >
          <View style={styles.heroLabelRow}>
            <Flame size={14} color={colors.primary} strokeWidth={2.5} />
            <Text style={typography.eyebrow}>Today</Text>
          </View>
          <Text style={styles.heroValue}>{today.data?.total_calories ?? 0}</Text>
          <Text style={typography.meta}>kcal logged</Text>
          <PillButton
            label="Add Food"
            variant="primary"
            fullWidth
            style={{ marginTop: spacing.lg }}
            onPress={() => router.push({ pathname: '/(tabs)/track', params: { openAdd: '1' } })}
          />
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(120)} style={{ marginTop: spacing.xxl }}>
        <SectionHeader icon={Sparkles} label="Quick shortcuts" />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
        <Card style={styles.shortcutCard}>
          <View style={styles.shortcutHeader}>
            <Text style={styles.shortcutEmoji}>{lastBrew.data?.emoji ?? '☕'}</Text>
            <View style={{ flex: 1 }}>
              <View style={styles.shortcutTitleRow}>
                <Coffee size={13} color={colors.textMuted} strokeWidth={2.25} />
                <Text style={typography.meta}>Last brew</Text>
              </View>
              <Text style={typography.cardTitle}>
                {lastBrew.data ? `${lastBrew.data.drink_name} ready to re-brew` : 'No brews yet'}
              </Text>
            </View>
          </View>
          <PillButton
            label="Brew again"
            variant="secondary"
            fullWidth
            style={{ marginTop: spacing.md }}
            disabled={!lastBrew.data}
            onPress={() =>
              lastBrew.data &&
              router.push({
                pathname: '/(tabs)/brew/[drink]',
                params: { drink: lastBrew.data.drink_name, autostart: '1' },
              })
            }
          />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
        <Card style={[styles.shortcutCard, { marginTop: spacing.md }]}>
          <View style={styles.shortcutHeader}>
            <Text style={styles.shortcutEmoji}>{recentRecipe.data?.emoji ?? '📖'}</Text>
            <View style={{ flex: 1 }}>
              <View style={styles.shortcutTitleRow}>
                <BookOpen size={13} color={colors.textMuted} strokeWidth={2.25} />
                <Text style={typography.meta}>Recent recipe</Text>
              </View>
              <Text style={typography.cardTitle}>{recentRecipe.data?.name ?? 'Nothing cooked yet'}</Text>
            </View>
          </View>
          <PillButton
            label="View recipe"
            variant="secondary"
            fullWidth
            style={{ marginTop: spacing.md }}
            disabled={!recentRecipe.data}
            onPress={() =>
              recentRecipe.data &&
              router.push({ pathname: '/(tabs)/recipes/[id]', params: { id: String(recentRecipe.data.id) } })
            }
          />
        </Card>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.xl,
  },
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary,
  },
  shortcutCard: {
    marginTop: 0,
  },
  shortcutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  shortcutEmoji: {
    fontSize: 30,
  },
  shortcutTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
});

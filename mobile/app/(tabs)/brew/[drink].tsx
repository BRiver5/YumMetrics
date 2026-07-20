import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, Vibration, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, spacing, typography } from '../../../src/theme';
import { PillButton, ProgressRing } from '../../../src/components';
import { AnimatedPressable } from '../../../src/components/AnimatedPressable';
import { useBrewPresets, useLogBrewHistory, useUpdateBrewDefaultDuration } from '../../../src/api/brew';
import { useCountdownTimer } from '../../../src/hooks/useCountdownTimer';
import { useTimerStore } from '../../../src/store/timerStore';
import { cancelScheduledNotification, scheduleTimerReadyNotification } from '../../../src/notifications';
import { formatClock } from '../../../src/utils/time';
import type { BrewPreset } from '../../../src/types';

export default function BrewTimerScreen() {
  const { drink, autostart } = useLocalSearchParams<{ drink: string; autostart?: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: presets, isLoading } = useBrewPresets();

  const preset = presets?.find((p) => p.drink_name === drink);

  if (isLoading || !preset) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <BrewTimerContent
      preset={preset}
      autostart={autostart === '1'}
      onBack={() => router.back()}
      topInset={insets.top}
    />
  );
}

function BrewTimerContent({
  preset,
  autostart,
  onBack,
  topInset,
}: {
  preset: BrewPreset;
  autostart: boolean;
  onBack: () => void;
  topInset: number;
}) {
  const logBrew = useLogBrewHistory();
  const updateDefault = useUpdateBrewDefaultDuration();
  const setActiveBrew = useTimerStore((s) => s.setActiveBrew);
  const notifIdRef = useRef<string | null>(null);
  const autostarted = useRef(false);

  const timer = useCountdownTimer(preset.default_duration_seconds, {
    onComplete: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Vibration.vibrate([0, 300, 150, 300, 150, 300]);
      logBrew.mutate({ drink_name: preset.drink_name, emoji: preset.emoji, duration_seconds: timer.totalSeconds });
      setActiveBrew(null);
      notifIdRef.current = null;
    },
  });

  const increment = timer.totalSeconds >= 3600 ? 900 : 15;

  const handleStart = () => {
    timer.start();
    setActiveBrew({
      presetId: preset.id,
      drinkName: preset.drink_name,
      emoji: preset.emoji,
      totalSeconds: timer.totalSeconds,
      endAt: Date.now() + timer.remaining * 1000,
      status: 'running',
    });
    scheduleTimerReadyNotification(`${preset.drink_name} is ready`, timer.remaining).then((id) => {
      notifIdRef.current = id;
    });
  };

  const handlePause = () => {
    timer.pause();
    setActiveBrew(null);
    cancelScheduledNotification(notifIdRef.current);
    notifIdRef.current = null;
  };

  const handleReset = () => {
    timer.reset(preset.default_duration_seconds);
    setActiveBrew(null);
    cancelScheduledNotification(notifIdRef.current);
    notifIdRef.current = null;
  };

  useEffect(() => {
    if (autostart && !autostarted.current) {
      autostarted.current = true;
      handleStart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autostart]);

  useEffect(() => () => {
    cancelScheduledNotification(notifIdRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canAdjustDefault = timer.status === 'idle' && timer.totalSeconds !== preset.default_duration_seconds;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topInset + spacing.md }]}>
        <AnimatedPressable onPress={onBack} scaleTo={0.9} style={styles.backButton}>
          <ArrowLeft size={20} color={colors.textHeading} strokeWidth={2.25} />
        </AnimatedPressable>
        <Text style={typography.h2}>{preset.drink_name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <Animated.View entering={FadeIn.duration(360)} style={styles.center}>
        <Text style={styles.emoji}>{preset.emoji}</Text>

        <ProgressRing progress={timer.progress} size={240} strokeWidth={16}>
          <Text style={styles.time}>{timer.status === 'completed' ? 'Ready!' : formatClock(timer.remaining)}</Text>
          {timer.status === 'completed' ? (
            <Text style={typography.meta}>Enjoy your {preset.drink_name.toLowerCase()}</Text>
          ) : (
            <Text style={typography.meta}>{timer.status === 'running' ? 'Brewing…' : 'Ready to start'}</Text>
          )}
        </ProgressRing>

        {timer.status === 'idle' && (
          <View style={styles.adjustRow}>
            <AnimatedPressable style={styles.adjustButton} onPress={() => timer.adjustTotal(-increment)} scaleTo={0.9}>
              <Minus size={18} color={colors.primary} strokeWidth={2.5} />
            </AnimatedPressable>
            <Text style={typography.cardTitle}>{formatClock(timer.totalSeconds)}</Text>
            <AnimatedPressable style={styles.adjustButton} onPress={() => timer.adjustTotal(increment)} scaleTo={0.9}>
              <Plus size={18} color={colors.primary} strokeWidth={2.5} />
            </AnimatedPressable>
          </View>
        )}

        {canAdjustDefault && (
          <PillButton
            label="Save as default"
            variant="secondary"
            size="sm"
            style={{ marginTop: spacing.md }}
            onPress={() => updateDefault.mutate({ presetId: preset.id, durationSeconds: timer.totalSeconds })}
          />
        )}

        <View style={styles.controls}>
          {timer.status === 'completed' ? (
            <PillButton label="Brew again" variant="primary" onPress={handleReset} />
          ) : (
            <>
              <AnimatedPressable style={styles.controlButton} onPress={handleReset} scaleTo={0.9}>
                <RotateCcw size={20} color={colors.textMuted} strokeWidth={2.25} />
              </AnimatedPressable>
              <AnimatedPressable
                style={[styles.controlButton, styles.controlButtonPrimary]}
                onPress={timer.status === 'running' ? handlePause : handleStart}
                scaleTo={0.94}
              >
                {timer.status === 'running' ? (
                  <Pause size={26} color={colors.textOnPrimary} strokeWidth={2.25} />
                ) : (
                  <Play size={26} color={colors.textOnPrimary} strokeWidth={2.25} />
                )}
              </AnimatedPressable>
              <View style={styles.controlButton} />
            </>
          )}
        </View>
      </Animated.View>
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
    justifyContent: 'space-between',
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
  emoji: {
    fontSize: 44,
    marginBottom: spacing.lg,
  },
  time: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.primary,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.xxl,
  },
  adjustButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.xxl,
  },
  controlButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonPrimary: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primary,
  },
});

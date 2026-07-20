import React from 'react';
import { StyleSheet, Text, Vibration, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Timer, Pause, Play, RotateCcw } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '../theme';
import { useCountdownTimer } from '../hooks/useCountdownTimer';
import { AnimatedPressable } from './AnimatedPressable';
import { ProgressRing } from './ProgressRing';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface Props {
  seconds: number;
}

export function StepTimer({ seconds }: Props) {
  const timer = useCountdownTimer(seconds, {
    onComplete: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Vibration.vibrate([0, 250, 120, 250]);
    },
  });

  return (
    <View style={styles.wrap}>
      <ProgressRing progress={timer.progress} size={56} strokeWidth={5}>
        <Timer size={18} color={colors.primary} strokeWidth={2.25} />
      </ProgressRing>
      <View style={styles.info}>
        <Text style={styles.time}>
          {timer.status === 'completed' ? 'Ready!' : formatTime(timer.remaining)}
        </Text>
        <Text style={typography.meta}>attached timer</Text>
      </View>
      <View style={styles.controls}>
        {timer.status === 'running' ? (
          <AnimatedPressable style={styles.controlButton} onPress={timer.pause} scaleTo={0.9}>
            <Pause size={16} color={colors.primary} strokeWidth={2.25} />
          </AnimatedPressable>
        ) : (
          <AnimatedPressable
            style={styles.controlButton}
            onPress={timer.status === 'completed' ? () => timer.reset() : timer.start}
            scaleTo={0.9}
          >
            <Play size={16} color={colors.primary} strokeWidth={2.25} />
          </AnimatedPressable>
        )}
        <AnimatedPressable style={styles.controlButton} onPress={() => timer.reset()} scaleTo={0.9}>
          <RotateCcw size={16} color={colors.textMuted} strokeWidth={2.25} />
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  time: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  controls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

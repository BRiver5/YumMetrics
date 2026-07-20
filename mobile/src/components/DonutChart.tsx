import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, spacing, typography } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface Props {
  slices: DonutSlice[];
  totalLabel: string;
  size?: number;
  strokeWidth?: number;
}

const GAP = 4;

function Segment({
  radius,
  size,
  circumference,
  segLen,
  dashOffset,
  color,
  index,
}: {
  radius: number;
  size: number;
  circumference: number;
  segLen: number;
  dashOffset: number;
  color: string;
  index: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(index * 90, withTiming(1, { duration: 520, easing: motion.easeOut }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segLen]);

  const animatedProps = useAnimatedProps(() => {
    const len = Math.max(0, segLen - GAP) * progress.value;
    return {
      strokeDasharray: `${len}, ${circumference - len}`,
    };
  });

  return (
    <AnimatedCircle
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke={color}
      strokeWidth={14}
      fill="none"
      strokeLinecap="round"
      strokeDashoffset={-dashOffset}
      animatedProps={animatedProps}
      origin={`${size / 2}, ${size / 2}`}
      rotation={-90}
    />
  );
}

export function DonutChart({ slices, totalLabel, size = 200, strokeWidth = 14 }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const active = slices.filter((s) => s.value > 0);

  let cumulative = 0;
  const segments = active.map((s) => {
    const segLen = (s.value / (total || 1)) * circumference;
    const seg = { ...s, dashOffset: cumulative, segLen };
    cumulative += segLen;
    return seg;
  });

  return (
    <View style={styles.wrap}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.surfaceSunken}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {segments.map((seg, i) => (
            <Segment
              key={seg.key}
              radius={radius}
              size={size}
              circumference={circumference}
              segLen={seg.segLen}
              dashOffset={seg.dashOffset}
              color={seg.color}
              index={i}
            />
          ))}
        </Svg>
        <View style={[StyleSheet.absoluteFillObject, styles.center]}>
          {total > 0 ? (
            <>
              <Text style={styles.centerValue}>{total}</Text>
              <Text style={typography.meta}>{totalLabel}</Text>
            </>
          ) : (
            <Text style={[typography.meta, styles.emptyCenter]}>No entries yet</Text>
          )}
        </View>
      </View>

      {segments.length > 0 && (
        <View style={styles.legend}>
          {[...segments]
            .sort((a, b) => b.value - a.value)
            .map((seg) => (
              <View key={seg.key} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                <Text style={[typography.body, styles.legendLabel]}>{seg.label}</Text>
                <Text style={typography.meta}>{Math.round((seg.value / total) * 100)}%</Text>
                <Text style={styles.legendValue}>{seg.value} kcal</Text>
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.primary,
  },
  emptyCenter: {
    textTransform: 'none',
    letterSpacing: 0,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  legend: {
    marginTop: spacing.lg,
    alignSelf: 'stretch',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
  },
  legendValue: {
    ...typography.meta,
    color: colors.textHeading,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
    minWidth: 68,
    textAlign: 'right',
  },
});

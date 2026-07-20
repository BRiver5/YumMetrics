import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Rect, Stop } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, spacing, typography } from '../theme';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export interface BarChartPoint {
  label: string;
  value: number;
  isToday?: boolean;
  dateLabel: string;
}

interface Props {
  data: BarChartPoint[];
  height?: number;
}

const CHART_HEIGHT_INNER = 150;
const BAR_WIDTH = 22;
const AXIS_LABEL_WIDTH = 34;

function Bar({ x, barWidth, maxHeight, targetHeight, index, color }: {
  x: number;
  barWidth: number;
  maxHeight: number;
  targetHeight: number;
  index: number;
  color: string;
}) {
  const h = useSharedValue(0);

  useEffect(() => {
    h.value = 0;
    h.value = withDelay(index * 45, withTiming(targetHeight, { duration: 480, easing: motion.easeOut }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetHeight]);

  const animatedProps = useAnimatedProps(() => ({
    height: h.value,
    y: maxHeight - h.value,
  }));

  return (
    <AnimatedRect
      x={x}
      width={barWidth}
      rx={barWidth / 2}
      fill={color}
      animatedProps={animatedProps}
    />
  );
}

export function BarChart({ data, height = CHART_HEIGHT_INNER }: Props) {
  const [chartWidth, setChartWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const maxValue = Math.max(1, ...data.map((d) => d.value));
  const niceMax = Math.max(100, Math.ceil(maxValue / 100) * 100);
  const average = data.reduce((sum, d) => sum + d.value, 0) / (data.length || 1);
  const hasData = data.some((d) => d.value > 0);

  const onLayout = (e: LayoutChangeEvent) => setChartWidth(e.nativeEvent.layout.width);

  const gap = data.length > 1 ? (chartWidth - BAR_WIDTH * data.length) / (data.length - 1) : 0;
  const avgY = height - (average / niceMax) * height;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <View>
      <View style={styles.row}>
        <View style={{ width: AXIS_LABEL_WIDTH, height }}>
          {ticks.map((t) => (
            <Text key={t} style={[typography.meta, styles.axisLabel, { top: height * (1 - t) - 7 }]}>
              {Math.round(niceMax * t)}
            </Text>
          ))}
        </View>
        <View style={{ flex: 1 }} onLayout={onLayout}>
          {chartWidth > 0 && (
            <Svg width={chartWidth} height={height}>
              <Defs>
                <LinearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.primary} stopOpacity={1} />
                  <Stop offset="1" stopColor={colors.primary} stopOpacity={0.65} />
                </LinearGradient>
              </Defs>
              {ticks.map((t) => (
                <Line
                  key={t}
                  x1={0}
                  x2={chartWidth}
                  y1={height * (1 - t)}
                  y2={height * (1 - t)}
                  stroke={colors.border}
                  strokeWidth={1}
                />
              ))}
              {hasData && (
                <Line
                  x1={0}
                  x2={chartWidth}
                  y1={avgY}
                  y2={avgY}
                  stroke={colors.textMuted}
                  strokeWidth={1.5}
                  strokeDasharray="4,5"
                />
              )}
              {data.map((d, i) => {
                const x = i * (BAR_WIDTH + gap);
                const targetHeight = Math.max(3, (d.value / niceMax) * height);
                return (
                  <React.Fragment key={d.label + i}>
                    <Bar
                      x={x}
                      barWidth={BAR_WIDTH}
                      maxHeight={height}
                      targetHeight={targetHeight}
                      index={i}
                      color={d.isToday ? colors.primary : 'url(#barFill)'}
                    />
                    <Rect
                      x={x - gap / 2}
                      y={0}
                      width={BAR_WIDTH + gap}
                      height={height}
                      fill="transparent"
                      onPress={() => setActiveIndex(activeIndex === i ? null : i)}
                    />
                  </React.Fragment>
                );
              })}
            </Svg>
          )}
          {activeIndex != null && data[activeIndex] && (
            <View
              style={[
                styles.tooltip,
                { left: Math.min(Math.max(0, activeIndex * (BAR_WIDTH + gap) - 20), Math.max(0, chartWidth - 110)) },
              ]}
            >
              <Text style={styles.tooltipDate}>{data[activeIndex].dateLabel}</Text>
              <Text style={styles.tooltipValue}>{data[activeIndex].value} kcal</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.labelsRow}>
        <View style={{ width: AXIS_LABEL_WIDTH }} />
        <View style={[styles.labelsInner, { gap }]}>
          {data.map((d, i) => (
            <Pressable key={d.label + i} onPress={() => setActiveIndex(activeIndex === i ? null : i)} style={{ width: BAR_WIDTH }}>
              <Text style={[typography.meta, styles.dayLabel, d.isToday && styles.dayLabelToday]} numberOfLines={1}>
                {d.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      {!hasData && <Text style={[typography.meta, styles.emptyHint]}>No entries yet this week</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  axisLabel: {
    position: 'absolute',
    left: 0,
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  labelsInner: {
    flex: 1,
    flexDirection: 'row',
  },
  dayLabel: {
    textAlign: 'center',
    textTransform: 'none',
    letterSpacing: 0,
  },
  dayLabelToday: {
    color: colors.primary,
    fontWeight: '700',
  },
  tooltip: {
    position: 'absolute',
    top: 4,
    backgroundColor: colors.textHeading,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    minWidth: 90,
  },
  tooltipDate: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  tooltipValue: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyHint: {
    textAlign: 'center',
    marginTop: spacing.sm,
    textTransform: 'none',
    letterSpacing: 0,
  },
});

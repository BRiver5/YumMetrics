import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays, ChartPie, ListChecks, Plus, X } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '../../src/theme';
import { BarChart, Card, DateChip, DonutChart, FoodLogRow, PillButton, SectionHeader } from '../../src/components';
import { AnimatedPressable } from '../../src/components/AnimatedPressable';
import {
  useCreateFoodLog,
  useDayLogs,
  useDeleteFoodLog,
  useTodaySummary,
  useUpdateFoodLog,
  useWeeklySummary,
} from '../../src/api/foodLogs';
import type { FoodLogEntry, MealType } from '../../src/types';

const SUB_TABS = [
  { key: 'today', label: 'Today' },
  { key: 'history', label: 'History' },
  { key: 'charts', label: 'Charts' },
] as const;

type SubTab = (typeof SUB_TABS)[number]['key'];

const MEAL_TYPES: { key: MealType; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
];

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function buildRecentDates(count: number): Date[] {
  const dates: Date[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d);
  }
  return dates;
}

export default function TrackScreen() {
  const { openAdd } = useLocalSearchParams<{ openAdd?: string }>();
  const insets = useSafeAreaInsets();

  const [tab, setTab] = useState<SubTab>('today');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<FoodLogEntry | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => toIsoDate(new Date()));

  const todayIso = toIsoDate(new Date());
  const recentDates = useMemo(() => buildRecentDates(14), []);

  const todaySummary = useTodaySummary();
  const todayLogs = useDayLogs();
  const historyLogs = useDayLogs(selectedDate !== todayIso ? selectedDate : undefined);
  const weekly = useWeeklySummary();

  const createFoodLog = useCreateFoodLog();
  const updateFoodLog = useUpdateFoodLog();
  const deleteFoodLog = useDeleteFoodLog();

  useEffect(() => {
    if (openAdd === '1') {
      setTab('today');
      setEditingEntry(null);
      setModalVisible(true);
    }
  }, [openAdd]);

  const weeklyBars = (weekly.data?.days ?? []).map((d) => {
    const date = new Date(d.date + 'T00:00:00');
    return {
      label: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2),
      dateLabel: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: d.total_calories,
      isToday: d.date === todayIso,
    };
  });

  const donutSlices = [
    { key: 'breakfast', label: 'Breakfast', value: todaySummary.data?.by_meal.breakfast ?? 0, color: colors.mealBreakfast },
    { key: 'lunch', label: 'Lunch', value: todaySummary.data?.by_meal.lunch ?? 0, color: colors.mealLunch },
    { key: 'dinner', label: 'Dinner', value: todaySummary.data?.by_meal.dinner ?? 0, color: colors.mealDinner },
    { key: 'snack', label: 'Snack', value: todaySummary.data?.by_meal.snack ?? 0, color: colors.mealSnack },
  ];

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={typography.h1}>Track</Text>
        {tab === 'today' && (
          <AnimatedPressable
            style={styles.addButton}
            scaleTo={0.9}
            onPress={() => {
              setEditingEntry(null);
              setModalVisible(true);
            }}
          >
            <Plus size={20} color={colors.textOnPrimary} strokeWidth={2.5} />
          </AnimatedPressable>
        )}
      </View>

      <View style={styles.tabBar}>
        {SUB_TABS.map((t) => (
          <AnimatedPressable
            key={t.key}
            onPress={() => setTab(t.key)}
            scaleTo={0.97}
            style={[styles.tabChip, tab === t.key && styles.tabChipActive]}
          >
            <Text style={[typography.button, styles.tabChipText, tab === t.key && styles.tabChipTextActive]}>
              {t.label}
            </Text>
          </AnimatedPressable>
        ))}
      </View>

      {tab === 'today' && (
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInDown.duration(320)}>
            <Card style={styles.totalCard}>
              <Text style={typography.eyebrow}>Today's total</Text>
              <Text style={styles.totalValue}>{todaySummary.data?.total_calories ?? 0} kcal</Text>
            </Card>
          </Animated.View>

          <SectionHeader icon={ListChecks} label="Entries" title="Logged food" />
          <Card noPadding style={{ paddingHorizontal: spacing.lg }}>
            {(todayLogs.data?.entries.length ?? 0) === 0 ? (
              <Text style={[typography.body, styles.emptyText]}>No food logged yet today.</Text>
            ) : (
              todayLogs.data?.entries.map((entry, i) => (
                <View key={entry.id} style={i > 0 ? styles.rowDivider : undefined}>
                  <FoodLogRow
                    entry={entry}
                    onEdit={() => {
                      setEditingEntry(entry);
                      setModalVisible(true);
                    }}
                    onDelete={() => deleteFoodLog.mutate(entry.id)}
                  />
                </View>
              ))
            )}
          </Card>
        </ScrollView>
      )}

      {tab === 'history' && (
        <View style={{ flex: 1 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
          >
            {recentDates.map((d) => {
              const iso = toIsoDate(d);
              return (
                <DateChip
                  key={iso}
                  weekday={d.toLocaleDateString(undefined, { weekday: 'short' })}
                  day={String(d.getDate())}
                  active={iso === selectedDate}
                  onPress={() => setSelectedDate(iso)}
                />
              );
            })}
          </ScrollView>

          <ScrollView contentContainerStyle={styles.content}>
            <Animated.View entering={FadeInDown.duration(320)}>
              <Card style={styles.totalCard}>
                <Text style={typography.meta}>
                  {new Date(selectedDate + 'T00:00:00').toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
                <Text style={styles.totalValue}>{historyLogs.data?.total_calories ?? 0} kcal</Text>
              </Card>
            </Animated.View>

            <Card noPadding style={{ paddingHorizontal: spacing.lg }}>
              {(historyLogs.data?.entries.length ?? 0) === 0 ? (
                <Text style={[typography.body, styles.emptyText]}>No entries logged for this day.</Text>
              ) : (
                historyLogs.data?.entries.map((entry, i) => (
                  <View key={entry.id} style={i > 0 ? styles.rowDivider : undefined}>
                    <FoodLogRow entry={entry} />
                  </View>
                ))
              )}
            </Card>
          </ScrollView>
        </View>
      )}

      {tab === 'charts' && (
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInDown.duration(320)}>
            <Card>
              <SectionHeader icon={CalendarDays} label="Last 7 days" title="Weekly calorie trend" />
              <BarChart data={weeklyBars} />
            </Card>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(320).delay(80)}>
            <Card style={{ marginTop: spacing.lg }}>
              <SectionHeader
                icon={ChartPie}
                label={new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                title="Today by meal"
              />
              <DonutChart slices={donutSlices} totalLabel="kcal" />
            </Card>
          </Animated.View>
        </ScrollView>
      )}

      <AddFoodModal
        visible={modalVisible}
        entry={editingEntry}
        onClose={() => setModalVisible(false)}
        onSubmit={(payload) => {
          if (editingEntry) {
            updateFoodLog.mutate({ id: editingEntry.id, ...payload });
          } else {
            createFoodLog.mutate(payload);
          }
          setModalVisible(false);
        }}
      />
    </View>
  );
}

function AddFoodModal({
  visible,
  entry,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  entry: FoodLogEntry | null;
  onClose: () => void;
  onSubmit: (payload: { food_name: string; meal_type: MealType; calories: number }) => void;
}) {
  const [name, setName] = useState('');
  const [meal, setMeal] = useState<MealType>('lunch');
  const [calories, setCalories] = useState('');

  useEffect(() => {
    if (visible) {
      setName(entry?.food_name ?? '');
      setMeal(entry?.meal_type ?? 'lunch');
      setCalories(entry ? String(entry.calories) : '');
    }
  }, [visible, entry]);

  const canSubmit = name.trim().length > 0 && Number(calories) > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={typography.h2}>{entry ? 'Edit entry' : 'Add food'}</Text>
            <AnimatedPressable onPress={onClose} scaleTo={0.9} style={styles.modalClose}>
              <X size={18} color={colors.textMuted} strokeWidth={2.25} />
            </AnimatedPressable>
          </View>

          <Text style={typography.eyebrow}>Food name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Grilled chicken"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <Text style={[typography.eyebrow, { marginTop: spacing.lg }]}>Meal</Text>
          <View style={styles.mealRow}>
            {MEAL_TYPES.map((m) => (
              <PillButton
                key={m.key}
                label={m.label}
                size="sm"
                variant={meal === m.key ? 'toggled' : 'secondary'}
                onPress={() => setMeal(m.key)}
                style={{ flexGrow: 1 }}
              />
            ))}
          </View>

          <Text style={[typography.eyebrow, { marginTop: spacing.lg }]}>Calories</Text>
          <TextInput
            value={calories}
            onChangeText={(v) => setCalories(v.replace(/[^0-9]/g, ''))}
            placeholder="0"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            style={styles.input}
          />

          <PillButton
            label={entry ? 'Save changes' : 'Add Food'}
            variant="primary"
            fullWidth
            disabled={!canSubmit}
            style={{ marginTop: spacing.xl }}
            onPress={() => onSubmit({ food_name: name.trim(), meal_type: meal, calories: Number(calories) })}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surfaceSunken,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  tabChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  tabChipActive: {
    backgroundColor: colors.primary,
  },
  tabChipText: {
    color: colors.textMuted,
  },
  tabChipTextActive: {
    color: colors.textOnPrimary,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  totalCard: {
    alignItems: 'center',
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 4,
  },
  emptyText: {
    color: colors.textMuted,
    paddingVertical: spacing.lg,
    textAlign: 'center',
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(28,28,26,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceMuted,
  },
  mealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});

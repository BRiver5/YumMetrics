import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '../../../src/theme';
import { Card, PillButton } from '../../../src/components';
import { AnimatedPressable } from '../../../src/components/AnimatedPressable';
import { useCreateRecipe } from '../../../src/api/recipes';

const EMOJI_CHOICES = ['🍽️', '🥗', '🍲', '🍰', '🥪', '🍜', '🍛', '🥘', '🍳', '🥣'];

interface StepDraft {
  text: string;
  timerMinutes: string;
}

export default function NewRecipeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const createRecipe = useCreateRecipe();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);
  const [ingredients, setIngredients] = useState(['', '']);
  const [steps, setSteps] = useState<StepDraft[]>([
    { text: '', timerMinutes: '' },
    { text: '', timerMinutes: '' },
  ]);
  const [error, setError] = useState<string | null>(null);

  const updateIngredient = (i: number, value: string) => {
    setIngredients((prev) => prev.map((v, idx) => (idx === i ? value : v)));
  };
  const updateStep = (i: number, patch: Partial<StepDraft>) => {
    setSteps((prev) => prev.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  };

  const canSubmit = name.trim().length > 0;

  const onSubmit = () => {
    const cleanIngredients = ingredients.map((v) => v.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => ({ ...s, text: s.text.trim() })).filter((s) => s.text.length > 0);

    if (!name.trim() || cleanIngredients.length === 0 || cleanSteps.length === 0) {
      setError('Add a name, at least one ingredient, and at least one step.');
      return;
    }
    setError(null);

    createRecipe.mutate(
      {
        name: name.trim(),
        emoji,
        ingredients: cleanIngredients.map((text) => ({ text })),
        steps: cleanSteps.map((s) => ({
          text: s.text,
          timer_seconds: s.timerMinutes.trim() ? Math.round(Number(s.timerMinutes) * 60) : null,
        })),
      },
      { onSuccess: (recipe) => router.replace({ pathname: '/(tabs)/recipes/[id]', params: { id: String(recipe.id) } }) }
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <AnimatedPressable onPress={() => router.back()} scaleTo={0.9} style={styles.backButton}>
          <ArrowLeft size={20} color={colors.textHeading} strokeWidth={2.25} />
        </AnimatedPressable>
        <Text style={typography.h2}>New Recipe</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <Card>
          <Text style={typography.eyebrow}>Icon</Text>
          <View style={styles.emojiRow}>
            {EMOJI_CHOICES.map((e) => (
              <AnimatedPressable
                key={e}
                onPress={() => setEmoji(e)}
                scaleTo={0.9}
                style={[styles.emojiChip, emoji === e && styles.emojiChipActive]}
              >
                <Text style={styles.emojiChipText}>{e}</Text>
              </AnimatedPressable>
            ))}
          </View>

          <Text style={[typography.eyebrow, { marginTop: spacing.lg }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Sunday Pancakes"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.sectionHeaderRow}>
            <Text style={typography.eyebrow}>Ingredients</Text>
            <AnimatedPressable onPress={() => setIngredients((prev) => [...prev, ''])} scaleTo={0.9}>
              <Plus size={18} color={colors.primary} strokeWidth={2.5} />
            </AnimatedPressable>
          </View>
          {ingredients.map((value, i) => (
            <View key={i} style={styles.listRow}>
              <TextInput
                value={value}
                onChangeText={(v) => updateIngredient(i, v)}
                placeholder={`Ingredient ${i + 1}`}
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              {ingredients.length > 1 && (
                <AnimatedPressable
                  onPress={() => setIngredients((prev) => prev.filter((_, idx) => idx !== i))}
                  scaleTo={0.9}
                  style={styles.removeButton}
                >
                  <Trash2 size={15} color={colors.danger} strokeWidth={2.25} />
                </AnimatedPressable>
              )}
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.sectionHeaderRow}>
            <Text style={typography.eyebrow}>Steps</Text>
            <AnimatedPressable
              onPress={() => setSteps((prev) => [...prev, { text: '', timerMinutes: '' }])}
              scaleTo={0.9}
            >
              <Plus size={18} color={colors.primary} strokeWidth={2.5} />
            </AnimatedPressable>
          </View>
          {steps.map((step, i) => (
            <View key={i} style={styles.stepBlock}>
              <View style={styles.listRow}>
                <TextInput
                  value={step.text}
                  onChangeText={(v) => updateStep(i, { text: v })}
                  placeholder={`Step ${i + 1}`}
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { flex: 1 }]}
                  multiline
                />
                {steps.length > 1 && (
                  <AnimatedPressable
                    onPress={() => setSteps((prev) => prev.filter((_, idx) => idx !== i))}
                    scaleTo={0.9}
                    style={styles.removeButton}
                  >
                    <Trash2 size={15} color={colors.danger} strokeWidth={2.25} />
                  </AnimatedPressable>
                )}
              </View>
              <View style={styles.timerRow}>
                <Text style={typography.meta}>Optional timer (minutes)</Text>
                <TextInput
                  value={step.timerMinutes}
                  onChangeText={(v) => updateStep(i, { timerMinutes: v.replace(/[^0-9]/g, '') })}
                  placeholder="—"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  style={styles.timerInput}
                />
              </View>
            </View>
          ))}
        </Card>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PillButton
          label={createRecipe.isPending ? 'Saving…' : 'Create Recipe'}
          variant="primary"
          fullWidth
          disabled={!canSubmit || createRecipe.isPending}
          onPress={onSubmit}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  emojiChip: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChipActive: {
    backgroundColor: colors.primaryTint,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  emojiChipText: {
    fontSize: 20,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  removeButton: {
    marginTop: spacing.sm,
    padding: 6,
  },
  stepBlock: {
    marginTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  timerInput: {
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.surfaceMuted,
    width: 64,
    textAlign: 'center',
  },
  error: {
    ...typography.meta,
    color: colors.danger,
    textTransform: 'none',
    letterSpacing: 0,
    marginTop: spacing.md,
  },
});

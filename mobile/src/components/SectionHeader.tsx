import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors, spacing, typography } from '../theme';

interface Props {
  icon: LucideIcon;
  label: string;
  title?: string;
  right?: React.ReactNode;
}

export function SectionHeader({ icon: Icon, label, title, right }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Icon size={14} color={colors.primary} strokeWidth={2.5} />
        </View>
        <View>
          <Text style={typography.eyebrow}>{label}</Text>
          {title ? <Text style={[typography.h2, styles.title]}>{title}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 2,
  },
});

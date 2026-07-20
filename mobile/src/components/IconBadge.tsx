import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors } from '../theme';

interface Props {
  icon: LucideIcon;
  size?: number;
  tone?: 'tint' | 'solid';
}

export function IconBadge({ icon: Icon, size = 40, tone = 'tint' }: Props) {
  const isSolid = tone === 'solid';
  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: isSolid ? colors.primary : colors.primaryTint,
        },
      ]}
    >
      <Icon size={size * 0.5} color={isSolid ? colors.textOnPrimary : colors.primary} strokeWidth={2.25} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import { Stack } from 'expo-router';

import { colors } from '../../../src/theme';

export default function BrewLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}

import { Tabs } from 'expo-router';
import { Home, BookOpen, Coffee } from 'lucide-react-native';
// Deep-imported (bypasses the aggregate barrel file) and picked as an icon
// name Lucide has never renamed/aliased — the barrel-exported chart icon
// names went through a rename migration and rendered as a broken/placeholder
// glyph on this pinned package version.
import TrendingUp from 'lucide-react-native/icons/trending-up';

import { colors, typography } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} strokeWidth={2.25} />,
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Recipes',
          tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} strokeWidth={2.25} />,
        }}
      />
      <Tabs.Screen
        name="brew"
        options={{
          title: 'Brew',
          tabBarIcon: ({ color, size }) => <Coffee color={color} size={size} strokeWidth={2.25} />,
        }}
      />
      <Tabs.Screen
        name="track"
        options={{
          title: 'Track',
          tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} strokeWidth={2.25} />,
        }}
      />
    </Tabs>
  );
}

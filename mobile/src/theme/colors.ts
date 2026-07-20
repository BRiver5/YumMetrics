export const colors = {
  background: '#F4F4EF',
  surface: '#FFFFFF',
  surfaceMuted: '#FBFBF7',
  surfaceSunken: '#EFEFE8',

  primary: '#2E5E45',
  primaryPressed: '#24503A',
  primaryTint: '#E4EEE7',
  primaryTintStrong: '#CFE3D6',

  border: '#E7E7E0',
  borderStrong: '#D8D8CE',

  textHeading: '#1C1C1A',
  textBody: '#3A3A35',
  textMuted: '#6B6F6A',
  textOnPrimary: '#FFFFFF',

  danger: '#B3462C',
  dangerTint: '#F5E3DE',

  // Categorical palette for meal types (donut chart / legends).
  // Validated with the dataviz skill's contrast/CVD checker — deliberately
  // avoids brand green so a legend dot is never mistaken for the primary/action color.
  mealBreakfast: '#2A78D6',
  mealLunch: '#E87BA4',
  mealDinner: '#4A3AA7',
  mealSnack: '#EDA100',
} as const;

export const mealColor: Record<string, string> = {
  breakfast: colors.mealBreakfast,
  lunch: colors.mealLunch,
  dinner: colors.mealDinner,
  snack: colors.mealSnack,
};

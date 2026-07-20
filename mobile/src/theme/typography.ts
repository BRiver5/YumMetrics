import { colors } from './colors';

export const typography = {
  display: { fontSize: 34, fontWeight: '700' as const, color: colors.textHeading },
  h1: { fontSize: 24, fontWeight: '700' as const, color: colors.textHeading },
  h2: { fontSize: 19, fontWeight: '700' as const, color: colors.textHeading },
  cardTitle: { fontSize: 16, fontWeight: '600' as const, color: colors.textHeading },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.textBody },
  meta: { fontSize: 13, fontWeight: '500' as const, color: colors.textMuted },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: colors.textMuted,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
  button: { fontSize: 15, fontWeight: '700' as const },
};

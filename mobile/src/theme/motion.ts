import { Easing } from 'react-native-reanimated';

// Hard rule: this app never uses spring/bounce physics (withSpring, .springify(),
// Easing.bounce, Easing.elastic). Every animation is timing-based so motion always
// settles smoothly and predictably instead of overshooting.
export const motion = {
  quick: 120,
  base: 220,
  slow: 380,
  ring: 250,
  easeOut: Easing.out(Easing.cubic),
  easeInOut: Easing.inOut(Easing.cubic),
  linear: Easing.linear,
} as const;

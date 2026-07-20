import { create } from 'zustand';

export interface ActiveBrewTimer {
  presetId: number;
  drinkName: string;
  emoji: string;
  totalSeconds: number;
  endAt: number; // Date.now()-based ms timestamp
  status: 'running' | 'paused';
  remainingAtPause?: number;
}

interface TimerState {
  activeBrew: ActiveBrewTimer | null;
  setActiveBrew: (timer: ActiveBrewTimer | null) => void;
}

// Keeps the running brew timer's state alive across tab navigation, since the
// Brew stack screen can be remounted when the user hops to another tab and back.
export const useTimerStore = create<TimerState>((set) => ({
  activeBrew: null,
  setActiveBrew: (timer) => set({ activeBrew: timer }),
}));

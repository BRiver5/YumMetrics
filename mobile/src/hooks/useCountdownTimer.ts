import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '../theme';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

interface Options {
  onComplete?: () => void;
}

export function useCountdownTimer(initialSeconds: number, options: Options = {}) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const progress = useSharedValue(0);

  const endAtRef = useRef<number | null>(null);
  const remainingAtPauseRef = useRef(initialSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(options.onComplete);
  onCompleteRef.current = options.onComplete;

  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    if (endAtRef.current == null) return;
    const secondsLeft = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
    setRemaining(secondsLeft);
    progress.value = withTiming(1 - secondsLeft / totalSeconds, {
      duration: 300,
      easing: motion.linear,
    });
    if (secondsLeft <= 0) {
      clearTick();
      setStatus('completed');
      onCompleteRef.current?.();
    }
  }, [clearTick, progress, totalSeconds]);

  const start = useCallback(() => {
    const base = status === 'paused' ? remainingAtPauseRef.current : totalSeconds;
    endAtRef.current = Date.now() + base * 1000;
    setStatus('running');
    clearTick();
    intervalRef.current = setInterval(tick, 250);
  }, [clearTick, status, tick, totalSeconds]);

  const pause = useCallback(() => {
    if (endAtRef.current != null) {
      remainingAtPauseRef.current = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
    }
    clearTick();
    setStatus('paused');
  }, [clearTick]);

  const reset = useCallback(
    (seconds?: number) => {
      clearTick();
      const next = seconds ?? totalSeconds;
      endAtRef.current = null;
      remainingAtPauseRef.current = next;
      setTotalSeconds(next);
      setRemaining(next);
      setStatus('idle');
      progress.value = withTiming(0, { duration: motion.base, easing: motion.easeOut });
    },
    [clearTick, progress, totalSeconds]
  );

  const adjustTotal = useCallback(
    (deltaSeconds: number, min = 5, max = 86400) => {
      if (status !== 'idle') return;
      setTotalSeconds((prev) => {
        const next = Math.min(max, Math.max(min, prev + deltaSeconds));
        setRemaining(next);
        remainingAtPauseRef.current = next;
        return next;
      });
    },
    [status]
  );

  useEffect(() => clearTick, [clearTick]);

  return {
    remaining,
    totalSeconds,
    status,
    progress,
    start,
    pause,
    reset,
    adjustTotal,
    endAt: endAtRef,
  };
}

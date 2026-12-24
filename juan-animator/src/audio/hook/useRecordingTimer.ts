import { useCallback, useRef } from "react";

interface UseRecordingTimerReturn {
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  resetTimer: () => void;
}

export const useRecordingTimer = (
  onDurationChange: (duration: number) => void,
): UseRecordingTimerReturn => {
  const startTimeRef = useRef<number>(0);
  const pauseStartRef = useRef<number>(0);
  const totalPausedTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const updateDuration = useCallback(() => {
    const elapsed =
      Date.now() - startTimeRef.current - totalPausedTimeRef.current;

    onDurationChange(Math.max(0, elapsed));
  }, [onDurationChange]);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    pauseStartRef.current = 0;
    totalPausedTimeRef.current = 0;

    timerRef.current = window.setInterval(updateDuration, 100);
  }, [updateDuration]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    pauseStartRef.current = Date.now();
  }, []);

  const resumeTimer = useCallback(() => {
    if (pauseStartRef.current > 0) {
      totalPausedTimeRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
    }

    timerRef.current = window.setInterval(updateDuration, 100);
  }, [updateDuration]);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetTimer = useCallback(() => {
    stopTimer();

    startTimeRef.current = 0;
    pauseStartRef.current = 0;
    totalPausedTimeRef.current = 0;

    onDurationChange(0);
  }, [stopTimer, onDurationChange]);

  return {
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    resetTimer,
  };
};

import { useMemo, useEffect, useState, useRef } from "react";
import type { PoseName } from "../../extras/poses";
import { detectGesture } from "../utils/detectGesture";
import { detectGreeting } from "../utils/detectGreeting";
import { detectPointing } from "../utils/detectPointing";
import { detectArmsCrossed } from "../utils/detectArmsCrossed";
import { detectRaisedEyebrows } from "../utils/detectRaisedEyebrows";

interface UseAutomaticGestureProps {
  dialogue: string;
  wordIndex: number;
  isTalking: boolean;
}

export const useAutomaticGesture = ({
  dialogue,
  wordIndex,
  isTalking,
}: UseAutomaticGestureProps): PoseName => {
  const [greetingActive, setGreetingActive] = useState(false);
  const greetingWasActive = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const greetingGesture = detectGreeting(dialogue, wordIndex);
  const armsCrossedGesture = detectArmsCrossed(dialogue, wordIndex);
  const [armsCrossedActive, setArmsCrossedActive] = useState(false);
  const armsCrossedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cruzar los brazos lleva su tiempo: la pose se mantiene 1,5 s
  // después de la frase para que se vea completa antes de soltarla.
  useEffect(() => {
    if (!isTalking) {
      if (armsCrossedTimerRef.current) clearTimeout(armsCrossedTimerRef.current);
      armsCrossedTimerRef.current = null;
      setArmsCrossedActive(false);
      return;
    }
    if (armsCrossedGesture) {
      if (armsCrossedTimerRef.current) clearTimeout(armsCrossedTimerRef.current);
      armsCrossedTimerRef.current = null;
      setArmsCrossedActive(true);
    } else if (armsCrossedActive && !armsCrossedTimerRef.current) {
      armsCrossedTimerRef.current = setTimeout(() => {
        setArmsCrossedActive(false);
        armsCrossedTimerRef.current = null;
      }, 1500);
    }
  }, [dialogue, wordIndex, isTalking, armsCrossedGesture, armsCrossedActive]);

  useEffect(() => {
    if (!isTalking) {
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = null;
      greetingWasActive.current = false;
      setGreetingActive(false);
      return;
    }

    if (greetingGesture) {
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = null;
      greetingWasActive.current = true;
      setGreetingActive(true);
    } else if (greetingWasActive.current && !timerRef.current) {
      timerRef.current = setTimeout(() => {
        setGreetingActive(false);
        greetingWasActive.current = false;
        timerRef.current = null;
      }, 1000);
    }

    return () => {
      // El temporizador debe sobrevivir al cambio de palabra.
    };
  }, [dialogue, wordIndex, isTalking, greetingGesture]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
  
  return useMemo(() => {
    if (!isTalking) return "idle";

    const detectedGesture = detectGesture(dialogue, wordIndex);
    if (detectedGesture) return detectedGesture;

    const pointingGesture = detectPointing(dialogue, wordIndex);
    if (pointingGesture) return pointingGesture;

    if (armsCrossedActive) return "armsCrossed";

    const raisedEyebrowsGesture = detectRaisedEyebrows(dialogue, wordIndex);
if (raisedEyebrowsGesture) return raisedEyebrowsGesture;

    if (greetingActive) return "wavingLeft";

    return "idle";
  }, [dialogue, wordIndex, isTalking, greetingActive, armsCrossedActive]);
};

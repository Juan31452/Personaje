
import { useMemo, useEffect, useState, useRef } from "react";
import type { PoseName } from "../../extras/poses";
import { detectGesture } from "../utils/detectGesture";
import { detectGreeting } from "../utils/detectGreeting";
import { detectPointing } from "../utils/detectPointing";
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

    const raisedEyebrowsGesture = detectRaisedEyebrows(dialogue, wordIndex);
if (raisedEyebrowsGesture) return raisedEyebrowsGesture;

    if (greetingActive) return "wavingLeft";

    return "idle";
  }, [dialogue, wordIndex, isTalking, greetingActive]);
};

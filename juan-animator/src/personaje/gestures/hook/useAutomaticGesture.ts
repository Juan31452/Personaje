
import { useMemo, useEffect, useState, useRef } from "react";
import type { PoseName } from "../../extras/poses";
import { detectGesture } from "../utils/detectGesture";
import { detectGreeting } from "../utils/detectGreeting";
import { detectPointing } from "../utils/detectPointing";
import { detectExplaining } from "../utils/detectExplaining";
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
  const pointingGesture = detectPointing(dialogue, wordIndex);
  const raisedEyebrowsGesture = detectRaisedEyebrows(dialogue, wordIndex);
  const explainingGesture = detectExplaining(dialogue, wordIndex);
  const [explainingActive, setExplainingActive] = useState(false);
  const explainingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pointingActive, setPointingActive] = useState(false);
  const [eyebrowsActive, setEyebrowsActive] = useState(false);
  const pointingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eyebrowsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // Señalar y levantar las cejas son gestos de una o dos palabras:
  // sin mantenerlos un segundo extra, el brazo no llega a verse.
  useEffect(() => {
    if (!isTalking) {
      if (pointingTimerRef.current) clearTimeout(pointingTimerRef.current);
      pointingTimerRef.current = null;
      setPointingActive(false);
      return;
    }
    if (pointingGesture) {
      if (pointingTimerRef.current) clearTimeout(pointingTimerRef.current);
      pointingTimerRef.current = null;
      setPointingActive(true);
    } else if (pointingActive && !pointingTimerRef.current) {
      pointingTimerRef.current = setTimeout(() => {
        setPointingActive(false);
        pointingTimerRef.current = null;
      }, 1000);
    }
  }, [dialogue, wordIndex, isTalking, pointingGesture, pointingActive]);

  useEffect(() => {
    if (!isTalking) {
      if (eyebrowsTimerRef.current) clearTimeout(eyebrowsTimerRef.current);
      eyebrowsTimerRef.current = null;
      setEyebrowsActive(false);
      return;
    }
    if (raisedEyebrowsGesture) {
      if (eyebrowsTimerRef.current) clearTimeout(eyebrowsTimerRef.current);
      eyebrowsTimerRef.current = null;
      setEyebrowsActive(true);
    } else if (eyebrowsActive && !eyebrowsTimerRef.current) {
      eyebrowsTimerRef.current = setTimeout(() => {
        setEyebrowsActive(false);
        eyebrowsTimerRef.current = null;
      }, 1000);
    }
  }, [dialogue, wordIndex, isTalking, raisedEyebrowsGesture, eyebrowsActive]);

  // Explicar necesita tiempo para que las manos avancen y retrocedan:
  // la pose se mantiene 2 s después de la frase que la dispara.
  useEffect(() => {
    if (!isTalking) {
      if (explainingTimerRef.current) clearTimeout(explainingTimerRef.current);
      explainingTimerRef.current = null;
      setExplainingActive(false);
      return;
    }
    if (explainingGesture) {
      if (explainingTimerRef.current) clearTimeout(explainingTimerRef.current);
      explainingTimerRef.current = null;
      setExplainingActive(true);
    } else if (explainingActive && !explainingTimerRef.current) {
      explainingTimerRef.current = setTimeout(() => {
        setExplainingActive(false);
        explainingTimerRef.current = null;
      }, 2000);
    }
  }, [dialogue, wordIndex, isTalking, explainingGesture, explainingActive]);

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

    if (pointingActive) return "pointing";

    if (explainingActive) return "explaining";

    if (armsCrossedActive) return "armsCrossed";

    if (eyebrowsActive) return "raisedEyebrows";

    if (greetingActive) return "wavingLeft";

    return "idle";
  }, [dialogue, wordIndex, isTalking, greetingActive, armsCrossedActive, pointingActive, eyebrowsActive, explainingActive]);
};

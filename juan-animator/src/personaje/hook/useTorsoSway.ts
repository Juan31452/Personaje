import { useEffect, useState } from "react";

/**
 * Balanceo suave del torso: inclinación lenta de un lado a otro,
 * como quien está de pie hablando. Devuelve grados de rotación
 * para sumar al torsoTilt de la pose.
 */
const AMPLITUDE_DEG = 1.6; // inclinación máxima a cada lado
const PERIOD_MS = 4200; // un ciclo completo de ida y vuelta

export const useTorsoSway = () => {
  const [tilt, setTilt] = useState(0);

  useEffect(() => {
    let animationFrame = 0;
    let startTime: number | null = null;

    const animate = (time: number) => {
      if (startTime === null) startTime = time;
      const phase = ((time - startTime) / PERIOD_MS) * Math.PI * 2;
      setTilt(Math.sin(phase) * AMPLITUDE_DEG);
      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  return tilt;
};

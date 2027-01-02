import { useState, useEffect, useRef } from "react";
import { POSES, type PoseName, type Pose } from "../extras/poses";
import { fetchPosesFromApi } from "../extras/posesApi";

interface UseGestureOptions {
  pose?: PoseName;
  custom?: Partial<Pose>;
  transitionDuration?: number;
  active?: boolean;
}

export const GESTURE_TRANSITION_DURATION = 800; // Duración por defecto para llegar al gesto (ms)
const EMPTY_CUSTOM: Partial<Pose> = {};

/**
 * Hook que aplica un gesto con animación suave y cadena cinemática natural.
 */
export const useGesture = ({
  pose = "idle",
  custom = EMPTY_CUSTOM,
  transitionDuration = GESTURE_TRANSITION_DURATION,
  active = true,
}: UseGestureOptions = {}) => {
  const [poses, setPoses] = useState<Record<PoseName, Pose>>(POSES);
  const [currentPose, setCurrentPose] = useState<Pose>(POSES.idle);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const currentPoseRef = useRef<Pose>(POSES.idle);

  // Al arrancar intenta leer las poses del backend; si no responde,
  // se queda con las locales de poses.ts sin bloquear la animación.
  useEffect(() => {
    let cancelled = false;
    fetchPosesFromApi().then((apiPoses) => {
      if (!cancelled && apiPoses) setPoses(apiPoses);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!active) {
      currentPoseRef.current = POSES.idle;
      setCurrentPose(POSES.idle);
      return;
    }

    const base: Pose = poses[pose] || poses.idle;
    const target: Pose = {
      leftArmAngle: custom.leftArmAngle ?? base.leftArmAngle,
      rightArmAngle: custom.rightArmAngle ?? base.rightArmAngle,
      leftForearmAngle: custom.leftForearmAngle ?? base.leftForearmAngle,
      rightForearmAngle: custom.rightForearmAngle ?? base.rightForearmAngle,
      leftHandAngle: custom.leftHandAngle ?? base.leftHandAngle,
      rightHandAngle: custom.rightHandAngle ?? base.rightHandAngle,
      headTilt: custom.headTilt ?? base.headTilt,
      eyebrowRaise: custom.eyebrowRaise ?? base.eyebrowRaise ?? 0,
      handScale: custom.handScale ?? base.handScale ?? 1,
      handOffsetX: custom.handOffsetX ?? base.handOffsetX ?? 0,
      handOffsetY: custom.handOffsetY ?? base.handOffsetY ?? 0,
      smileAmount: custom.smileAmount ?? base.smileAmount ?? 0,
      mouthOpen: custom.mouthOpen ?? base.mouthOpen ?? 0,
      torsoTilt: custom.torsoTilt ?? base.torsoTilt ?? 0,
    };

    const start = { ...currentPoseRef.current };
    startTimeRef.current = null;

    if (transitionDuration <= 0) {
      currentPoseRef.current = target;
      setCurrentPose(target);
      return;
    }

    const easeInOutCubic = (t: number): number => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const lerp = (a: number, b: number, t: number): number => {
      return a + (b - a) * t;
    };

    // 🌟 NUEVO: Función para desfasar (stagger) el progreso de articulaciones
    // delay: 0 = empieza inmediatamente, 0.2 = empieza cuando la animación va al 20%
    const getStaggeredProgress = (progress: number, delay: number): number => {
      if (progress <= delay) return 0;
      // Re-escalar el progreso restante para que termine en 1
      return (progress - delay) / (1 - delay);
    };

    // ... (dentro de la función animate del hook useGesture)

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / transitionDuration, 1);
      
      // Brazo, antebrazo, mano y cabeza con desfase sutil para llegar rápido al gesto
      const pArm = easeInOutCubic(getStaggeredProgress(progress, 0));
      const pForearm = easeInOutCubic(getStaggeredProgress(progress, 0.1));
      const pHand = easeInOutCubic(getStaggeredProgress(progress, 0.25));
      const pHead = easeInOutCubic(getStaggeredProgress(progress, 0.05));
      
      const easedProgress = easeInOutCubic(progress);
      
      
      const interpolated: Pose = {
        leftArmAngle: lerp(start.leftArmAngle, target.leftArmAngle, pArm),
        rightArmAngle: lerp(start.rightArmAngle, target.rightArmAngle, pArm),
        leftForearmAngle: lerp(start.leftForearmAngle, target.leftForearmAngle, pForearm),
        rightForearmAngle: lerp(start.rightForearmAngle, target.rightForearmAngle, pForearm),
        
        // Ambas manos usan pHand: la muñeca llega la última, tras hombro y codo
        leftHandAngle: lerp(start.leftHandAngle, target.leftHandAngle, pHand),
        rightHandAngle: lerp(start.rightHandAngle, target.rightHandAngle, pHand),
        
        headTilt: lerp(start.headTilt, target.headTilt, pHead),
        eyebrowRaise: lerp(start.eyebrowRaise ?? 0, target.eyebrowRaise ?? 0, pHead),
        smileAmount: lerp(start.smileAmount ?? 0, target.smileAmount ?? 0, pHead),
        mouthOpen: lerp(start.mouthOpen ?? 0, target.mouthOpen ?? 0, pHead),
        handScale: lerp(start.handScale ?? 1, target.handScale ?? 1, pHand),
        handOffsetX: lerp(start.handOffsetX ?? 0, target.handOffsetX ?? 0, pHand),
        handOffsetY: lerp(start.handOffsetY ?? 0, target.handOffsetY ?? 0, pHand),
        torsoTilt: lerp(start.torsoTilt ?? 0, target.torsoTilt ?? 0, easedProgress),
      };

      // Al explicar, las manos no se quedan quietas: avanzan hacia la
      // cámara y retroceden con naturalidad, alternando una y otra.
      // El avance se nota en la escala de la mano (más grande = más cerca)
      // y en un balanceo suave de antebrazos y brazos.
      if (pose === "explaining") {
        const cycle = (elapsed % 1800) / 1800;
        const sway = Math.sin(cycle * Math.PI * 2) * progress;
        const forward = (sway + 1) / 2;
        interpolated.handScale =
          (interpolated.handScale ?? 1) + 0.18 * forward;
        interpolated.handOffsetY =
          (interpolated.handOffsetY ?? 0) - 4 * forward;
        interpolated.leftForearmAngle += 10 * sway;
        interpolated.rightForearmAngle -= 10 * sway;
        interpolated.leftArmAngle += 3 * sway;
        interpolated.rightArmAngle -= 3 * sway;
      }

      currentPoseRef.current = interpolated;
      setCurrentPose(interpolated);

      if (progress < 1 || pose === "explaining") {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [pose, poses, custom, transitionDuration, active]);

  return currentPose;
};
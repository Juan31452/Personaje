import type { CameraView } from "../types/cameratypes";

export const CAMERA_VIEWS: Record<string, CameraView> = {
  // 📷 Frontal (default)
  front: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 1,
    scaleY: 1,
    translateX: 0,
    translateY: 0,
  },

  // 📷 Personaje colocado a la izquierda, conservando vista frontal
  profileLeft: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 1,
    scaleY: 1,
    translateX: -140,
    translateY: 0,
  },

  // 📷 Personaje colocado a la derecha, conservando vista frontal
  profileRight: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 1,
    scaleY: 1,
    translateX: 140,
    translateY: 0,
  },

  // 📷 Acercamiento: cara hasta la mitad del cuerpo
  zoomIn: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 2.2,
    scaleY: 2.2,
    translateX: 0,
    translateY: 402,
  },

  // Primer plano: cara y parte superior del torso
  closeUp: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 2.60,
    scaleY: 2.60,
    translateX: 0,
    translateY: 400,
  },

  // 📷 Zoom out (alejar)
  zoomOut: {
    rotate: 0,
    skewX: 0,
    skewY: 0,
    scaleX: 0.7,
    scaleY: 0.7,
    translateX: 0,
    translateY: 50,
  },

  // 📷 Dutch angle (cámara inclinada, dramático)
  dutch: {
    rotate: 15,
    skewX: 0,
    skewY: 0,
    scaleX: 1,
    scaleY: 1,
    translateX: 0,
    translateY: 0,
  },

  presentation: {
  rotate: 0,
  skewX: 0,
  skewY: 0,
  scaleX: 1,
  scaleY: 1,
  translateX: -170,
  translateY: 450,
},

};

export type CameraViewName = keyof typeof CAMERA_VIEWS;
export interface Pose {
  leftArmAngle: number;
  rightArmAngle: number;
  leftForearmAngle: number;
  rightForearmAngle: number;
  leftHandAngle: number;
  rightHandAngle: number;
  headTilt: number;
  eyebrowRaise?: number;
  handScale?: number;       // Ej: 1.15 (15% más grande = parece más cerca de la cámara)
  handOffsetX?: number;     // Desplazamiento horizontal relativo (ej: 15 para separar del centro)
  handOffsetY?: number;     // Desplazamiento vertical relativo
  smileAmount?: number;    //0 = neutral, 1 = sonrisa completa
  mouthOpen?: number; // : 0 = cerrada, 1 = boca abierta en "O"
  torsoTilt?: number; // 0 = neutral, positivo = inclinado hacia adelante, negativo = inclinado hacia atrás
}

export const POSES = {
  // 🧍 Reposo natural
  idle: {
    leftArmAngle: 0,
    rightArmAngle: 0,
    leftForearmAngle: 0,
    rightForearmAngle: 0,
    leftHandAngle: 0,
    rightHandAngle: 0,
    headTilt: 0,
  },

  // 🤔 Pensando (mano debajo de la boca)
thinking: {
  leftArmAngle: -50,
  rightArmAngle: 0,
  leftForearmAngle: -127,
  rightForearmAngle: 0,
  leftHandAngle: 30, 
  rightHandAngle: 0,
  headTilt: -5,
},

  // ❤️ Mano en el pecho
  corazon: {
    leftArmAngle: -45,
    rightArmAngle: 0,
    leftForearmAngle: -80,
    rightForearmAngle: 0,
    leftHandAngle: 10,
    rightHandAngle: 0,
    headTilt: -5,
  },

  // 🤗 Brazos cruzados sobre el pecho (postura firme y natural)
  armsCrossed: {
    leftArmAngle: -55,// Ajuste para que los brazos se crucen correctamente
    rightArmAngle: 54,// Ajuste para que los brazos se crucen correctamente
    leftForearmAngle: -70,// Ajuste para que los antebrazos se crucen correctamente
    rightForearmAngle: 64,// Ajuste para que los antebrazos se crucen correctamente
    leftHandAngle: 14,// Ajuste para que las manos se crucen correctamente
    rightHandAngle: -13,// Ajuste para que las manos se crucen correctamente
    headTilt: -3,// Ligero giro de cabeza para una postura más natural
  },

  // 🤨 Alzar las cejas
  raisedEyebrows: {
    leftArmAngle: 0,
    rightArmAngle: 0,
    leftForearmAngle: 0,
    rightForearmAngle: 0,
    leftHandAngle: 0,
    rightHandAngle: 0,
    headTilt: 0,
    eyebrowRaise: 9,
  },

  // 👉 Señalar con índice derecho
  pointing: {
    leftArmAngle: 0,
    rightArmAngle: -50,
    leftForearmAngle: 0,
    rightForearmAngle: -30,
    leftHandAngle: 0,
    rightHandAngle: 70,  
    headTilt: 5,
  },

 // 👋 SALUDAR CON LA IZQUIERDA (lado izquierdo de la pantalla)
wavingLeft: {
  leftArmAngle: 50,         // ✅ Brazo izquierdo ARRIBA
  rightArmAngle: 0,         // ✅ Brazo derecho EN REPOSO
  leftForearmAngle: 125,    // ✅ Antebrazo izquierdo DOBLADO
  rightForearmAngle: 0,     // ✅ Antebrazo derecho EN REPOSO
  leftHandAngle: -150,      // ✅ Mano izquierda SALUDANDO (dedos arriba, pulgar hacia adentro)
  rightHandAngle: 0,
  headTilt: -5,
},

// 👋 SALUDAR CON LA DERECHA (lado derecho de la pantalla)
wavingRight: {
  leftArmAngle: 0,          // ✅ Brazo izquierdo EN REPOSO
  rightArmAngle: -35,       // ✅ Brazo derecho ARRIBA
  leftForearmAngle: 0,      // ✅ Antebrazo izquierdo EN REPOSO
  rightForearmAngle: -125,  // ✅ Antebrazo derecho DOBLADO
  leftHandAngle: 0,
  rightHandAngle: 150,      // ✅ Mano derecha SALUDANDO (dedos arriba, pulgar hacia adentro)
  headTilt: 5,
},  
  // 🤷 Encoger hombros (no sé)
  shrug: {
    leftArmAngle: -20,
    rightArmAngle: 20,
    leftForearmAngle: -60,
    rightForearmAngle: 60,
    leftHandAngle: 20,
    rightHandAngle: -20,
    headTilt: 0,
  },

  // 🙌 Explicar con ambas manos (brazos abiertos, palmas hacia arriba)
  explaining: {
    leftArmAngle: 30,
    rightArmAngle: -30,
    rightForearmAngle: 50,
    leftForearmAngle: -50,
    leftHandAngle: -9,
    rightHandAngle: 9,
    headTilt: 0,
    handScale: 1.0,  // ✅ Manos un poco más grandes (parecen más cerca de la cámara)
    handOffsetX: 10,// ✅ Desplazamiento horizontal de las manos
    handOffsetY: 5,// ✅ Desplazamiento vertical de las manos
  },
    // ✋ Detener / "espera"
  stop: {
    leftArmAngle: 0,
    rightArmAngle: -40,
    leftForearmAngle: 0,
    rightForearmAngle: -20,
    leftHandAngle: 0,
    rightHandAngle: -45,
    headTilt: 0,
  },

  // 👂 Escuchar (mano en la oreja)
  listening: {
    leftArmAngle: 0,
    rightArmAngle: -50,
    leftForearmAngle: 0,
    rightForearmAngle: -70,
    leftHandAngle: 0,
    rightHandAngle: 20,
    headTilt: 8,
  },

  // 🖐️ Presentando / Explicando
  presenting: {
    leftArmAngle: -22,
    rightArmAngle: 0,
    leftForearmAngle: -105,
    rightForearmAngle: 0,
    leftHandAngle: -10,
    rightHandAngle: 0,
    headTilt: 3,
  },

 // 😊 Sonreír
  sonreir: {
    leftArmAngle: 0,
    rightArmAngle: 0,
    leftForearmAngle: 0,
    rightForearmAngle: 0,
    leftHandAngle: 0,
    rightHandAngle: 0,
    headTilt: -3,
    eyebrowRaise: 6,
    smileAmount: 1, // 😊 Sonrisa completa
  },

  // 😮 Asombro (sorpresa, impacto)
  asombro: {
    leftArmAngle: 0,        // Brazos ligeramente levantados (gesto de "¡¿?!")
    rightArmAngle: 0,
    leftForearmAngle: 0,
    rightForearmAngle: 0,
    leftHandAngle: 10,
    rightHandAngle: -10,
    headTilt: 0,              // Cabeza ligeramente hacia atrás (impacto)
    eyebrowRaise: 14,         // Cejas MUY altas (más que raisedEyebrows)
    smileAmount: 0,           // Sin sonrisa (es sorpresa, no felicidad)
    mouthOpen: 1,             // Boca abierta al máximo
},

pointingUp: {  // 👆 Señalar hacia arriba (dedo índice extendido)
  leftArmAngle: 35,
  rightArmAngle: 0,
  leftForearmAngle: 80,    // Antebrazo izquierdo levantado para señalar hacia arriba
  rightForearmAngle: 0,
  leftHandAngle: 190, // Mano izquierda señalando hacia arriba (dedo índice extendido)
  rightHandAngle: 0, 
  headTilt: 0,
  eyebrowRaise: 4, // Cejas ligeramente levantadas para enfatizar el gesto

  torsoTilt: -3, // Inclinación hacia adelante para enfatizar el gesto
},

} satisfies Record<string, Pose>;

// Al final de poses.ts
export type HandPose = 
  | "abierta" 
  | "relajada" 
  | "señalando" 
  | "señalandoArriba"
  | "saludando" 
  | "presentando" 
  | "pensando"
  | "explicando"
  | "sonriendo"; // Agregado "sonriendo" como pose de mano


  
export type PoseName = keyof typeof POSES;
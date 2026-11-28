export interface Pose {
  leftArmAngle: number;
  rightArmAngle: number;
  leftForearmAngle: number;
  rightForearmAngle: number;
  leftHandAngle: number;
  rightHandAngle: number;
  headTilt: number;
  eyebrowRaise?: number;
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
    leftHandAngle: 0,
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

  // 🤗 Manos cruzadas sobre el pecho
  armsCrossed: {
    leftArmAngle: -40,
    rightArmAngle: 40,
    leftForearmAngle: -65,
    rightForearmAngle: 65,
    leftHandAngle: 0,
    rightHandAngle: 0,
    headTilt: 0,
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
    rightArmAngle: -60,
    leftForearmAngle: 0,
    rightForearmAngle: -30,
    leftHandAngle: 0,
    rightHandAngle: 60,  // ✅ Antes 120°, ahora solo 15° (ajuste sutil)
    headTilt: 5,
  },

  // 👋 Saludar
  waving: {
    leftArmAngle: 0,
    rightArmAngle: -35,
    leftForearmAngle: 0,
    rightForearmAngle: -125,
    leftHandAngle: 0,   // mano abajo abierta de 180° (ajuste sutil)
    rightHandAngle: 150,  // mano arriba abierta de 150° (ajuste sutil)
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

  // 🙌 Explicar con ambas manos
  explaining: {
    leftArmAngle: -25,
    rightArmAngle: 25,
    leftForearmAngle: -30,
    rightForearmAngle: 30,
    leftHandAngle: 15,
    rightHandAngle: -15,
    headTilt: 0,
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
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
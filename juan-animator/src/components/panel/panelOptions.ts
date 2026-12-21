import type { CameraViewName } from "../../camera";
import type { HeadMovementName } from "../../personaje/extras/headMovements";
import { HEAD_MOVEMENTS } from "../../personaje/extras/headMovements";
import type { PoseName } from "../../personaje/extras/poses";

export const GESTURE_OPTIONS: { value: PoseName; label: string }[] = [
  { value: "idle", label: "Reposo" },
  { value: "thinking", label: "Pensando" },
  { value: "corazon", label: "Corazón (mano en el pecho)" },
  { value: "armsCrossed", label: "Manos cruzadas sobre el pecho" },
  { value: "raisedEyebrows", label: "Alzando las cejas" },
  { value: "pointing", label: "Señalando" },
  { value: "pointingUp", label: "Señalando hacia arriba" },
  { value: "wavingLeft", label: "Saludando izquierda" },
  { value: "wavingRight", label: "Saludando derecha" },
  { value: "shrug", label: "Encogerse de hombros" },
  { value: "explaining", label: "Explicando" },
  { value: "stop", label: "Pedir que se detenga" },
  { value: "listening", label: "Escuchando" },
  { value: "presenting", label: "Presentando" },
  { value: "asombro", label: "Asombro Sorprendido" },
];

export const CAMERA_VIEW_OPTIONS: { value: CameraViewName; label: string }[] = [
  { value: "front", label: "Frontal" },
  { value: "profileLeft", label: "Perfil izquierdo" },
  { value: "profileRight", label: "Perfil derecho" },
  { value: "zoomIn", label: "Acercamiento" },
  { value: "closeUp", label: "Primer plano" },
  { value: "zoomOut", label: "Alejamiento" },
  { value: "presentation", label: "Presentación" },
  { value: "dutch", label: "Ángulo inclinado" },
];

export const HEAD_MOVEMENT_OPTIONS = Object.entries(HEAD_MOVEMENTS).map(
  ([value, movement]) => ({
    value: value as HeadMovementName,
    label: movement.label,
  }),
);

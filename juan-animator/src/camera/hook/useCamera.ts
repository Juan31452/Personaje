
import { CAMERA_VIEWS } from "../config/camera";
import type { CameraView } from "../types/cameratypes";
import type { CameraViewName } from "../config/camera";

interface UseCameraOptions {
  view?: CameraViewName;
  custom?: Partial<CameraView>;
}

export const useCamera = ({
  view = "front",
  custom,
}: UseCameraOptions = {}): CameraView => {
  const base = CAMERA_VIEWS[view];

  return {
    rotate: custom?.rotate ?? base.rotate,
    skewX: custom?.skewX ?? base.skewX,
    skewY: custom?.skewY ?? base.skewY,
    scaleX: custom?.scaleX ?? base.scaleX,
    scaleY: custom?.scaleY ?? base.scaleY,
    translateX: custom?.translateX ?? base.translateX,
    translateY: custom?.translateY ?? base.translateY,
  };
};

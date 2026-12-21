import type { FC } from "react";
import type { CameraViewName } from "../../camera/config/camera";
import type { HeadMovementName } from "../../personaje/extras/headMovements";
import { CAMERA_VIEW_OPTIONS, HEAD_MOVEMENT_OPTIONS } from "./panelOptions";
import SelectField from "./SelectField";

interface SceneSelectorsProps {
  cameraView: CameraViewName;
  headMovement: HeadMovementName;
  isExporting: boolean;
  onCameraViewChange: (value: CameraViewName) => void;
  onHeadMovementChange: (value: HeadMovementName) => void;
}

/** Estilo de cámara y movimiento de cabeza. */
const SceneSelectors: FC<SceneSelectorsProps> = ({
  cameraView,
  headMovement,
  isExporting,
  onCameraViewChange,
  onHeadMovementChange,
}) => (
  <div className="editor-row">
    <SelectField
      label="Estilo de cámara"
      value={cameraView}
      options={CAMERA_VIEW_OPTIONS}
      disabled={isExporting}
      onChange={onCameraViewChange}
    />
    <SelectField
      label="Movimiento de cabeza"
      value={headMovement}
      options={HEAD_MOVEMENT_OPTIONS}
      disabled={isExporting}
      onChange={onHeadMovementChange}
    />
  </div>
);

export default SceneSelectors;

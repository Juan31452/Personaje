import type { FC } from "react";
import type { PoseName } from "../../personaje/extras/poses";
import { GESTURE_OPTIONS } from "./panelOptions";

interface GestureSectionProps {
  selectedGestures: PoseName[];
  isPlayingGestures: boolean;
  gestureSequenceStep: number;
  gestureSequenceLength: number;
  isExporting: boolean;
  onToggleGesture: (value: PoseName) => void;
  onPlayGestureSequence: () => void;
  onStopGestureSequence: () => void;
}

/** Selección y reproducción de la secuencia de gestos. */
const GestureSection: FC<GestureSectionProps> = ({
  selectedGestures,
  isPlayingGestures,
  gestureSequenceStep,
  gestureSequenceLength,
  isExporting,
  onToggleGesture,
  onPlayGestureSequence,
  onStopGestureSequence,
}) => (
  <>
    <fieldset
      className="editor-gesture-field"
      disabled={isExporting || isPlayingGestures}
    >
      <legend>Gestos del personaje</legend>
      <small className="editor-note">
        Selecciona varios; se reproducen en el orden en que los marques.
      </small>
      <div className="gesture-options">
        {GESTURE_OPTIONS.map(({ value, label }) => {
          const order = selectedGestures.indexOf(value);
          return (
            <label className="gesture-option" key={value}>
              <input
                type="checkbox"
                checked={order !== -1}
                onChange={() => onToggleGesture(value)}
              />
              <span>{order === -1 ? label : `${order + 1}. ${label}`}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
    <button
      onClick={onPlayGestureSequence}
      disabled={isExporting || isPlayingGestures || selectedGestures.length === 0}
    >
      Reproducir gestos
    </button>
    {isPlayingGestures && (
      <>
        <small className="editor-note" role="status">
          Reproduciendo paso {gestureSequenceStep} de {gestureSequenceLength}
        </small>
        <button onClick={onStopGestureSequence} disabled={isExporting}>
          Detener gestos
        </button>
      </>
    )}
  </>
);

export default GestureSection;

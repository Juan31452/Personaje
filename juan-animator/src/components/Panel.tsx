import type { FC } from "react";
import type { AudioManagerRenderProps } from "./AudioManager";
import type { EditorUIState } from "../Hook/useEditorUI";
import type { GestureSequenceState } from "../personaje/hook/useGestureSequence";
import ActionButtons from "./panel/ActionButtons";
import AudioSourceSection from "./panel/AudioSourceSection";
import ContentSection from "./panel/ContentSection";
import GestureSection from "./panel/GestureSection";
import SceneSelectors from "./panel/SceneSelectors";
import "../style/Panel.css";

interface PanelProps {
  dialogo: string;
  gesture: GestureSequenceState;
  ui: EditorUIState;
  audio: AudioManagerRenderProps;
  onDialogChange: (value: string) => void;
  onImageChange: (url: string) => void;
  onImageErrorChange: (error: string) => void;
  onTalk: () => void;
  onExport: () => void;
  backgroundZoom: number;
  onBackgroundZoomChange: (value: number) => void;
}

const Panel: FC<PanelProps> = ({
  dialogo,
  gesture,
  ui,
  audio,
  onDialogChange,
  onImageChange,
  onImageErrorChange,
  onTalk,
  onExport,
  backgroundZoom,
  onBackgroundZoomChange,
}) => (
  <aside className="editor-toolbar" aria-label="Controles del editor">
    <AudioSourceSection
      audioFileName={audio.audioFileName}
      isExporting={audio.isExporting}
      onImportAudio={audio.onImportAudio}
      onImportAudioFile={audio.onImportAudioFile}
    />
    <ContentSection
      dialogo={dialogo}
      isExporting={audio.isExporting}
      backgroundZoom={backgroundZoom}
      onBackgroundZoomChange={onBackgroundZoomChange}
      onDialogChange={onDialogChange}
      onImageChange={onImageChange}
      onImageErrorChange={onImageErrorChange}
    />
    <GestureSection
      selectedGestures={gesture.selectedGestures}
      isPlayingGestures={gesture.isGestureSequenceActive}
      gestureSequenceStep={gesture.gestureSequenceStep}
      gestureSequenceLength={gesture.gestureSequenceLength}
      isExporting={audio.isExporting}
      onToggleGesture={gesture.toggleGesture}
      onPlayGestureSequence={() => gesture.playGestureSequence(false)}
      onStopGestureSequence={gesture.stopGestureSequence}
    />
    <SceneSelectors
      cameraView={ui.cameraView}
      headMovement={ui.headMovement}
      isExporting={audio.isExporting}
      onCameraViewChange={ui.setCameraView}
      onHeadMovementChange={ui.setHeadMovement}
    />
    <ActionButtons
      canPlayAudio={audio.canPlayAudio}
      hasText={Boolean(dialogo.trim())}
      isExporting={audio.isExporting}
      exportProgress={audio.exportProgress}
      onTalk={onTalk}
      onExport={onExport}
    />
  </aside>
);

export default Panel;

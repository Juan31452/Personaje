import { useState, type ChangeEvent, type FC } from "react";
import { useVoiceRecorder } from "../../Hook/useVoiceRecorder";

interface AudioSourceSectionProps {
  audioFileName: string;
  isExporting: boolean;
  onImportAudio: (event: ChangeEvent<HTMLInputElement>) => void;
  onImportAudioFile: (file: File) => void;
}

const formatTime = (ms: number) => {
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

/** Origen del audio: subir un archivo o grabar la voz con el micrófono. */
const AudioSourceSection: FC<AudioSourceSectionProps> = ({
  audioFileName,
  isExporting,
  onImportAudio,
  onImportAudioFile,
}) => {
  const [audioTab, setAudioTab] = useState<"file" | "mic">("file");
  const recorder = useVoiceRecorder();

  const handleUseRecording = () => {
    if (!recorder.audioBlob) return;
    const mime = recorder.audioBlob.type || "audio/webm";
    const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
    const file = new File([recorder.audioBlob], `grabacion_${Date.now()}.${ext}`, {
      type: mime,
    });
    onImportAudioFile(file);
  };

  return (
    <>
      <div className="audio-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={audioTab === "file"}
          className={`audio-tab-btn ${audioTab === "file" ? "audio-tab-btn--active" : ""}`}
          onClick={() => setAudioTab("file")}
          disabled={isExporting || recorder.isRecording}
        >
          📁 Subir archivo
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={audioTab === "mic"}
          className={`audio-tab-btn ${audioTab === "mic" ? "audio-tab-btn--active" : ""}`}
          onClick={() => setAudioTab("mic")}
          disabled={isExporting || recorder.isRecording}
        >
          🎙️ Grabar voz
        </button>
      </div>

      {audioTab === "file" ? (
        <label className="editor-field">
          <span>Importar archivo de audio</span>
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg"
            onChange={onImportAudio}
            disabled={isExporting}
          />
        </label>
      ) : (
        <div className="voice-recorder-container">
          {!recorder.isRecording && !recorder.audioUrl && (
            <button
              type="button"
              className="recorder-btn-start"
              onClick={recorder.startRecording}
              disabled={isExporting}
            >
              🔴 Iniciar grabación
            </button>
          )}

          {recorder.isRecording && (
            <div className="recorder-active-box">
              <div className="recorder-status">
                <span className="recording-dot" />
                <span>{recorder.isPaused ? "Pausado" : "Grabando..."}</span>
                <span className="recorder-timer">{formatTime(recorder.duration)}</span>
              </div>
              <div className="recorder-controls">
                {recorder.isPaused ? (
                  <button type="button" onClick={recorder.resumeRecording}>
                    ▶️ Reanudar
                  </button>
                ) : (
                  <button type="button" onClick={recorder.pauseRecording}>
                    ⏸️ Pausar
                  </button>
                )}
                <button
                  type="button"
                  className="recorder-btn-stop"
                  onClick={recorder.stopRecording}
                >
                  ⏹️ Finalizar
                </button>
              </div>
            </div>
          )}

          {recorder.audioUrl && !recorder.isRecording && (
            <div className="recorder-finished-box">
              <div className="recorder-preview-info">
                <span>Audio grabado listo:</span>
                <span className="recorder-timer">{formatTime(recorder.duration)}</span>
              </div>
              <audio src={recorder.audioUrl} controls className="recorder-audio-preview" />
              <div className="recorder-controls">
                <button
                  type="button"
                  className="recorder-btn-use"
                  onClick={handleUseRecording}
                  disabled={isExporting}
                >
                  ✅ Usar en personaje
                </button>
                <button
                  type="button"
                  className="editor-button-secondary"
                  onClick={recorder.resetRecording}
                  disabled={isExporting}
                >
                  🔄 Grabar otro
                </button>
              </div>
            </div>
          )}

          {recorder.error && <p className="recorder-error">{recorder.error}</p>}
        </div>
      )}

      {audioFileName && (
        <span className="audio-file-name" title={audioFileName}>
          🔊 Audio activo: {audioFileName}
        </span>
      )}
    </>
  );
};

export default AudioSourceSection;

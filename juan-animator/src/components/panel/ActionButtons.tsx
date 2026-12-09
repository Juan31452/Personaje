import type { FC } from "react";

interface ActionButtonsProps {
  canPlayAudio: boolean;
  hasText: boolean;
  isExporting: boolean;
  exportProgress: number;
  onTalk: () => void;
  onExport: () => void;
}

/** Botones «Hablar» y «Exportar MP4». */
const ActionButtons: FC<ActionButtonsProps> = ({
  canPlayAudio,
  hasText,
  isExporting,
  exportProgress,
  onTalk,
  onExport,
}) => {
  const canPerformAction = canPlayAudio && hasText && !isExporting;

  // Motivo por el que falta el audio (igual para los dos botones)
  const missingAudioReason = !canPlayAudio
    ? hasText
      ? "Requiere importar o grabar un audio"
      : "Requiere importar o grabar audio y escribir un texto"
    : null;

  const talkTitle =
    missingAudioReason ??
    (hasText ? "Hacer hablar al personaje" : "Escribe el texto del diálogo para poder hablar");

  const exportTitle =
    missingAudioReason ??
    (hasText ? "Exportar animación a video MP4" : "Escribe el texto del diálogo para exportar");

  return (
    <div className="editor-actions-row">
      <button
        className="editor-button-talk"
        onClick={onTalk}
        disabled={!canPerformAction}
        title={talkTitle}
      >
        Hablar
      </button>
      <button
        className="editor-button-export"
        onClick={onExport}
        disabled={!canPerformAction}
        title={exportTitle}
      >
        {isExporting ? `Exportando ${exportProgress}%` : "Exportar MP4"}
      </button>
    </div>
  );
};

export default ActionButtons;

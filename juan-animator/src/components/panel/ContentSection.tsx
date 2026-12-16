import type { FC } from "react";
import ImageLoader from "../ImageLoader";

interface ContentSectionProps {
  dialogo: string;
  isExporting: boolean;
  backgroundZoom: number;
  onBackgroundZoomChange: (value: number) => void;
  onDialogChange: (value: string) => void;
  onImageChange: (url: string) => void;
  onImageErrorChange: (error: string) => void;

}

/** Imagen de fondo y texto del diálogo. */
const ContentSection: FC<ContentSectionProps> = ({
  dialogo,
  isExporting,
  onDialogChange,
  onImageChange,
  onImageErrorChange,
  backgroundZoom,
  onBackgroundZoomChange,
}) => (
  <>
    <ImageLoader
     disabled={isExporting}
     backgroundZoom={backgroundZoom}
     onBackgroundZoomChange={onBackgroundZoomChange}
     onImageChange={onImageChange}
     onErrorChange={onImageErrorChange}
    />
    <small className="editor-note">
      El audio, el texto y el fondo personalizado no se guardan en el
      proyecto.
    </small>
    <label className="editor-field">
      <span>Texto del diálogo</span>
      <textarea
        value={dialogo}
        onChange={(event) => onDialogChange(event.currentTarget.value)}
        placeholder="Escribe el texto para la burbuja..."
        disabled={isExporting}
      />
    </label>
  </>
);

export default ContentSection;

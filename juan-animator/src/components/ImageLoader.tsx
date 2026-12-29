import { useEffect, useState, type ChangeEvent, type FC } from "react";
import { ESCENARIO_PREDETERMINADO } from "../escenarios";

interface ImageLoaderProps {
  disabled: boolean;
  backgroundZoom: number;
  onBackgroundZoomChange: (value: number) => void;
  onImageChange: (url: string) => void;
  onErrorChange: (error: string) => void;
}

const ImageLoader: FC<ImageLoaderProps> = ({
  disabled,
  backgroundZoom,
  onBackgroundZoomChange,
  onImageChange,
  onErrorChange,
}) => {
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    if (!imageUrl) return;
    return () => URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const importImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (file.type && !file.type.startsWith("image/")) {
      const error = "Selecciona un archivo de imagen válido.";
      onErrorChange(error);
      return;
    }

    const nextImageUrl = URL.createObjectURL(file);
    setImageUrl(nextImageUrl);
    setFileName(file.name);
    onImageChange(nextImageUrl);
    onErrorChange("");
  };

  const resetImage = () => {
    setImageUrl("");// Limpiar la URL de la imagen
    setFileName("");// Limpiar el nombre del archivo
    onImageChange(ESCENARIO_PREDETERMINADO.imagen);// Volver al escenario predeterminado
    onErrorChange("");// Limpiar cualquier mensaje de error relacionado con la imagen
    onBackgroundZoomChange(100); // Restablecer el zoom al valor predeterminado
    onErrorChange(""); // Limpiar cualquier mensaje de error relacionado con la imagen
  };

  return (
    <>
      <label className="editor-field">
        <span>Importar fondo del personaje</span>
        <input
          type="file"
          accept="image/*"
          onChange={importImage}
          disabled={disabled}
        />
      </label>
      {fileName && (
        <span className="audio-file-name" title={fileName}>
          {fileName}
        </span>
      )}

      {imageUrl && (
        <label className="editor-field">
          <span>
            Zoom del fondo: {backgroundZoom}%
          </span>

          <input
            type="range"
            min="50"
            max="250"
            step="5"
            value={backgroundZoom}
            onChange={(event) =>
              onBackgroundZoomChange(Number(event.currentTarget.value))
            }
            disabled={disabled}
          />
        </label>
      )} 

      {imageUrl && (
        <button
          className="editor-button-secondary"
          onClick={resetImage}
          disabled={disabled}
        >
          Usar escenario predeterminado
        </button>
      )}
    </>
  );
};

export default ImageLoader;

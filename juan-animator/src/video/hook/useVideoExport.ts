import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { createMp4Encoder } from "../encoding/ffmpegEncoder";
import { getErrorMessage, isAbortError } from "../utils/exportUtils";
import {
  deliverMp4,
  openWritable,
  pickSaveTarget,
  releaseSaveTarget,
  type SaveTarget,
} from "../saving/saveFile";
import { createSceneRecorder, type SceneRecorder } from "../recording/sceneRecorder";

interface UseVideoExportOptions {
  targetRef: RefObject<HTMLElement | null>;
  audioRef: RefObject<HTMLAudioElement | null>;
  dialogos: string[];
  durationMs: number;
  audioFile: File | null;
  backgroundImageUrl: string;
  backgroundZoom?: number; // 👈 1. AGREGADO: Propiedad faltante en la interfaz
  onPrepare: () => void | Promise<void>;
  onPreparePlayback: () => void | Promise<void>;
  onStart: () => void | Promise<void>;
}

// Reparto del porcentaje de progreso entre las fases
const RECORDING_END = 60;
const ENCODING_START = 65;
const ENCODING_SPAN = 25; // 65 → 90
const ENCODING_DONE = 92;

const nextFrame = () =>
  new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));

/**
 * Orquesta la exportación a MP4:
 * elegir destino → grabar la escena → codificar con FFmpeg → guardar o descargar.
 * Cada fase vive en su propio módulo dentro de utils/export/.
 */
export const useVideoExport = ({
  targetRef,
  audioRef,
  dialogos,
  durationMs,
  audioFile,
  backgroundImageUrl,
  backgroundZoom = 100, // 👈 Valor por defecto por si viene undefined
  onPrepare,
  onPreparePlayback,
  onStart,
}: UseVideoExportOptions) => {
  const [encoder] = useState(createMp4Encoder);
  const isExportingRef = useRef(false);

  // Estabilidad de callbacks: evita recrear exportVideo si el padre no memoiza sus funciones
  const callbacksRef = useRef({ onPrepare, onPreparePlayback, onStart });
  useEffect(() => {
    callbacksRef.current = { onPrepare, onPreparePlayback, onStart };
  }, [onPrepare, onPreparePlayback, onStart]);

  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Limpieza de FFmpeg al desmontar
  useEffect(() => () => encoder.dispose(), [encoder]);

  const exportVideo = useCallback(async () => {
    if (isExportingRef.current) return;

    const target = targetRef.current;
    const audio = audioRef.current;
    const { onPrepare, onPreparePlayback, onStart } = callbacksRef.current;

    setError("");
    setStatus("");

    if (!target) return setError("No se encontró el área del personaje.");
    if (!audioFile || audioFile.size === 0) return setError("Importa un audio válido.");
    if (!Number.isFinite(durationMs) || durationMs <= 0) return setError("Audio no listo.");
    if (!audio) return setError("No se encontró el reproductor de audio.");

    isExportingRef.current = true;
    setIsExporting(true);
    setProgress(0);
    setStatus("Preparando exportación...");

    let saveTarget: SaveTarget | null = null;
    let scene: SceneRecorder | null = null;

    try {
      // 1. Destino de guardado (si el navegador lo permite)
      saveTarget = await pickSaveTarget();

      // 2. Preparar la escena (fondo, canvas, personaje, grabadora)
      setStatus("Cargando recursos gráficos...");
      scene = await createSceneRecorder({
        target,
        audio,
        config: {
          dialogos,
          durationMs,
          backgroundImageUrl,
          backgroundZoom,
        },
      });
      
      if (!(await openWritable(saveTarget))) {
        setStatus("Ubicación de archivo bloqueada. Se descargará al finalizar.");
      }

      // 3. Grabar mientras suena el audio
      await onPrepare();
      await onPreparePlayback();
      await nextFrame();

      await scene.begin();
      scene.start();
      setStatus("Grabando video y sincronizando audio...");
      await onStart();

      await scene.runUntilEnd((fraction) =>
        setProgress(Math.round(fraction * RECORDING_END)),
      );
      const recording = await scene.finish();

      // 4. Codificar a MP4
      setProgress(ENCODING_START);
      setStatus("Inicializando codificador...");
      const mp4Bytes = await encoder.encode({
        recording,
        recordingFileName: scene.recordingFileName,
        audioFile,
        durationMs,
        onStatus: setStatus,
        onProgress: (fraction) =>
          setProgress(ENCODING_START + Math.round(fraction * ENCODING_SPAN)),
      });
      setProgress(ENCODING_DONE);

      // 5. Guardar o descargar
      const result = await deliverMp4(saveTarget, mp4Bytes, {
        status: setStatus,
        progress: setProgress,
      });
      if (result.kind === "fallback") {
        setError(
          `No se pudo guardar en la ubicación elegida. Se descargó como respaldo. Detalle: ${getErrorMessage(result.error)}`,
        );
      }
    } catch (caughtError) {
      setStatus("");
      if (!isAbortError(caughtError)) setError(getErrorMessage(caughtError));
    } finally {
      // El audio se detiene y se resetea SIEMPRE, incluso en error
      audio.pause();
      audio.currentTime = 0;

      scene?.dispose();
      if (saveTarget) await releaseSaveTarget(saveTarget);

      isExportingRef.current = false;
      setIsExporting(false);
    }
  }, [
    audioFile,
    audioRef,
    backgroundImageUrl,
    backgroundZoom, // 👈 2. AGREGADO: Para evitar stale closures si el zoom cambia
    dialogos,
    durationMs,
    encoder,
    targetRef,
  ]);

  return { exportVideo, isExporting, progress, error, status };
};
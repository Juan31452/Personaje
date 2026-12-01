import { useCallback, useRef, useState, useEffect, type RefObject } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import ffmpegCoreUrl from "@ffmpeg/core?url";
import ffmpegWasmUrl from "@ffmpeg/core/wasm?url";
import fondo from "../assets/fondo.jpg";
import { createDrawPanel } from "../utils/renderVideoFrame";

const VIDEO_WIDTH = 720;
const VIDEO_HEIGHT = 1280;
const PANEL_HEIGHT = 1080;
const PANEL_TOP = (VIDEO_HEIGHT - PANEL_HEIGHT) / 2;
const TARGET_FPS = 24;
const FRAME_INTERVAL = 1000 / TARGET_FPS;

// ==========================================
// INTERFACES Y TIPOS
// ==========================================
interface SaveFileWritable {
  write: (data: Uint8Array) => Promise<void>;
  close: () => Promise<void>;
  abort: () => Promise<void>;
}

interface SaveFileHandle {
  name: string;
  createWritable: () => Promise<SaveFileWritable>;
}

interface SaveFilePickerOptions {
  suggestedName: string;
  types: {
    description: string;
    accept: Record<string, string[]>;
  }[];
}

interface WindowWithSavePicker extends Window {
  showSaveFilePicker?: (options: SaveFilePickerOptions) => Promise<SaveFileHandle>;
}

interface UseVideoExportOptions {
  targetRef: RefObject<HTMLElement | null>;
  audioRef: RefObject<HTMLAudioElement | null>;
  dialogos: string[];
  durationMs: number;
  audioFile: File | null;
  backgroundImageUrl: string;
  onPrepare: () => void | Promise<void>;
  onPreparePlayback: () => void | Promise<void>;
  onStart: () => void | Promise<void>;
}

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const getErrorMessage = (error: unknown) => (error instanceof Error ? error.message : "No se pudo exportar el video.");

const getAudioInputName = (file: File) => {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const safe = ext && /^[a-z0-9]{1,8}$/.test(ext) ? ext : "audio";
  return `dialogue-input.${safe}`;
};

const downloadMp4 = (mp4: Blob) => {
  const url = URL.createObjectURL(mp4);
  const link = document.createElement("a");
  link.href = url;
  link.download = "export.mp4";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

// ==========================================
// HOOK PRINCIPAL
// ==========================================
export const useVideoExport = ({
  targetRef,
  audioRef,
  dialogos,
  durationMs,
  audioFile,
  backgroundImageUrl,
  onPrepare,
  onPreparePlayback,
  onStart,
}: UseVideoExportOptions) => {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  
  // Estabilidad de callbacks: evita que exportVideo se recreé si el padre no memoiza sus funciones
  const callbacksRef = useRef({ onPrepare, onPreparePlayback, onStart });
  useEffect(() => {
    callbacksRef.current = { onPrepare, onPreparePlayback, onStart };
  }, [onPrepare, onPreparePlayback, onStart]);

  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Limpieza de FFmpeg al desmontar
  useEffect(() => {
    return () => {
      if (ffmpegRef.current) {
        ffmpegRef.current.terminate();
        ffmpegRef.current = null;
      }
    };
  }, []);

  const exportVideo = useCallback(async () => {
    if (isExporting) return;
    setError("");
    setStatus("");

    const target = targetRef.current;
    const audio = audioRef.current;
    const { onPrepare, onPreparePlayback, onStart } = callbacksRef.current;

    if (!target) { setError("No se encontró el área del personaje."); return; }
    if (!audioFile || audioFile.size === 0) { setError("Importa un audio válido."); return; }
    if (!Number.isFinite(durationMs) || durationMs <= 0) { setError("Audio no listo."); return; }
    if (!audio) { setError("No se encontró el reproductor de audio."); return; }

    const totalSeconds = Math.ceil(durationMs / 1000);

    setIsExporting(true);
    setProgress(0);
    setStatus("Preparando exportación...");

    let stream: MediaStream | null = null;
    let recorder: MediaRecorder | null = null;
    let saveHandle: SaveFileHandle | null = null;

    try {
      // 1. File Picker con try/catch alrededor del await (no solo síncrono)
      const pickerWindow = window as WindowWithSavePicker;
      if (pickerWindow.showSaveFilePicker) {
        try {
          saveHandle = await pickerWindow.showSaveFilePicker({
            suggestedName: "export.mp4",
            types: [{ description: "Video MP4", accept: { "video/mp4": [".mp4"] } }],
          });
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") {
            setStatus("");
            return; // Usuario canceló
          }
          throw new Error(`Error al seleccionar destino: ${getErrorMessage(e)}`);
        }
      }

      setStatus("Cargando recursos gráficos...");
      
      // 2. Imagen de fondo segura para SSR y con crossOrigin para evitar canvas tainted
      const exportBackgroundImage = new Image();
      exportBackgroundImage.crossOrigin = "anonymous";
      
      if (backgroundImageUrl && backgroundImageUrl !== fondo) {
        exportBackgroundImage.src = backgroundImageUrl;
      } else {
        exportBackgroundImage.src = fondo;
      }

      try {
        await exportBackgroundImage.decode();
      } catch {
        throw new Error("No se pudo cargar la imagen de fondo. Verifica la URL o la conexión.");
      }

      let writable: SaveFileWritable | null = null;
      let saveError: unknown = null;
      if (saveHandle) {
        try {
          writable = await saveHandle.createWritable();
        } catch (e) {
          saveError = e;
          setStatus("Ubicación de archivo bloqueada. Se descargará al finalizar.");
        }
      }

      const frame = document.createElement("canvas");
      frame.width = VIDEO_WIDTH;
      frame.height = VIDEO_HEIGHT;
      const context = frame.getContext("2d", { alpha: false });
      if (!context) throw new Error("No se pudo preparar el lienzo (canvas).");

      const character = target.querySelector("svg");
      if (!character) throw new Error("No se encontró el SVG del personaje.");

      const characterCache: { image: HTMLImageElement | null; dirty: boolean } = {
        image: null,
        dirty: true,
      };

      const renderCharacterToImage = async () => {
        const characterCopy = character.cloneNode(true) as SVGSVGElement;
        characterCopy.setAttribute("width", "600");
        characterCopy.setAttribute("height", "900");
        characterCopy.querySelectorAll("image").forEach((img) => img.remove());
        const svgUrl = URL.createObjectURL(
          new Blob([new XMLSerializer().serializeToString(characterCopy)], {
            type: "image/svg+xml;charset=utf-8",
          })
        );
        const img = new Image();
        img.src = svgUrl;
        try {
          await img.decode();
        } finally {
          URL.revokeObjectURL(svgUrl);
        }
        characterCache.image = img;
        characterCache.dirty = false;
      };

      const observer = new MutationObserver(() => {
        characterCache.dirty = true;
      });
      observerRef.current = observer;
      observer.observe(character, { subtree: true, attributes: true, childList: true });

      const drawPanel = createDrawPanel({
        context,
        exportBackgroundImage,
        characterCache,
        renderCharacterToImage,
        PANEL_TOP,
        PANEL_HEIGHT,
        VIDEO_WIDTH,
        VIDEO_HEIGHT,
        dialogos,
        audio,
        durationMs,
      });

      const mimeType = [
        "video/mp4",
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      if (!mimeType) throw new Error("El navegador no soporta la grabación de video.");
      
      const recordingFileName = `recording.${mimeType.startsWith("video/mp4") ? "mp4" : "webm"}`;

      await onPrepare();
      await onPreparePlayback();
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));

      await drawPanel();
      stream = frame.captureStream(TARGET_FPS);
      const videoTrack = stream.getVideoTracks()[0];
      if (!videoTrack) throw new Error("No se pudo iniciar la captura del canvas.");

      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4_000_000,
      });

      const chunks: BlobPart[] = [];
      
      // 3. Prevenir Unhandled Rejection en la promesa de grabación
      const recordingPromise = new Promise<Blob>((resolve, reject) => {
        recorder?.addEventListener("dataavailable", (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        });
        // 4. Cast seguro del evento de error de MediaRecorder
        recorder?.addEventListener(
          "error",
          (event) => {
            const err = (event as unknown as { error?: Error }).error || new Error("Error desconocido de MediaRecorder");
            reject(err);
          },
          { once: true }
        );
        recorder?.addEventListener(
          "stop",
          () => resolve(new Blob(chunks, { type: mimeType })),
          { once: true }
        );
      });

      // Adjuntar catch vacío inmediatamente para evitar "Unhandled Promise Rejection" si falla antes del await
      recordingPromise.catch(() => {});

      recorder.start(500);
      setStatus("Grabando video y sincronizando audio...");
      await onStart();

      // 5. Bucle requestAnimationFrame con salida de seguridad (timeout)
      const frameClock = { lastFrameTime: performance.now() };
      const startTime = performance.now();
      const maxAllowedTime = durationMs + 2000; // 2 segundos de margen de seguridad

      await new Promise<void>((resolve, reject) => {
        const loop = async (now: number) => {
          // Condición de salida de seguridad: tiempo excedido
          if ((now - startTime) > maxAllowedTime) {
            console.warn("Exportación detenida por timeout de seguridad.");
            resolve();
            return;
          }

          if (audio.ended || audio.currentTime * 1000 >= durationMs) {
            resolve();
            return;
          }

          if (now - frameClock.lastFrameTime >= FRAME_INTERVAL) {
            frameClock.lastFrameTime = now;
            try {
              await drawPanel();
              const elapsed = Math.min(audio.currentTime * 1000, durationMs);
              setProgress(Math.round(clamp(elapsed / durationMs, 0, 1) * 60));
            } catch (caughtError) {
              reject(caughtError);
              return;
            }
          }
          window.requestAnimationFrame(loop);
        };
        window.requestAnimationFrame(loop);
      });

      audio.pause();
      audio.currentTime = 0; // Resetear para futuras reproducciones
      await wait(550); // Esperar último chunk del MediaRecorder
      await drawPanel();
      
      observer.disconnect();
      observerRef.current = null;

      if (recorder.state === "recording") recorder.stop();
      const recordingBlob = await recordingPromise;
      if (recordingBlob.size === 0) throw new Error("La grabación resultó en un archivo vacío.");

      setProgress(65);
      setStatus("Inicializando codificador...");

      let ffmpeg = ffmpegRef.current;
      if (!ffmpeg) {
        ffmpeg = new FFmpeg();
        // 6. Handler de progreso dinámico (lee durationMs del closure actual, no obsoleto)
        ffmpeg.on("progress", ({ progress: cp, time }) => {
          const pFromTime = time / (durationMs * 1000);
          const bounded = clamp([pFromTime, cp].find(Number.isFinite) ?? 0, 0, 1);
          const secs = Math.min(Math.floor(time / 1_000_000), totalSeconds);
          setStatus(`Codificando MP4: ${secs} / ${totalSeconds} s...`);
          setProgress(65 + Math.round(bounded * 25)); // 65 a 90
        });
        await ffmpeg.load({ coreURL: ffmpegCoreUrl, wasmURL: ffmpegWasmUrl });
        ffmpegRef.current = ffmpeg;
      }

      setStatus("Preparando archivos para codificación...");
      const audioInputName = getAudioInputName(audioFile);
      
      // 7. Limpieza agresiva del sistema de archivos de FFmpeg para evitar fugas de memoria
      const filesToClean = [recordingFileName, audioInputName, "video.mp4"];
      for (const file of filesToClean) {
        try {
          await ffmpeg.deleteFile(file);
        } catch {
          // Ignorar si no existe
        }
      }

      await ffmpeg.writeFile(recordingFileName, new Uint8Array(await recordingBlob.arrayBuffer()));
      await ffmpeg.writeFile(audioInputName, new Uint8Array(await audioFile.arrayBuffer()));

      setStatus("Codificando a MP4 (H.264)...");
      
      // 8. Forzar SIEMPRE libx264. Eliminado -c:v copy para evitar VFR y fallos de tag avc1 en Safari/Chrome
      const videoCodecArgs = [
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-profile:v", "high",
        "-level:v", "3.1", "-tag:v", "avc1", "-pix_fmt", "yuv420p",
      ];

      const timeoutMs = Math.max(120_000, durationMs * 3);
      const exitCode = await ffmpeg.exec(
        [
          "-i", recordingFileName, "-i", audioInputName,
          "-map", "0:v:0", "-map", "1:a:0",
          ...videoCodecArgs,
          "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
          "-t", (durationMs / 1000).toFixed(3),
          "-brand", "mp42", "-movflags", "+faststart",
          "-f", "mp4", "video.mp4",
        ],
        timeoutMs
      );

      if (exitCode !== 0) {
        throw new Error(`FFmpeg falló (código ${exitCode}). Posible causa: formato de audio no soportado o timeout tras ${timeoutMs}ms.`);
      }

      setProgress(92);
      setStatus("Finalizando archivo de video...");

      // 9. Optimización de memoria: readFile ya devuelve Uint8Array en @ffmpeg/ffmpeg v0.12+
      const output = await ffmpeg.readFile("video.mp4");
      if (!(output instanceof Uint8Array) || output.byteLength < 12) {
        throw new Error("FFmpeg devolvió un archivo de video vacío o corrupto.");
      }

      // output ES el Uint8Array. No hacemos copias intermedias a ArrayBuffer ni Blob innecesarios.
      const mp4Bytes = new Uint8Array(output);
      const mp4 = new Blob([mp4Bytes], { type: "video/mp4" });

      // Limpieza posterior para no saturar la memoria WASM en exportaciones consecutivas
      try {
        await ffmpeg.deleteFile(recordingFileName);
        await ffmpeg.deleteFile(audioInputName);
        await ffmpeg.deleteFile("video.mp4");
      } catch {
        // Ignorar
      }

      if (saveHandle && writable && !saveError) {
        setStatus(`Guardando en ${saveHandle.name}...`);
        setProgress(95);
        try {
          await writable.write(mp4Bytes);
          setProgress(98);
          await writable.close();
          setProgress(100);
          setStatus(`Video guardado correctamente en ${saveHandle.name}`);
        } catch (caughtError) {
          saveError = caughtError;
          try {
            await writable.abort();
          } catch (abortError) {
            saveError = new Error(
              `${getErrorMessage(caughtError)} No se pudo cancelar: ${getErrorMessage(abortError)}`
            );
          }
        }
      }

      if (!saveHandle) {
        setStatus("Descargando archivo...");
        setProgress(98);
        downloadMp4(mp4);
        setProgress(100);
        setStatus("Descarga iniciada.");
      } else if (saveError) {
        downloadMp4(mp4);
        setProgress(100);
        setError(`No se pudo guardar en la ubicación elegida. Se descargó como respaldo. Detalle: ${getErrorMessage(saveError)}`);
      }

    } catch (caughtError) {
      if (caughtError instanceof DOMException && caughtError.name === "AbortError") {
        setStatus("");
        return;
      }
      setError(getErrorMessage(caughtError));
      setStatus("");
    } finally {
      // 10. Garantizar que el audio se detiene y resetea SIEMPRE, incluso en error
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      
      observerRef.current?.disconnect();
      observerRef.current = null;
      
      if (recorder?.state === "recording") recorder.stop();
      stream?.getVideoTracks().forEach((track) => track.stop());
      
      setIsExporting(false);
    }
  }, [
    audioFile,
    audioRef,
    backgroundImageUrl,
    dialogos,
    durationMs,
    isExporting,
    targetRef,
    // onPrepare, onPreparePlayback, onStart se manejan vía ref para estabilidad
  ]);

  return { exportVideo, isExporting, progress, error, status };
};
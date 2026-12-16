import fondo from "../../assets/fondo.jpg";
import { createDrawPanel } from "./renderVideoFrame";
import { wait } from "../utils/exportUtils";

const VIDEO_WIDTH = 720;
const VIDEO_HEIGHT = 1280;
const PANEL_HEIGHT = 1080;
const PANEL_TOP = (VIDEO_HEIGHT - PANEL_HEIGHT) / 2;
const TARGET_FPS = 24;
const FRAME_INTERVAL = 1000 / TARGET_FPS;
const VIDEO_BITS_PER_SECOND = 4_000_000;
const SAFETY_MARGIN_MS = 2000;

const MIME_TYPES = [
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
];

export interface SceneRecorderOptions {
  target: HTMLElement;
  audio: HTMLAudioElement;
  dialogos: string[];
  durationMs: number;
  backgroundImageUrl: string;
  backgroundZoom: number;
}

export interface SceneRecorder {
  /** Nombre con el que se debe escribir la grabación en FFmpeg (según el formato elegido) */
  readonly recordingFileName: string;
  /** Dibuja el primer frame y crea el MediaRecorder */
  begin: () => Promise<void>;
  start: () => void;
  /** Dibuja frames hasta que termina el audio. Avisa del avance de 0 a 1 */
  runUntilEnd: (onFraction: (fraction: number) => void) => Promise<void>;
  /** Detiene el audio y la grabación y devuelve el vídeo grabado (sin audio) */
  finish: () => Promise<Blob>;
  /** Libera observer, grabadora y pistas. Es seguro llamarlo varias veces */
  dispose: () => void;
}

const loadBackground = async (backgroundImageUrl: string) => {
  const image = new Image();
  image.crossOrigin = "anonymous"; // evita canvas "tainted"
  image.src = backgroundImageUrl && backgroundImageUrl !== fondo ? backgroundImageUrl : fondo;
  try {
    await image.decode();
  } catch {
    throw new Error("No se pudo cargar la imagen de fondo. Verifica la URL o la conexión.");
  }
  return image;
};

/** Convierte el SVG del personaje en una imagen que se pueda dibujar en el canvas. */
const createCharacterRenderer = (character: SVGSVGElement) => {
  const cache: { image: HTMLImageElement | null; dirty: boolean } = {
    image: null,
    dirty: true,
  };

  const render = async () => {
    const copy = character.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("width", "600");
    copy.setAttribute("height", "900");
    copy.querySelectorAll("image").forEach((img) => img.remove());

    const svgUrl = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml;charset=utf-8",
      }),
    );
    const img = new Image();
    img.src = svgUrl;
    try {
      await img.decode();
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
    cache.image = img;
    cache.dirty = false;
  };

  // Solo se vuelve a serializar el SVG cuando cambia algo en el personaje
  const observer = new MutationObserver(() => {
    cache.dirty = true;
  });
  observer.observe(character, { subtree: true, attributes: true, childList: true });

  return { cache, render, observer };
};

export const createSceneRecorder = async ({
  target,
  audio,
  dialogos,
  durationMs,
  backgroundImageUrl,
  backgroundZoom,
  
}: SceneRecorderOptions): Promise<SceneRecorder> => {
  const exportBackgroundImage = await loadBackground(backgroundImageUrl);

  const canvas = document.createElement("canvas");
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("No se pudo preparar el lienzo (canvas).");

  const character = target.querySelector("svg");
  if (!character) throw new Error("No se encontró el SVG del personaje.");

  const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) throw new Error("El navegador no soporta la grabación de video.");

  const characterRenderer = createCharacterRenderer(character);

  const drawPanel = createDrawPanel({
    context,
    exportBackgroundImage,
    characterCache: characterRenderer.cache,
    renderCharacterToImage: characterRenderer.render,
    PANEL_TOP,
    PANEL_HEIGHT,
    VIDEO_WIDTH,
    VIDEO_HEIGHT,
    dialogos,
    audio,
    durationMs,
    backgroundZoom,
  });

  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  let recordingPromise: Promise<Blob> | null = null;

  const begin = async () => {
    await drawPanel();

    stream = canvas.captureStream(TARGET_FPS);
    if (!stream.getVideoTracks()[0]) {
      throw new Error("No se pudo iniciar la captura del canvas.");
    }

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: VIDEO_BITS_PER_SECOND,
    });
    recorder = mediaRecorder;

    const chunks: BlobPart[] = [];
    recordingPromise = new Promise<Blob>((resolve, reject) => {
      mediaRecorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      });
      mediaRecorder.addEventListener(
        "error",
        (event) => {
          const error =
            (event as unknown as { error?: Error }).error ||
            new Error("Error desconocido de MediaRecorder");
          reject(error);
        },
        { once: true },
      );
      mediaRecorder.addEventListener(
        "stop",
        () => resolve(new Blob(chunks, { type: mimeType })),
        { once: true },
      );
    });
    // Evita "Unhandled Promise Rejection" si algo falla antes de esperar esta promesa
    recordingPromise.catch(() => {});
  };

  const start = () => {
    if (!recorder) throw new Error("La grabación no está preparada.");
    recorder.start(500);
  };

  const runUntilEnd = (onFraction: (fraction: number) => void) =>
    new Promise<void>((resolve, reject) => {
      const startTime = performance.now();
      const maxAllowedTime = durationMs + SAFETY_MARGIN_MS;
      let lastFrameTime = startTime;

      const loop = async (now: number) => {
        if (now - startTime > maxAllowedTime) {
          console.warn("Exportación detenida por timeout de seguridad.");
          resolve();
          return;
        }

        if (audio.ended || audio.currentTime * 1000 >= durationMs) {
          resolve();
          return;
        }

        if (now - lastFrameTime >= FRAME_INTERVAL) {
          lastFrameTime = now;
          try {
            await drawPanel();
            const elapsed = Math.min(audio.currentTime * 1000, durationMs);
            onFraction(Math.min(Math.max(elapsed / durationMs, 0), 1));
          } catch (error) {
            reject(error);
            return;
          }
        }
        window.requestAnimationFrame(loop);
      };
      window.requestAnimationFrame(loop);
    });

  const finish = async () => {
    if (!recorder || !recordingPromise) {
      throw new Error("La grabación no se inició.");
    }

    audio.pause();
    audio.currentTime = 0; // Resetear para futuras reproducciones
    await wait(550); // Esperar último chunk del MediaRecorder
    await drawPanel();

    characterRenderer.observer.disconnect();
    if (recorder.state === "recording") recorder.stop();

    const blob = await recordingPromise;
    if (blob.size === 0) throw new Error("La grabación resultó en un archivo vacío.");
    return blob;
  };

  const dispose = () => {
    characterRenderer.observer.disconnect();
    if (recorder?.state === "recording") recorder.stop();
    stream?.getVideoTracks().forEach((track) => track.stop());
  };

  return {
    recordingFileName: `recording.${mimeType.startsWith("video/mp4") ? "mp4" : "webm"}`,
    begin,
    start,
    runUntilEnd,
    finish,
    dispose,
  };
};

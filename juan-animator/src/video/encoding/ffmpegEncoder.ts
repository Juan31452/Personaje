import { FFmpeg } from "@ffmpeg/ffmpeg";
import ffmpegCoreUrl from "@ffmpeg/core?url";
import ffmpegWasmUrl from "@ffmpeg/core/wasm?url";
import { clamp } from "../utils/exportUtils";

const OUTPUT_FILE = "video.mp4";

export interface EncodeOptions {
  /** Grabación del canvas (sin audio) */
  recording: Blob;
  recordingFileName: string;
  audioFile: File;
  durationMs: number;
  onStatus: (text: string) => void;
  /** Avance de la codificación, de 0 a 1 */
  onProgress: (fraction: number) => void;
}

export interface Mp4Encoder {
  encode: (options: EncodeOptions) => Promise<Uint8Array<ArrayBuffer>>;
  dispose: () => void;
}

const getAudioInputName = (file: File) => {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const safe = ext && /^[a-z0-9]{1,8}$/.test(ext) ? ext : "audio";
  return `dialogue-input.${safe}`;
};

const VIDEO_CODEC_ARGS = [
  "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-profile:v", "high",
  "-level:v", "3.1", "-tag:v", "avc1", "-pix_fmt", "yuv420p",
];

/** Codificador MP4 (H.264 + AAC) basado en FFmpeg WASM. Reutiliza la instancia entre exportaciones. */
export const createMp4Encoder = (): Mp4Encoder => {
  let ffmpeg: FFmpeg | null = null;

  const getFFmpeg = async () => {
    if (ffmpeg) return ffmpeg;
    const instance = new FFmpeg();
    await instance.load({ coreURL: ffmpegCoreUrl, wasmURL: ffmpegWasmUrl });
    ffmpeg = instance;
    return instance;
  };

  const dispose = () => {
    ffmpeg?.terminate();
    ffmpeg = null;
  };

  const encode = async ({
    recording,
    recordingFileName,
    audioFile,
    durationMs,
    onStatus,
    onProgress,
  }: EncodeOptions) => {
    const instance = await getFFmpeg();
    const totalSeconds = Math.ceil(durationMs / 1000);

    // El handler se crea en cada exportación (usa la duración actual) y se quita al terminar
    const handleProgress = ({ progress, time }: { progress: number; time: number }) => {
      const fromTime = time / (durationMs * 1000);
      const bounded = clamp([fromTime, progress].find(Number.isFinite) ?? 0, 0, 1);
      const secs = Math.min(Math.floor(time / 1_000_000), totalSeconds);
      onStatus(`Codificando MP4: ${secs} / ${totalSeconds} s...`);
      onProgress(bounded);
    };
    instance.on("progress", handleProgress);

    const audioInputName = getAudioInputName(audioFile);
    const tempFiles = [recordingFileName, audioInputName, OUTPUT_FILE];

    const cleanFiles = async () => {
      for (const file of tempFiles) {
        try {
          await instance.deleteFile(file);
        } catch {
          // Ignorar si no existe
        }
      }
    };

    try {
      onStatus("Preparando archivos para codificación...");
      await cleanFiles(); // evita fugas de memoria entre exportaciones consecutivas

      await instance.writeFile(recordingFileName, new Uint8Array(await recording.arrayBuffer()));
      await instance.writeFile(audioInputName, new Uint8Array(await audioFile.arrayBuffer()));

      onStatus("Codificando a MP4 (H.264)...");
      const timeoutMs = Math.max(120_000, durationMs * 3);

      let exitCode: number;
      try {
        exitCode = await instance.exec(
          [
            "-i", recordingFileName, "-i", audioInputName,
            "-map", "0:v:0", "-map", "1:a:0",
            ...VIDEO_CODEC_ARGS,
            "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
            "-t", (durationMs / 1000).toFixed(3),
            "-brand", "mp42", "-movflags", "+faststart",
            "-f", "mp4", OUTPUT_FILE,
          ],
          timeoutMs,
        );
      } catch (execError) {
        // Tras un fallo o timeout la instancia queda inservible: se recrea en la próxima exportación
        dispose();
        throw execError;
      }

      if (exitCode !== 0) {
        throw new Error(
          `FFmpeg falló (código ${exitCode}). Posible causa: formato de audio no soportado o timeout tras ${timeoutMs}ms.`,
        );
      }

      onStatus("Finalizando archivo de video...");
      const output = await instance.readFile(OUTPUT_FILE);
      if (!(output instanceof Uint8Array) || output.byteLength < 12) {
        throw new Error("FFmpeg devolvió un archivo de video vacío o corrupto.");
      }
      return new Uint8Array(output);
    } finally {
      // Si la instancia se descartó (dispose), estas llamadas fallan en silencio
      instance.off("progress", handleProgress);
      await cleanFiles();
    }
  };

  return { encode, dispose };
};

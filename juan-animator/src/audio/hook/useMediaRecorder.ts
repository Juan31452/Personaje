import { useCallback, useEffect, useRef } from "react";
import { getSupportedMimeType } from "../utils";

interface UseMediaRecorderOptions {
  mimeType: string;
  onRecordingComplete: (blob: Blob) => void;
  onError: (message: string) => void;
}

export const useMediaRecorder = ({
  mimeType,
  onRecordingComplete,
  onError,
}: UseMediaRecorderOptions) => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Detiene todas las pistas del micrófono.
  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // Inicia la grabación.
  const startRecording = useCallback(async (): Promise<boolean> => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
        sampleRate: 44100,
        // Aislamiento de voz de Chrome: deja la voz y quita el ruido
        // de fondo. Donde no exista, el navegador lo ignora.
        voiceIsolation: true,
      } as MediaTrackConstraints,
    });

    streamRef.current = stream;

    const selectedMimeType = getSupportedMimeType(mimeType);

    const options: MediaRecorderOptions = {
      audioBitsPerSecond: 128000,
    };

    if (selectedMimeType) {
      options.mimeType = selectedMimeType;
    }

    const recorder = new MediaRecorder(stream, options);

    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const finalType =
        selectedMimeType ||
        chunksRef.current[0]?.type ||
        "audio/webm";

      const blob = new Blob(chunksRef.current, {
        type: finalType,
      });

      onRecordingComplete(blob);

      stopStream();
      mediaRecorderRef.current = null;
    };

    recorder.onerror = (event) => {
      const message =
        (event as ErrorEvent).error?.message || "Desconocido";

      onError(`Error en grabación: ${message}`);

      stopStream();
      mediaRecorderRef.current = null;
    };

    recorder.start(100);
    mediaRecorderRef.current = recorder;
    
    return true;
  } catch (error) {
    stopStream();

    onError(
      error instanceof Error
        ? error.message
        : "No se pudo acceder al micrófono",
    );
    
    return false;
  }
}, [mimeType, onRecordingComplete, onError, stopStream]);

  // Pausa la grabación.
  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.pause();
    }
  }, []);

  // Reanuda la grabación.
  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
    }
  }, []);

  // Finaliza la grabación.
  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }, []);

  // Limpieza al desmontar el hook.
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.onerror = null;
        recorder.stop();
      }

      stopStream();
    };
  }, [stopStream]);

  return {
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  };
};
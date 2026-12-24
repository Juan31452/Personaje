
import { useState, useRef, useCallback, useEffect } from "react";

import { useMediaRecorder } from "./useMediaRecorder";
import { useRecordingTimer } from "./useRecordingTimer";

import type {
  UseVoiceRecorderOptions,
  VoiceRecorderState,
} from "../types";

export const useVoiceRecorder = ({
  maxDuration = 0,
  mimeType = "audio/webm;codecs=opus",
}: UseVoiceRecorderOptions = {}) => {
  const [state, setState] = useState<VoiceRecorderState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    audioBlob: null,
    audioUrl: null,
    error: "",
  });

  const maxDurationTimerRef = useRef<number | null>(null);

  // Control del temporizador.
  const handleDurationChange = useCallback((duration: number) => {
    setState((prev) => ({ ...prev, duration }));
  }, []);

  const timer = useRecordingTimer(handleDurationChange);

  // Limpia el temporizador de duración máxima.
  const clearMaxDurationTimer = useCallback(() => {
    if (maxDurationTimerRef.current !== null) {
      clearTimeout(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
    }
  }, []);

  // Guarda el audio generado.
  const handleRecordingComplete = useCallback((blob: Blob) => {
    timer.stopTimer();
    clearMaxDurationTimer();

    const url = URL.createObjectURL(blob);

    setState((prev) => ({
      ...prev,
      isRecording: false,
      isPaused: false,
      audioBlob: blob,
      audioUrl: url,
    }));
  }, [timer.stopTimer, clearMaxDurationTimer]);

  // Gestiona los errores.
  const handleError = useCallback((message: string) => {
    timer.stopTimer();
    clearMaxDurationTimer();

    setState((prev) => ({
      ...prev,
      isRecording: false,
      isPaused: false,
      error: message,
    }));
  }, [timer.stopTimer, clearMaxDurationTimer]);

  // Control de la grabación.
  const mediaRecorder = useMediaRecorder({
    mimeType,
    onRecordingComplete: handleRecordingComplete,
    onError: handleError,
  });

  // Finaliza la grabación.
  const stopRecording = useCallback(() => {
    mediaRecorder.stopRecording();
    timer.stopTimer();
    clearMaxDurationTimer();
  }, [
    mediaRecorder.stopRecording,
    timer.stopTimer,
    clearMaxDurationTimer,
  ]);

  // Inicia la grabación.
  const startRecording = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      error: "",
    }));

    
    const started = await mediaRecorder.startRecording();
     
    if (!started) return;

    setState((prev) => ({
      ...prev,
      isRecording: true,
      isPaused: false,
      duration: 0,
      audioBlob: null,
      audioUrl: null,
    }));

    timer.startTimer();

    if (maxDuration > 0) {
      maxDurationTimerRef.current = window.setTimeout(() => {
        stopRecording();
      }, maxDuration);
    }
  }, [
    mediaRecorder.startRecording,
    timer.startTimer,
    maxDuration,
    stopRecording,
    
  ]);
  
  
  // Pausa la grabación.
  const pauseRecording = useCallback(() => {
    if (!state.isRecording || state.isPaused) return;

    mediaRecorder.pauseRecording();
    timer.pauseTimer();

    setState((prev) => ({
      ...prev,
      isPaused: true,
    }));
  }, [
    state.isRecording,
    state.isPaused,
    mediaRecorder.pauseRecording,
    timer.pauseTimer,
  ]);

  // Reanuda la grabación.
  const resumeRecording = useCallback(() => {
    if (!state.isRecording || !state.isPaused) return;

    mediaRecorder.resumeRecording();
    timer.resumeTimer();

    setState((prev) => ({
      ...prev,
      isPaused: false,
    }));
  }, [
    state.isRecording,
    state.isPaused,
    mediaRecorder.resumeRecording,
    timer.resumeTimer,
  ]);

  // Reinicia los datos de grabación.
  const resetRecording = useCallback(() => {
    clearMaxDurationTimer();
    timer.resetTimer();

    setState({
      isRecording: false,
      isPaused: false,
      duration: 0,
      audioBlob: null,
      audioUrl: null,
      error: "",
    });
  }, [clearMaxDurationTimer, timer.resetTimer]);

  // Limpieza al desmontar el componente.
  useEffect(() => {
    return () => {
      clearMaxDurationTimer();
      timer.stopTimer();
    };
  }, [clearMaxDurationTimer, timer.stopTimer]);

  // Libera la URL del audio anterior.
  useEffect(() => {
    return () => {
      if (state.audioUrl) {
        URL.revokeObjectURL(state.audioUrl);
      }
    };
  }, [state.audioUrl]);

  return {
    ...state,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
  };
};

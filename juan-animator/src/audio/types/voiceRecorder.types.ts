export interface UseVoiceRecorderOptions {
  /** Duración máxima de grabación en ms (0 = sin límite) */
  maxDuration?: number;

  /** Formato de audio preferido */
  mimeType?: string;
}

export interface VoiceRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: string;
}
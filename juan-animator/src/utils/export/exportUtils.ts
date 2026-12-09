export const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo exportar el video.";

export const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

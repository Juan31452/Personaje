import { getErrorMessage, isAbortError } from "../utils/exportUtils";

// ==========================================
// TIPOS (File System Access API)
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

/** Destino de guardado elegido por el usuario (handle es null si el navegador no ofrece selector). */
export interface SaveTarget {
  handle: SaveFileHandle | null;
  writable: SaveFileWritable | null;
  openError: unknown;
  finished: boolean;
}

export interface DeliveryReporter {
  status: (text: string) => void;
  progress: (percent: number) => void;
}

export type DeliveryResult =
  | { kind: "saved"; fileName: string }
  | { kind: "downloaded" }
  | { kind: "fallback"; error: unknown };

// ==========================================
// FUNCIONES
// ==========================================
export const downloadMp4 = (bytes: Uint8Array<ArrayBuffer>) => {
  const url = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "export.mp4";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/**
 * Abre el selector de archivos si existe. Si el usuario cancela, relanza el AbortError
 * para que quien llama termine la exportación sin mostrar un error.
 */
export const pickSaveTarget = async (): Promise<SaveTarget> => {
  const target: SaveTarget = {
    handle: null,
    writable: null,
    openError: null,
    finished: false,
  };

  const pickerWindow = window as WindowWithSavePicker;
  if (!pickerWindow.showSaveFilePicker) return target;

  try {
    target.handle = await pickerWindow.showSaveFilePicker({
      suggestedName: "export.mp4",
      types: [{ description: "Video MP4", accept: { "video/mp4": [".mp4"] } }],
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new Error(`Error al seleccionar destino: ${getErrorMessage(error)}`);
  }
  return target;
};

/** Abre el archivo para escritura. Devuelve false si la ubicación está bloqueada (se usará la descarga). */
export const openWritable = async (target: SaveTarget): Promise<boolean> => {
  if (!target.handle) return true;
  try {
    target.writable = await target.handle.createWritable();
    return true;
  } catch (error) {
    target.openError = error;
    return false;
  }
};

/** Libera el archivo destino si no llegó a cerrarse (por ejemplo, si la exportación falló antes de escribir). */
export const releaseSaveTarget = async (target: SaveTarget) => {
  if (!target.writable || target.finished) return;
  try {
    await target.writable.abort();
  } catch {
    // ya cerrado
  }
  target.finished = true;
};

/** Guarda el MP4 en el destino elegido o, si no es posible, lo descarga. */
export const deliverMp4 = async (
  target: SaveTarget,
  bytes: Uint8Array<ArrayBuffer>,
  report: DeliveryReporter,
): Promise<DeliveryResult> => {
  const { handle, writable } = target;
  let saveError = target.openError;

  if (handle && writable && !saveError) {
    report.status(`Guardando en ${handle.name}...`);
    report.progress(95);
    try {
      await writable.write(bytes);
      report.progress(98);
      await writable.close();
      target.finished = true;
      report.progress(100);
      report.status(`Video guardado correctamente en ${handle.name}`);
      return { kind: "saved", fileName: handle.name };
    } catch (caughtError) {
      saveError = caughtError;
      try {
        await writable.abort();
        target.finished = true;
      } catch (abortError) {
        saveError = new Error(
          `${getErrorMessage(caughtError)} No se pudo cancelar: ${getErrorMessage(abortError)}`,
        );
      }
    }
  }

  if (!handle) {
    report.status("Descargando archivo...");
    report.progress(98);
    downloadMp4(bytes);
    report.progress(100);
    report.status("Descarga iniciada.");
    return { kind: "downloaded" };
  }

  downloadMp4(bytes);
  report.progress(100);
  return { kind: "fallback", error: saveError };
};

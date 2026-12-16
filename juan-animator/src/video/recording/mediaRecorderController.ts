
export interface MediaRecorderController {
  start: () => void;
  stop: () => Promise<Blob>;
  dispose: () => void;
}

interface MediaRecorderControllerOptions {
  stream: MediaStream;
  mimeType: string;
  videoBitsPerSecond: number;
}

export const createMediaRecorderController = ({
  stream,
  mimeType,
  videoBitsPerSecond,
}: MediaRecorderControllerOptions): MediaRecorderController => {
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond,
  });

  const chunks: BlobPart[] = [];

  let recordingPromise: Promise<Blob> | null = null;
  let hasStarted = false;

  const start = () => {
    if (hasStarted) {
      throw new Error("La grabadora ya fue iniciada.");
    }

    hasStarted = true;
    chunks.length = 0;

    recordingPromise = new Promise<Blob>((resolve, reject) => {
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      });

      recorder.addEventListener(
        "error",
        (event) => {
          const error =
            (event as unknown as { error?: Error }).error ||
            new Error("Error desconocido de MediaRecorder");

          reject(error);
        },
        { once: true },
      );

      recorder.addEventListener(
        "stop",
        () => {
          resolve(new Blob(chunks, { type: mimeType }));
        },
        { once: true },
      );

      try {
        recorder.start(500);
      } catch (error) {
        reject(error);
      }
    });

    recordingPromise.catch(() => {});
  };

  const stop = async (): Promise<Blob> => {
    if (!recordingPromise) {
      throw new Error("La grabación no se inició.");
    }

    if (recorder.state !== "inactive") {
      recorder.stop();
    }

    const blob = await recordingPromise;

    if (blob.size === 0) {
      throw new Error("La grabación resultó en un archivo vacío.");
    }

    return blob;
  };

  const dispose = () => {
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
  };

  return {
    start,
    stop,
    dispose,
  };
};

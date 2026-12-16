 
interface FrameLoopOptions {
  audio: HTMLAudioElement;
  durationMs: number;
  targetFps: number;
  safetyMarginMs: number;
  drawFrame: () => Promise<void>;
}

export const createFrameLoop = ({
  audio,
  durationMs,
  targetFps,
  safetyMarginMs,
  drawFrame,
}: FrameLoopOptions) => {
  const frameInterval = 1000 / targetFps;

  let animationFrameId: number | null = null;
  let cancelCurrentLoop: (() => void) | null = null;
  let isRunning = false;

  const cancel = () => {
    if (!isRunning) return;

    isRunning = false;

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    cancelCurrentLoop?.();
    cancelCurrentLoop = null;
  };

  const runUntilEnd = (onFraction: (fraction: number) => void) => {
    if (isRunning) {
      return Promise.reject(
        new Error("El ciclo de grabación ya está en ejecución."),
      );
    }

    if (
      !Number.isFinite(durationMs) ||
      durationMs <= 0 ||
      !Number.isFinite(targetFps) ||
      targetFps <= 0
    ) {
      return Promise.reject(
        new Error("La configuración del ciclo de grabación no es válida."),
      );
    }

    isRunning = true;

    return new Promise<void>((resolve, reject) => {
      const startTime = performance.now();
      const maxAllowedTime = durationMs + safetyMarginMs;
      let lastFrameTime = startTime;
      let isDrawing = false;
      let settled = false;

      const finish = (error?: unknown) => {
        if (settled) return;

        settled = true;
        isRunning = false;
        animationFrameId = null;
        cancelCurrentLoop = null;

        if (error !== undefined) {
          reject(error);
        } else {
          resolve();
        }
      };

      cancelCurrentLoop = () => finish();

      const loop = async (now: number) => {
        if (!isRunning || settled) return;

        if (now - startTime > maxAllowedTime) {
          console.warn("Exportación detenida por timeout de seguridad.");
          finish();
          return;
        }

        if (audio.ended || audio.currentTime * 1000 >= durationMs) {
          finish();
          return;
        }

        if (now - lastFrameTime >= frameInterval && !isDrawing) {
          lastFrameTime = now;
          isDrawing = true;

          try {
            await drawFrame();

            if (!isRunning || settled) return;

            const elapsed = Math.min(
              audio.currentTime * 1000,
              durationMs,
            );

            onFraction(
              Math.min(Math.max(elapsed / durationMs, 0), 1),
            );
          } catch (error) {
            finish(error);
            return;
          } finally {
            isDrawing = false;
          }
        }

        if (isRunning && !settled) {
          animationFrameId = window.requestAnimationFrame(loop);
        }
      };

      animationFrameId = window.requestAnimationFrame(loop);
    });
  };

  return { runUntilEnd, cancel };
};

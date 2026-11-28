import { obtenerProgresoDialogo } from "../components/Dialogo";

export interface DrawPanelDeps {
  context: CanvasRenderingContext2D;
  exportBackgroundImage: HTMLImageElement;
  characterCache: { image: HTMLImageElement | null; dirty: boolean };
  renderCharacterToImage: () => Promise<void>;
  target: HTMLElement;
  targetBounds: DOMRect;
  scale: number;
  PANEL_TOP: number;
  PANEL_HEIGHT: number;
  VIDEO_WIDTH: number;
  VIDEO_HEIGHT: number;
  dialogos: string[];
  audio: HTMLAudioElement;
  durationMs: number;
}

export const createDrawPanel = (deps: DrawPanelDeps) => {
  return async () => {
    const {
      context,
      exportBackgroundImage,
      characterCache,
      renderCharacterToImage,
      target,
      scale,
      PANEL_TOP,
      PANEL_HEIGHT,
      VIDEO_WIDTH,
      VIDEO_HEIGHT,
      dialogos,
      audio,
      durationMs,
    } = deps;

    // ============================================
    // 1. RENDERIZAR FONDO + PERSONAJE
    // ============================================
    if (characterCache.dirty || !characterCache.image) {
      await renderCharacterToImage();
    }

    context.drawImage(exportBackgroundImage, 0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    const characterImage = characterCache.image;
    if (characterImage) {
      context.drawImage(characterImage, 0, PANEL_TOP, VIDEO_WIDTH, PANEL_HEIGHT);
    }

    // Verificar que el diálogo exista en el DOM (para saber si dibujarlo)
    const bubble = target.querySelector(".dialogo-bubble");
    if (!(bubble instanceof HTMLDivElement)) return;

    // Detectar si el diálogo está en posición "abajo"
    const wrapper = target.querySelector(".dialogo-wrapper");
    const isBelow = wrapper?.className.includes("dialogo-wrapper--abajo") ?? false;

    // ============================================
    // 2. ESTILOS DEL DIÁLOGO (ajusta aquí)
    // ============================================
    const backgroundColor = "rgba(255, 255, 255, 0.92)";
    const borderColor = "#1a1a1a";
    const borderWidth = 4;
    const borderRadius = 24;
    const textColor = "#000000";
    const activeColor = "#c2410c";
    const fontFamily = "system-ui, -apple-system, sans-serif";
    const fontWeight = 700;
    const activeWeight = 900;
    const shadowColor = "rgba(0, 0, 0, 0.35)";

    // ============================================
    // 3. DIMENSIONES Y POSICIÓN DE LA BURBUJA
    // ============================================
    const width = 600;   // Ancho fijo de la burbuja
    const height = 180;  // Alto fijo de la burbuja
    const x = (VIDEO_WIDTH - width) / 2; // Centrado horizontal
    const y = isBelow ? VIDEO_HEIGHT - 150 - height : 100; // Arriba o abajo

    // ============================================
    // 4. TIPOGRAFÍA (declara fontSize ANTES de lineHeight)
    // ============================================
    const fontSize = 30;
    const lineHeight = fontSize * 1.5;
    const padding = 30;

    // ============================================
    // 5. DIBUJAR BURBUJA (fondo + borde + sombra)
    // ============================================
    context.fillStyle = backgroundColor;
    context.strokeStyle = borderColor;
    context.lineWidth = borderWidth;
    context.shadowColor = shadowColor;
    context.shadowBlur = 24;
    context.shadowOffsetY = 8;
    context.beginPath();
    context.roundRect(x, y, width, height, borderRadius);
    context.fill();
    context.stroke();
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;

    // ============================================
    // 6. DIBUJAR PUNTA DE LA BURBUJA
    // ============================================
    const tipSize = 18;
    context.beginPath();
    if (isBelow) {
      // Punta hacia arriba (apunta al personaje que está debajo)
      context.moveTo(x + width / 2 - tipSize, y + 2);
      context.lineTo(x + width / 2 + tipSize, y + 2);
      context.lineTo(x + width / 2, y - tipSize);
    } else {
      // Punta hacia abajo (apunta al personaje que está debajo)
      context.moveTo(x + width / 2 - tipSize, y + height - 2);
      context.lineTo(x + width / 2 + tipSize, y + height - 2);
      context.lineTo(x + width / 2, y + height + tipSize);
    }
    context.closePath();
    context.fillStyle = backgroundColor;
    context.fill();

    // ============================================
    // 7. OBTENER TEXTO Y PALABRA ACTIVA
    // ============================================
    const expectedProgress = obtenerProgresoDialogo(
      dialogos,
      audio.currentTime * 1000,
      durationMs,
    );
    const currentDialog = dialogos[expectedProgress.dialogoIndex]?.trim() ?? "";
    const words = currentDialog.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;

    // ============================================
    // 8. WORD-WRAP MANUAL
    // ============================================
    context.textBaseline = "alphabetic";
    context.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    const measureWord = (w: string) => context.measureText(w).width;

    const maxWidth = width - padding * 2;
    const lines: { word: string; x: number; y: number; active: boolean }[] = [];
    let currentLine: string[] = [];
    let currentLineWidth = 0;
    let wordIdx = 0;

    const flushLine = () => {
      let lineX = x + padding;
      for (const w of currentLine) {
        lines.push({
          word: w,
          x: lineX,
          y: lineY,
          active: wordIdx === expectedProgress.palabraIndex,
        });
        lineX += measureWord(w + " ");
        wordIdx++;
      }
      currentLine = [];
      currentLineWidth = 0;
    };

    let lineY = y + padding + fontSize;

    for (const word of words) {
      const wordWidth = measureWord(word + " ");
      if (currentLineWidth + wordWidth > maxWidth && currentLine.length > 0) {
        flushLine();
        lineY += lineHeight;
      }
      currentLine.push(word);
      currentLineWidth += wordWidth;
    }
    flushLine();

    // ============================================
    // 9. DIBUJAR TEXTO PALABRA POR PALABRA
    // ============================================
    for (const line of lines) {
      context.font = `${line.active ? activeWeight : fontWeight} ${fontSize}px ${fontFamily}`;
      context.fillStyle = line.active ? activeColor : textColor;
      context.fillText(line.word, line.x, line.y);
    }
  };
};
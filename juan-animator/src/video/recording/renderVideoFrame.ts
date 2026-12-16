import { obtenerProgresoDialogo } from "../../components/Dialogo";

export interface DrawPanelDeps {
  context: CanvasRenderingContext2D;
  exportBackgroundImage: HTMLImageElement;
  characterCache: { image: HTMLImageElement | null; dirty: boolean };
  renderCharacterToImage: () => Promise<void>;
  PANEL_TOP: number;
  PANEL_HEIGHT: number;
  VIDEO_WIDTH: number;
  VIDEO_HEIGHT: number;
  dialogos: string[];
  audio: HTMLAudioElement;
  durationMs: number;
  backgroundZoom: number;
}

export const createDrawPanel = (deps: DrawPanelDeps) => {
  return async () => {
    const {
      context,
      exportBackgroundImage,
      characterCache,
      renderCharacterToImage,
      PANEL_TOP,
      PANEL_HEIGHT,
      VIDEO_WIDTH,
      VIDEO_HEIGHT,
      dialogos,
      audio,
      durationMs,
      backgroundZoom,
    } = deps;

    

    // ============================================
    // 1. RENDERIZAR FONDO + PERSONAJE
    // ============================================
    if (characterCache.dirty || !characterCache.image) {
      await renderCharacterToImage();
    }

    // Zoom exclusivo de la imagen de fondo
    context.save();

    context.translate(VIDEO_WIDTH / 2, VIDEO_HEIGHT / 2);
    context.scale(backgroundZoom / 100, backgroundZoom / 100);

    context.drawImage(
      exportBackgroundImage,
      -VIDEO_WIDTH / 2,
      -VIDEO_HEIGHT / 2,
      VIDEO_WIDTH,
      VIDEO_HEIGHT,
    );

    context.restore();

    // Juan mantiene su tamaño y posición originales
    const characterImage = characterCache.image;

    if (characterImage) {
      context.drawImage(
        characterImage,
        0,
        PANEL_TOP,
        VIDEO_WIDTH,
        PANEL_HEIGHT,
      );
    }

    // Verificar que el diálogo exista en el DOM
    const bubble = document.querySelector(".dialogo-bubble");
    if (!(bubble instanceof HTMLDivElement)) return;

    const wrapper = bubble.closest(".dialogo-wrapper");
    const isBelow = wrapper?.className.includes("dialogo-wrapper--abajo") ?? false;

    // ============================================
    // 2. ESTILOS Y DIMENSIONES BASE
    // ============================================
    const width = 600; // Ancho fijo
    const padding = 30;
    const borderRadius = 24;
    const fontSize = 30;
    const lineHeight = fontSize * 1.4; // 1.4 para un interlineado compacto y elegante
    
    const backgroundColor = "rgba(255, 255, 255, 0.85)";//se le agrega un poco de transparencia para suavizar el fondo
    const borderColor = "rgba(26, 26, 26, 0.9)"; // Borde también ligeramente suave
    const borderWidth = 3; // Un borde un poco más fino queda mejor con transparencia
    const textColor = "#000000";
    const activeColor = "#c2410c";
    const fontFamily = "system-ui, -apple-system, sans-serif";
    const fontWeight = 700;
    const activeWeight = 900;
    // ============================================
    // 3. OBTENER TEXTO Y PALABRA ACTIVA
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
    // 4. DRY RUN: CALCULAR ALTURA DINÁMICA
    // ============================================
    context.textBaseline = "alphabetic";
    context.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    const measureWord = (w: string) => context.measureText(w).width;
    const maxWidth = width - padding * 2;

    let dryLineCount = 1;
    let dryCurrentWidth = 0;

    for (const word of words) {
      const wWidth = measureWord(word + " ");
      if (dryCurrentWidth + wWidth > maxWidth && dryCurrentWidth > 0) {
        dryLineCount++;
        dryCurrentWidth = wWidth; // La nueva línea empieza con esta palabra
      } else {
        dryCurrentWidth += wWidth;
      }
    }

    // Limitamos a un máximo de líneas para evitar que la burbuja cubra toda la pantalla
    const maxLines = 4; 
    const finalLineCount = Math.min(dryLineCount, maxLines);
    
    // Altura dinámica: padding superior + (líneas * interlineado) + padding inferior + pequeño margen extra
    const height = (padding * 2) + (finalLineCount * lineHeight) + 10;
    
    // Posición Y ajustada a la nueva altura dinámica
    const x = (VIDEO_WIDTH - width) / 2;
    const y = isBelow ? VIDEO_HEIGHT - 150 - height : 100;

    // ============================================
    // 5. DIBUJAR BURBUJA (con altura dinámica)
    // ============================================
    context.save();
    
    context.shadowColor = "rgba(0, 0, 0, 0.35)";
    context.shadowBlur = 24;
    context.shadowOffsetY = 8;
    
    context.beginPath();
    context.roundRect(x, y, width, height, borderRadius);
    context.fillStyle = backgroundColor;
    context.fill();
    
    // Limpiar sombra para el borde (se ve más nítido)
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;
    
    context.strokeStyle = borderColor;
    context.lineWidth = borderWidth;
    context.stroke();

    // ============================================
    // 6. DIBUJAR PUNTA DE LA BURBUJA (con borde)
    // ============================================
    const tipSize = 18;
    context.beginPath();
    if (isBelow) {
      // Punta hacia arriba (solapa 2px para evitar grietas)
      context.moveTo(x + width / 2 - tipSize, y + 2);
      context.lineTo(x + width / 2 + tipSize, y + 2);
      context.lineTo(x + width / 2, y - tipSize);
    } else {
      // Punta hacia abajo
      context.moveTo(x + width / 2 - tipSize, y + height - 2);
      context.lineTo(x + width / 2 + tipSize, y + height - 2);
      context.lineTo(x + width / 2, y + height + tipSize);
    }
    context.closePath();
    context.fillStyle = backgroundColor;
    context.fill();
    context.stroke(); // Borde en la punta

    // ============================================
    // 7. WORD-WRAP REAL Y DIBUJO DE TEXTO
    // ============================================
    const lines: { word: string; x: number; y: number; active: boolean }[] = [];
    let currentLineWords: string[] = [];
    let currentLineWidth = 0;
    let wordIdx = 0;
    let currentLineY = y + padding + fontSize;

    const flushLine = () => {
      let lineX = x + padding;
      for (const w of currentLineWords) {
        lines.push({
          word: w,
          x: lineX,
          y: currentLineY,
          active: wordIdx === expectedProgress.palabraIndex,
        });
        lineX += measureWord(w + " ");
        wordIdx++;
      }
      currentLineWords = [];
      currentLineWidth = 0;
    };

    for (const word of words) {
      const wordWidth = measureWord(word + " ");
      if (currentLineWidth + wordWidth > maxWidth && currentLineWords.length > 0) {
        flushLine();
        currentLineY += lineHeight;
      }
      currentLineWords.push(word);
      currentLineWidth += wordWidth;
    }
    flushLine(); // Dibujar la última línea

    // Renderizar palabra por palabra
    for (const line of lines) {
      context.font = `${line.active ? activeWeight : fontWeight} ${fontSize}px ${fontFamily}`;
      context.fillStyle = line.active ? activeColor : textColor;
      context.fillText(line.word, line.x, line.y);
    }

    context.restore();
  };
};
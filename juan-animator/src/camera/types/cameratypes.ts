// components/JuanSalazar/camera.ts

export interface CameraView {
  rotate: number;      // Rotación en grados
  skewX: number;       // Inclinación horizontal (perspectiva)
  skewY: number;       // Inclinación vertical
  scaleX: number;      // Escala horizontal
  scaleY: number;      // Escala vertical
  translateX: number;  // Paneo horizontal
  translateY: number;  // Paneo vertical
}


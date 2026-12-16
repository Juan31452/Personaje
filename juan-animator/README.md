# Juan Animator 🎬

**Juan Animator** es una aplicación web desarrollada con **React y TypeScript** para crear presentaciones audiovisuales con Juan Salazar, un personaje 2D construido con SVG.

La aplicación permite preparar o grabar una voz, asociarla a un diálogo, configurar gestos y movimientos del personaje, personalizar el fondo y exportar la composición como vídeo MP4.

El proyecto busca construir un sistema de animación propio e independiente de plataformas externas de generación de vídeo.

## ✨ Funcionalidades

### 🎙️ Audio y diálogo
- Importación de archivos de audio desde el equipo.
- Grabación de voz directamente desde el micrófono.
- Controles para pausar, reanudar y finalizar una grabación.
- Previsualización del audio grabado antes de utilizarlo.
- Reproducción y control del audio dentro del editor.
- Análisis de intensidad sonora para animar la apertura de la boca.
- Asociación del texto con la reproducción y seguimiento de la palabra activa.
- División del diálogo en fragmentos para su presentación.

### 🤖 Personaje y animación
- Personaje 2D construido mediante componentes SVG.
- Movimiento de boca basado en la intensidad del audio.
- Parpadeo automático.
- Inclinación y movimiento de cabeza.
- Diferentes poses y gestos de brazos y manos.
- Selección de varios gestos y reproducción en el orden elegido.
- Secuencias de gestos coordinadas con la reproducción del audio.
- Diferentes encuadres o vistas de cámara.

### 🗣️ Voz sintética (TTS)
- Editor independiente para preparar diálogos con voz sintética.
- Posibilidad de aplicar al editor principal el texto y el audio preparados en el panel TTS.

### 🎨 Personalización de escena
- Importación de una imagen como fondo.
- Control de zoom del fondo.
- Restauración del fondo original.
- Visualización del diálogo mediante burbujas de texto.
- Configuración de gestos y movimientos desde el panel del editor.

### 🎥 Exportación de vídeo
El sistema de exportación está dividido en módulos con responsabilidades específicas:

1. Prepara la escena y los recursos gráficos.
2. Renderiza el personaje, el fondo y el diálogo sobre un `canvas`.
3. Captura los fotogramas mediante `MediaRecorder`.
4. Recorre la escena sincronizando el dibujo con el tiempo del audio.
5. Codifica la grabación junto con el audio original mediante FFmpeg WebAssembly.
6. Genera un archivo MP4 y permite guardarlo o descargarlo.

**Parámetros actuales de exportación:**
- Resolución del lienzo: **720 × 1280 píxeles**.
- Frecuencia objetivo de captura: **24 FPS**.
- Vídeo final: **MP4 con H.264**.
- Audio final: **AAC, 48 kHz, estéreo, 128 kbps**.
- Codificación en el navegador mediante **FFmpeg WebAssembly**.

El navegador puede grabar temporalmente la escena en MP4 o WebM, según los formatos admitidos por `MediaRecorder`. Esa grabación se utiliza como entrada para generar el MP4 final.

El guardado utiliza el selector de archivos cuando está disponible. Si no lo está, se inicia una descarga; también existe una descarga de respaldo si falla el guardado en la ubicación elegida.

## ⚠️ Limitaciones actuales

- La apertura de la boca responde a la intensidad del sonido; no es todavía una sincronización fonética completa.
- Los gestos se configuran mediante poses y secuencias. No equivalen a una captura completa de movimiento humano.
- La grabación de voz depende del permiso de acceso al micrófono y de la compatibilidad del navegador con `MediaRecorder`.
- El audio, el texto y el fondo personalizado se mantienen en la sesión actual; no se guardan como un proyecto persistente.
- La exportación requiere recursos del navegador y puede tardar según la duración del audio y el rendimiento del equipo.
- La primera exportación puede tardar más porque FFmpeg WebAssembly debe inicializarse.

## 🛠️ Tecnologías

| Tecnología | Utilización |
|---|---|
| React 19 | Interfaz y componentes |
| TypeScript | Tipado y lógica de la aplicación |
| Vite 8 | Servidor de desarrollo y compilación |
| SVG | Construcción visual del personaje |
| Web Audio API | Análisis de intensidad del audio |
| MediaDevices API | Acceso al micrófono |
| MediaRecorder API | Grabación de voz y captura de vídeo |
| Canvas API | Composición y renderizado de fotogramas |
| FFmpeg WebAssembly | Codificación del MP4 final |
| html-to-image | Captura gráfica |
| Oxlint | Análisis estático del código |

## 📋 Requisitos

- Node.js **20.19 o superior**, o **22.12 o superior**.
- npm.
- Navegador moderno con soporte para:
  - Web Audio API.
  - `navigator.mediaDevices.getUserMedia`.
  - MediaRecorder.
  - Canvas y `captureStream`.
  - WebAssembly.

Para grabar voz, el navegador debe permitir el acceso al micrófono. En general, esta función requiere un contexto seguro, como HTTPS o `localhost`.

## 🚀 Instalación

Clonar el repositorio:

```bash
git clone https://github.com/Juan31452/Personaje.git
```

Entrar en la aplicación:

```bash
cd Personaje/juan-animator
```

Instalar dependencias:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador la dirección que indique Vite, normalmente:

```text
http://localhost:5173
```

## 🎮 Flujo de uso

1. Importar un archivo de audio o grabar la voz desde el micrófono.
2. Si se graba desde el editor, escuchar la previsualización y seleccionar **Usar en personaje**.
3. Escribir el diálogo que acompañará la presentación.
4. Opcionalmente, abrir el panel TTS para preparar texto y voz sintética.
5. Seleccionar los gestos del personaje y el orden en que deben reproducirse.
6. Configurar el movimiento o encuadre de cámara.
7. Importar un fondo personalizado y ajustar su zoom si se desea.
8. Pulsar **Hablar** para reproducir el audio y la animación.
9. Pulsar **Exportar MP4** para generar el vídeo.

## 🏗️ Arquitectura del proyecto

El código está organizado por responsabilidades. La interfaz, los hooks de interacción, las partes visuales del personaje y el proceso de exportación están separados para facilitar el mantenimiento y la evolución del proyecto.

### Estructura principal

```text
src/
├── Hook/                  # Hooks de audio, gestos, cámara y grabación de voz
├── assets/                # Recursos gráficos
├── components/             # Componentes principales de la aplicación
│   └── panel/              # Secciones y controles del panel del editor
├── extras/                 # Definiciones de poses y movimientos
├── parts/                  # Partes SVG que componen a Juan Salazar
├── style/                  # Hojas de estilo de los componentes
├── types/                  # Tipos compartidos del personaje
└── video/
    ├── encoding/            # Codificación final mediante FFmpeg
    ├── hook/                # Hook que coordina la exportación
    ├── recording/           # Preparación y captura de la escena
    ├── saving/              # Guardado y descarga del archivo
    ├── types/               # Tipos y configuración de exportación
    └── utils/               # Utilidades del proceso de exportación
```

### Componentes principales

- `App.tsx`: coordina el editor, el audio, los gestos y la personalización.
- `AudioManager.tsx`: administra el audio, el diálogo, la reproducción y la exportación.
- `EditorLayout.tsx`: organiza la interfaz del editor.
- `JuanSalazar.tsx`: compone y muestra al personaje.
- `Dialogo.tsx`: presenta el diálogo y resalta la palabra activa.
- `Panel.tsx`: agrupa los controles del editor.
- `TTSEditor.tsx`: permite preparar texto y voz sintética.
- `ImageLoader.tsx`: gestiona la imagen de fondo y su zoom.

### Hooks principales

- `useAudioMouth`: analiza el audio para controlar el movimiento de la boca.
- `useGesture`: gestiona el estado y las transiciones de los gestos.
- `useGestureSequence`: organiza y reproduce secuencias de poses.
- `useArmGesture`: controla movimientos de brazos.
- `useHeadTilt`: gestiona la inclinación de la cabeza.
- `useBlink`: controla el parpadeo.
- `useVoiceRecorder`: gestiona la grabación de voz desde el micrófono.
- `useTextToSpeech`: integra la funcionalidad de voz sintética.
- `useEditorUI`: centraliza estados de la interfaz y opciones visuales.
- `useVideoExport`: coordina el proceso completo de exportación.

### Sistema de exportación de vídeo

La carpeta `src/video/` contiene el flujo de exportación, separado en módulos:

| Módulo | Responsabilidad |
|---|---|
| `hook/useVideoExport.ts` | Orquesta las fases de exportación y gestiona el estado y el progreso. |
| `recording/sceneRecorder.ts` | Prepara la escena y coordina la captura. |
| `recording/renderVideoFrame.ts` | Dibuja el fondo, el personaje y el diálogo en el canvas. |
| `recording/frameLoop.ts` | Programa los fotogramas y sincroniza la captura con el audio. |
| `recording/mediaRecorderController.ts` | Encapsula el ciclo de vida de `MediaRecorder`. |
| `encoding/ffmpegEncoder.ts` | Combina la grabación y el audio para generar el MP4 final. |
| `saving/saveFile.ts` | Gestiona el destino de guardado y la descarga de respaldo. |
| `types/exportTypes.ts` | Define la configuración compartida de la escena de exportación. |
| `utils/exportUtils.ts` | Contiene utilidades comunes del proceso. |

El flujo general es:

```text
useVideoExport
      │
      ├── Selección del destino
      │
      ├── sceneRecorder
      │      ├── renderVideoFrame
      │      ├── frameLoop
      │      └── mediaRecorderController
      │
      ├── ffmpegEncoder
      │
      └── saveFile
```

La configuración de exportación se comparte mediante los tipos definidos en `video/types/exportTypes.ts`, evitando que cada módulo tenga que definir por separado la configuración de la escena.

## 📦 Scripts disponibles

```bash
npm run dev
```
Inicia el servidor de desarrollo.

```bash
npm run build
```
Ejecuta la comprobación de TypeScript y genera la compilación de producción.

```bash
npm run lint
```
Ejecuta Oxlint para analizar el código.

```bash
npm run preview
```
Permite previsualizar localmente la compilación de producción.

## 🔭 Evolución del proyecto

Juan Animator continúa en desarrollo. Las líneas de evolución contempladas incluyen:

- Mejorar la naturalidad y expresividad de los movimientos.
- Perfeccionar la sincronización entre voz, gestos y expresiones.
- Ampliar el control de cabeza, torso, brazos y manos.
- Investigar la captura de movimientos de una persona y su reproducción mediante el personaje.
- Explorar un sistema de animación basado en datos de movimiento.
- Seguir mejorando la estabilidad, el rendimiento y la calidad de la exportación.

Estas líneas representan objetivos de evolución y no funcionalidades que deban considerarse terminadas.

## 👨‍💻 Autor

**Juan Carlos Salazar**

Proyecto personal de desarrollo e investigación en animación 2D, React, TypeScript y tecnologías web aplicadas a la creación de contenido audiovisual.

GitHub: https://github.com/Juan31452/Personaje

---

*Juan Animator: un personaje, una voz y un sistema de animación construido desde cero.*

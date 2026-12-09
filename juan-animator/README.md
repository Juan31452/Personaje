# Juan Animator 🎬

**Juan Animator** es una aplicación web desarrollada con React y TypeScript para animar a Juan Salazar, un personaje ilustrado en 2D mediante SVG.

El proyecto permite generar presentaciones animadas a partir de archivos de audio, sincronizar movimientos del personaje con la reproducción, mostrar diálogos y exportar el resultado como vídeo MP4.

El objetivo es construir un sistema de animación independiente, flexible y ampliable, sin depender de plataformas externas de generación de vídeo.

## ✨ Funcionalidades

### 🎙️ Gestión de audio y diálogo
- Importación de archivos de audio desde el equipo.
- Reproducción y control del audio.
- Análisis de intensidad sonora para controlar la apertura de la boca.
- Sincronización del texto con el tiempo de reproducción.
- Seguimiento de palabras activas dentro del diálogo.
- División automática del texto en fragmentos.

### 🤖 Animación del personaje
- Personaje 2D construido mediante componentes SVG.
- Movimiento de boca basado en el volumen del audio.
- Parpadeo automático.
- Inclinación y movimiento de cabeza.
- Diferentes poses y gestos de brazos y manos.
- Transiciones entre gestos.
- Secuencias de gestos sincronizadas con la duración del audio.

### 🗣️ Generación de voz TTS
- Panel independiente para trabajar con voz sintética.
- Preparación de diálogos.
- Integración del audio generado con el sistema de reproducción.
- Incorporación del texto y audio al flujo de animación.

### 🎨 Personalización
- Selección de gestos del personaje.
- Configuración de movimientos de cabeza.
- Cambio de imagen de fondo.
- Restauración del fondo original.
- Visualización de diálogos mediante burbujas de texto.

### 🎥 Exportación de vídeo
- Captura de la escena animada.
- Integración del audio original.
- Codificación mediante FFmpeg WebAssembly.
- Exportación en formato MP4.
- Guardado mediante selector de archivos cuando el navegador lo permite.
- Descarga automática como alternativa.

**Características de exportación documentadas:**
- Resolución: 720 × 1280 píxeles.
- Vídeo: H.264.
- Audio: AAC.
- Frecuencia: 10 FPS.

### ⚠️ Limitaciones actuales

- La apertura de la boca responde a la intensidad del sonido, no a una sincronización fonética completa.
- Los gestos se seleccionan y organizan mediante secuencias; no representan todavía una captura completa de movimientos humanos.
- El audio, el texto y las imágenes personalizadas permanecen en la sesión actual del navegador.
- La primera exportación puede tardar más debido a la inicialización de FFmpeg WebAssembly.

## 🛠️ Tecnologías

| Tecnología | Utilización |
|---|---|
| React 19 | Interfaz y componentes |
| TypeScript | Tipado y lógica |
| Vite 8 | Desarrollo y compilación |
| SVG | Construcción y animación del personaje |
| Web Audio API | Análisis del sonido |
| MediaRecorder | Captura de la escena |
| Canvas | Procesamiento de vídeo |
| FFmpeg WebAssembly | Codificación MP4 |
| html-to-image | Captura gráfica |

## 📋 Requisitos

- Node.js 20.19 o superior, o 22.12 o superior.
- npm.
- Navegador moderno compatible con:
  - Web Audio API.
  - MediaRecorder.
  - Canvas captureStream.
  - WebAssembly.

## 🚀 Instalación

Clonar el repositorio:

```bash
git clone https://github.com/Juan31452/Personaje.git
```

Entrar en el proyecto:

```bash
cd Personaje/juan-animator
```

Instalar dependencias:

```bash
npm install
```

Iniciar el servidor:

```bash
npm run dev
```

Abrir la dirección indicada por Vite, normalmente:

```text
http://localhost:5173
```

## 🎮 Cómo utilizarlo

1. Importar un archivo de audio.
2. Escribir el diálogo que acompañará la presentación.
3. Opcionalmente, abrir el panel TTS para preparar voz sintética.
4. Seleccionar los gestos del personaje.
5. Configurar el movimiento de cabeza.
6. Personalizar el fondo si es necesario.
7. Pulsar **Hablar** para reproducir el audio y visualizar la animación.
8. Pulsar **Exportar MP4** para generar el vídeo.

## 🏗️ Arquitectura del proyecto

La aplicación está organizada por responsabilidades para separar la interfaz, el control del audio, la animación y la exportación.

### Componentes principales

- `App.tsx`: punto de entrada y coordinación general.
- `AudioManager.tsx`: gestión del audio, diálogo, reproducción y exportación.
- `EditorLayout.tsx`: distribución de la interfaz del editor.
- `JuanSalazar.tsx`: representación visual del personaje.
- `Dialogo.tsx`: presentación y seguimiento del texto.
- `Panel.tsx`: controles de animación y configuración.
- `TTSEditor.tsx`: interfaz para trabajar con voz sintética.

### Hooks y lógica

- `useAudioMouth`: análisis de intensidad sonora y movimiento de boca.
- `useGestureSequence`: gestión y sincronización de secuencias de gestos.
- `useVideoExport`: coordinación del proceso de exportación.
- `useEditorUI`: estado de la interfaz y personalización.
- `useTalking`: lógica relacionada con el habla.
- `useBlink`: control del parpadeo.
- `useHeadTilt`: movimiento de cabeza.

### Sistema de exportación

La exportación está separada en módulos especializados dentro de `utils/export/`, responsables de:

- Preparar y grabar la escena.
- Procesar el audio y el vídeo.
- Codificar el archivo mediante FFmpeg.
- Gestionar el destino de guardado y la descarga.

## 📦 Scripts disponibles

```bash
npm run dev
```
Inicia el servidor de desarrollo.

```bash
npm run build
```
Comprueba TypeScript y genera la compilación de producción.

```bash
npm run lint
```
Ejecuta el análisis estático con Oxlint.

```bash
npm run preview
```
Permite visualizar la compilación de producción.

## 🔭 Evolución del proyecto

Juan Animator está concebido como un sistema de animación independiente y ampliable.

Las líneas de evolución incluyen:

- Mejorar la naturalidad de los movimientos.
- Perfeccionar la sincronización entre voz y expresiones.
- Incorporar captura de movimientos humanos.
- Reproducir movimientos grabados y aplicarlos al personaje.
- Mejorar el control de cabeza, torso, brazos y manos.
- Evolucionar hacia un sistema de animación basado en datos de movimiento.
- Mejorar la calidad y fluidez de los vídeos exportados.

## 👨‍💻 Autor

**Juan Carlos Salazar**

Proyecto personal de desarrollo e investigación en animación 2D, React, TypeScript y tecnologías web aplicadas a la creación de contenido audiovisual.

GitHub: https://github.com/Juan31452/Personaje

---

*Juan Animator: un personaje, una voz y un sistema de animación construido desde cero.*
# Juan Animator

Editor web para crear vídeos verticales con **Juan Salazar**, un personaje 2D animado en SVG que habla, gesticula y se mueve según el texto que escribes. Con él produzco los vídeos que publico en [LinkedIn](https://www.linkedin.com/in/juancarlos1011/), [YouTube](https://www.youtube.com/@jcs1011) y TikTok.

La idea central: **el texto mueve al personaje**. Escribes el diálogo, una voz TTS lo lee y los gestos se activan solos al detectar saludos, preguntas, exclamaciones y palabras clave. Al final exportas un MP4 vertical listo para publicar, generado en el propio navegador, sin servidor.

## Qué hace

- Personaje 2D modular en SVG: cabeza, torso, brazos y manos por piezas, con parpadeo y movimientos de cabeza.
- Gestos automáticos desde el texto: saludar, pensar, señalar, levantar las cejas y cruzar los brazos, con las palabras clave centralizadas en un solo archivo.
- Voz con TTS del navegador o grabación con micrófono, y boca sincronizada con el audio.
- Escenarios de fondo intercambiables desde un catálogo.
- Exportación a MP4 720×1280 en el cliente con FFmpeg WebAssembly.
- Backend con API REST que guarda el personaje y sus poses en PostgreSQL; el frontend las lee al arrancar y usa las locales como respaldo si la API no responde.

## Tecnologías

**Frontend** (`juan-animator/`): React 19, TypeScript, Vite, SVG, Web Audio API, MediaRecorder y FFmpeg WASM.

**Backend** (`backend/`): Python, FastAPI, SQLAlchemy, Alembic y PostgreSQL.

## Estructura

```text
Personaje/
├── juan-animator/   # Frontend: editor, personaje, gestos, audio, cámara, vídeo y escenarios
└── backend/         # Backend: API FastAPI con personajes y poses en PostgreSQL
```

## Cómo arrancarlo

Frontend:

```bash
cd juan-animator
npm install
npm run dev
```

Backend (opcional, el frontend funciona sin él):

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
python -m app.seed.seed_poses
uvicorn app.main:app --reload
```

El backend necesita un archivo `.env` con `DATABASE_URL` apuntando a tu PostgreSQL.

## Autor

Juan Carlos Salazar, desarrollador web en Sevilla. Documento la construcción de esta herramienta en vídeo, carpeta a carpeta, en mis redes.

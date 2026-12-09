import type { FC } from "react";
import "../style/Dialogo.css";

interface DialogoProps {
  texto: string;
  palabraActiva?: number;
  visible?: boolean;
  animar?: boolean;
  posicion?: "arriba" | "abajo" | "izquierda" | "derecha";
}

export const dividirDialogos = (texto: string, palabrasPorFragmento = 12) => {
  const parrafos = texto
    .split(/\n+/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean);
  const fragmentos: string[] = [];

  for (const parrafo of parrafos) {
    const frases = parrafo.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) ?? [parrafo];

    for (const frase of frases) {
      const palabras = frase.trim().split(/\s+/).filter(Boolean);
      for (let indice = 0; indice < palabras.length; indice += palabrasPorFragmento) {
        const fragmento = palabras
          .slice(indice, indice + palabrasPorFragmento)
          .join(" ")
          .trim();
        if (fragmento) fragmentos.push(fragmento);
      }
    }
  }

  return fragmentos;
};

export const obtenerProgresoDialogo = (
  dialogos: string[],
  tiempoActualMs: number,
  duracionMs: number,
  factorCalibracion: number = 1.0,
  compensacionInicioMs: number = 0, // 👈 NUEVO: Para silencios iniciales del audio
) => {
  if (dialogos.length === 0 || duracionMs <= 0 || !Number.isFinite(tiempoActualMs)) {
    return { dialogoIndex: 0, palabraIndex: 0 };
  }

  // 👇 CONFIGURACIÓN REEQUILIBRADA (Frena el inicio, mantiene el final)
  const CONFIG = {
    pesoBaseArticulacion: 0.9, // 👈 AUMENTADO: Antes 0.4. Ahora cada palabra tiene un "costo" mínimo de tiempo.
    pesoPorSilaba: 0.7,        // 👈 REDUCIDO: Antes 1.0. Compensa el aumento de la base.
    pausaPunto: 1.8,           // 👈 REDUCIDO: Antes 2.5. Evita que el final "absorba" demasiado tiempo.
    pausaComa: 0.7,            // 👈 REDUCIDO: Antes 1.0. Pausas más naturales.
  };

  const palabrasPorDialogo = dialogos.map((texto) =>
    texto.split(/\s+/).filter(Boolean),
  );

  const pesosPorDialogo = palabrasPorDialogo.map((palabras) =>
    palabras.map((palabra) => {
      const silabas = palabra.match(/[aeiouáéíóúü]+/gi)?.length ?? 0;
      
      const esPunto = /[.!?…]["')\]]*$/.test(palabra);
      const esComa = /[,;:]["')\]]*$/.test(palabra);
      
      const pausa = esPunto ? CONFIG.pausaPunto : esComa ? CONFIG.pausaComa : 0;

      // Fórmula: Cada palabra cuesta un mínimo, más sus sílabas, más la pausa si la tiene
      const peso = CONFIG.pesoBaseArticulacion + (silabas * CONFIG.pesoPorSilaba) + pausa;
      
      return peso;
    }),
  );

  const pesos = pesosPorDialogo.map((palabras) =>
    palabras.reduce((total, peso) => total + peso, 0),
  );

  const pesoTotal = pesos.reduce((total, peso) => total + peso, 0);

  if (pesoTotal <= 0) {
    return { dialogoIndex: 0, palabraIndex: 0 };
  }

  // 1. Aplicamos compensación de inicio (silencios en el audio)
  const tiempoAjustado = Math.max(0, tiempoActualMs - compensacionInicioMs);
  const duracionAjustada = Math.max(0, duracionMs - compensacionInicioMs);

  if (duracionAjustada <= 0) {
    return { dialogoIndex: 0, palabraIndex: 0 };
  }

  // 2. Calibración lineal (factor 1.0 = velocidad normal)
  const factorSeguro = Math.max(0.5, Math.min(2.0, factorCalibracion));
  const duracionEfectivaMs = duracionAjustada / factorSeguro;

  // 3. Progreso lineal (0 a 1)
  const progreso = Math.min(1, Math.max(0, tiempoAjustado / duracionEfectivaMs));
  const pesoObjetivo = progreso * pesoTotal;

  let pesoAcumulado = 0;

  for (let indice = 0; indice < pesos.length; indice++) {
    const pesoAnterior = pesoAcumulado;
    pesoAcumulado += pesos[indice];

    if (pesoObjetivo < pesoAcumulado || indice === pesos.length - 1) {
      const pesoLocal = pesoObjetivo - pesoAnterior;
      let acumuladoPalabras = 0;
      const palabras = pesosPorDialogo[indice];

      for (let j = 0; j < palabras.length; j++) {
        acumuladoPalabras += palabras[j];

        if (pesoLocal < acumuladoPalabras || j === palabras.length - 1) {
          return {
            dialogoIndex: indice,
            palabraIndex: j,
          };
        }
      }
    }
  }

  const ultimoDialogo = pesosPorDialogo.length - 1;
  return {
    dialogoIndex: ultimoDialogo,
    palabraIndex: Math.max(0, pesosPorDialogo[ultimoDialogo].length - 1),
  };
};

const Dialogo: FC<DialogoProps> = ({
  texto,
  palabraActiva = -1,
  visible = true,
  animar = true,
  posicion = "arriba",
}) => {
  if (!visible) return null;

  const palabras = texto.split(/\s+/).filter(Boolean);

  return (
    <div className={`dialogo-wrapper dialogo-wrapper--${posicion}`}>
      {/* 👇 NUEVO: wrapper interno para la animación */}
      <div className={animar ? "dialogo-inner" : "dialogo-inner--no-anim"}>
        <div className="dialogo-bubble">
          {palabras.map((palabra, indice) => {
            const esPalabraActiva = indice === palabraActiva;
            return (
              <span key={indice}>
                <span
                  className={`dialogo-palabra ${
                    esPalabraActiva
                      ? `dialogo-palabra-activa ${animar ? "dialogo-palabra-animada" : ""}`
                      : ""
                  }`.trim()}
                >
                  {palabra}
                </span>
                {indice < palabras.length - 1 ? " " : null}
              </span>
            );
          })}
          
          {/* Punta de la burbuja */}
          <div className={`dialogo-punta dialogo-punta--${posicion}`} />
        </div>
      </div>
    </div>
  );
};

export default Dialogo;
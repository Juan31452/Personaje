export interface Escenario {
  id: string;
  nombre: string;
  descripcion: string;
  imagen: string;
}

/**
 * Catálogo de escenarios de Juan Salazar.
 * Para añadir uno nuevo: deja la imagen en public/escenarios/
 * y agrega una entrada aquí. Nada más que tocar.
 */
export const ESCENARIOS: Escenario[] = [
  {
    id: "estudio-futurista",
    nombre: "Estudio futurista",
    descripcion:
      "Estudio verde azulado con escultura de neón y consola holográfica, con aspecto 3D y el lado izquierdo libre para Juan Salazar.",
    imagen: "/escenarios/estudio-futurista.jpg",
  },
];

export const ESCENARIO_PREDETERMINADO = ESCENARIOS[0];

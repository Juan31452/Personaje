// Pruebas de los detectores de gestos.
// Cada error que tuvimos deja aquí una prueba que impide que vuelva.
import { describe, expect, it } from "vitest";
import { detectExplaining } from "../utils/detectExplaining";
import { detectArmsCrossed } from "../utils/detectArmsCrossed";
import { GESTURE_KEYWORDS } from "../utils/gestureKeywords";

describe("detectores de gestos", () => {
  it("«es decir» dispara explaining", () => {
    expect(detectExplaining("Es decir, las manos se mueven", 0)).toBe("explaining");
  });

  it("«esto es serio» cruza los brazos", () => {
    expect(detectArmsCrossed("esto es serio", 0)).toBe("armsCrossed");
  });

  it("cada gesto automático tiene palabras clave", () => {
    for (const gesto of ["wavingLeft", "pointing", "armsCrossed", "explaining", "raisedEyebrows"] as const) {
      expect(GESTURE_KEYWORDS[gesto].length).toBeGreaterThan(0);
    }
  });
});

import type { FC } from "react";
import BrazoSuperior from "./BrazoSuperior";
import Antebrazo from "./Antebrazo";
import Mano, { type HandPose } from "./Mano";
import ManoIzquierda from "./ManoIzquierda";
import ManoDerecha from "./ManoDerecha";

interface BrazoCompletoProps {
  lado: "izquierdo" | "derecho";
  armAngle?: number;        // Hombro
  forearmAngle?: number;    // Codo
  handAngle?: number;       // Muñeca
  scale?: number;           // Escala de profundidad
  translateY?: number;      // Traslación vertical de profundidad
  handPose?: HandPose;      // Posición de la mano
}

const BrazoCompleto: FC<BrazoCompletoProps> = ({
  lado,
  armAngle = 0,
  forearmAngle = 0,
  handAngle = 0,
  scale = 1,
  translateY = 0,
  handPose = "relajada",
}) => {
  const isIzq = lado === "izquierdo";
  
  // Pivote en el hombro para el movimiento de profundidad
  const pivotX = isIzq ? 140 : 260;
  const pivotY = 280;

  return (
    <g
      id={`brazo-completo-${lado}`}
      style={{
        transformOrigin: `${pivotX}px ${pivotY}px`,
        transform: `translate(0, ${translateY}px) scale(${scale})`,
      }}
    >
      <BrazoSuperior lado={lado} angle={armAngle}>
        <Antebrazo lado={lado} angle={forearmAngle}>
                 {isIzq ? (
            <ManoIzquierda angle={handAngle} pose={handPose} />
          ) : (
            <ManoDerecha angle={handAngle} pose={handPose} />
          )}
        </Antebrazo>
      </BrazoSuperior>
    </g>
  );
};

export default BrazoCompleto;
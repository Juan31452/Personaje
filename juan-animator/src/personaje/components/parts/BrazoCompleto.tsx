import type { FC } from "react";
import type { HandPose } from "../../extras/poses";
import BrazoSuperior from "./BrazoSuperior";
import Antebrazo from "./Antebrazo";
import ManoIzquierda from "./ManoIzquierda";
import ManoDerecha from "./ManoDerecha";

interface BrazoCompletoProps {
  lado: "izquierdo" | "derecho";
  armAngle?: number;        // Hombro
  forearmAngle?: number;    // Codo
  handAngle?: number;       // Muñeca
  scale?: number;           // Escala de profundidad (general del brazo)
  translateY?: number;      // Traslación vertical de profundidad
  handPose?: HandPose;      // Posición de la mano
  
  // ✅ NUEVAS PROPIEDADES para la proyección de la mano
  handScale?: number;
  handOffsetX?: number;
  handOffsetY?: number;
}

const BrazoCompleto: FC<BrazoCompletoProps> = ({
  lado,
  armAngle = 0,
  forearmAngle = 0,
  handAngle = 0,
  scale = 1,
  translateY = 0,
  handPose = "relajada",
  handScale = 1,
  handOffsetX = 0,
  handOffsetY = 0,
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
            <ManoIzquierda 
              angle={handAngle} 
              pose={handPose} 
              scale={handScale}      // ✅ Recibido como 'scale' en la mano
              offsetX={handOffsetX}  // ✅ Recibido como 'offsetX' en la mano
              offsetY={handOffsetY}  // ✅ Recibido como 'offsetY' en la mano
            />
          ) : (
            <ManoDerecha 
              angle={handAngle} 
              pose={handPose} 
              scale={handScale}
              offsetX={handOffsetX}
              offsetY={handOffsetY}
            />
          )}
        </Antebrazo>
      </BrazoSuperior>
    </g>
  );
};

export default BrazoCompleto;
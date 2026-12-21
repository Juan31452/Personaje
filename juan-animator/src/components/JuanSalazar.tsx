import type { FC } from "react";
import fondo from "../assets/fondo.jpg";
import { useBlink } from "../Hook/useBlink";
import { useCamera } from "../camera";

import type {
  CameraView,
  CameraViewName,
} from "../camera";

import { useArmGesture } from "../Hook/useArmGesture";
import { useHeadTilt } from "../Hook/useHeadTilt";
import { useGesture } from "../Hook/useGesture";
import type { HeadMovementName } from "../extras/headMovements";
import type { Pose, PoseName } from "../extras/poses";
//import type { CameraView, CameraViewName } from "../camera/config/camera";
import Cabeza from "../parts/Cabeza";
import Cuello from "../parts/Cuello";
import Torso from "../parts/Torso";
import Pantalon from "../parts/Pantalon";
import Zapatos from "../parts/Zapatos";
import BrazoCompleto from "../parts/BrazoCompleto";
import "../style/JuanSalazar.css"; // 👈 Importamos el CSS separado

interface JuanSalazarProps {
  mouthState?: number;
  backgroundImageUrl?: string;
  headMovement?: HeadMovementName;
  headTilt?: number;
  leftArmAngle?: number;
  rightArmAngle?: number;
  isTalking?: boolean;
  leftForearmAngle?: number;
  rightForearmAngle?: number;
  leftHandAngle?: number;
  rightHandAngle?: number;
  gesture?: PoseName;
  customGesture?: Partial<Pose>;
  gestureTransitionDuration?: number;
  cameraView?: CameraViewName;
  customCamera?: Partial<CameraView>;
  backgroundZoom?: number;// Agregado para controlar el zoom del fondo
}

const JuanSalazar: FC<JuanSalazarProps> = ({
  mouthState = 0,
  backgroundImageUrl = fondo,
  backgroundZoom = 100, // Valor predeterminado del zoom del fondo
  headMovement = "sway",
  headTilt,
  leftArmAngle,
  rightArmAngle,
  isTalking = false,
  leftForearmAngle,
  rightForearmAngle,
  leftHandAngle,
  rightHandAngle,
  gesture,
  customGesture,
  gestureTransitionDuration,
  cameraView,
  customCamera,
}) => {
  const gestureAngles = useGesture({
    pose: gesture,
    custom: customGesture,
    transitionDuration: gestureTransitionDuration,
  });

  const isIdle = !gesture || gesture === "idle";
  const talkingAngles = useArmGesture(isTalking && isIdle);
  
  const isBlinking = useBlink();
  const headMovementFrame = useHeadTilt(headMovement);
  const camera = useCamera({ view: cameraView, custom: customCamera });

  //const turn = gestureAngles.bodyTurn ?? 0;

  const effectiveLeftArmAngle = leftArmAngle ?? (isIdle 
    ? gestureAngles.leftArmAngle + talkingAngles.leftArmAngle 
    : gestureAngles.leftArmAngle
  );
  
  const effectiveRightArmAngle = rightArmAngle ?? (isIdle 
    ? gestureAngles.rightArmAngle + talkingAngles.rightArmAngle 
    : gestureAngles.rightArmAngle
  );
  
  const effectiveLeftForearmAngle = leftForearmAngle ?? (isIdle 
    ? gestureAngles.leftForearmAngle + talkingAngles.leftForearmAngle 
    : gestureAngles.leftForearmAngle
  );
  
  const effectiveRightForearmAngle = rightForearmAngle ?? (isIdle 
    ? gestureAngles.rightForearmAngle + talkingAngles.rightForearmAngle 
    : gestureAngles.rightForearmAngle
  );

  const effectiveLeftHandAngle = leftHandAngle ?? gestureAngles.leftHandAngle;
  const effectiveRightHandAngle = rightHandAngle ?? gestureAngles.rightHandAngle;
  const effectiveHeadTilt = (headTilt ?? gestureAngles.headTilt) + headMovementFrame.rotation;
  // Extrae el valor del hook
  const effectiveTorsoTilt = gestureAngles.torsoTilt ?? 0;

  return (
    <svg
      viewBox="0 0 600 900"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Juan Salazar de cuerpo completo"
      preserveAspectRatio="xMidYMid meet" /* 🔑 CLAVE: Mantiene la proporción sin desbordar */
      className="juan-salazar-svg" /* 👈 Usamos la clase del CSS */
    >
    <g
      transform={`translate(300 450) scale(${backgroundZoom / 100}) translate(-300 -450)`}
    >
     <image
       href={backgroundImageUrl}
       x="0"
       y="0"
       width="600"
       height="900"
       preserveAspectRatio="xMidYMid slice"
     />
    </g>
       
      {/* Grupo de Cámara Virtual */}
      <g
        transform={`translate(${camera.translateX} ${camera.translateY}) translate(300 450) rotate(${camera.rotate}) skewX(${camera.skewX}) skewY(${camera.skewY}) scale(${camera.scaleX} ${camera.scaleY}) translate(-300 -450)`}
      >
        <g transform="translate(110 114) scale(0.95)">
          
          {/* Sombra del suelo */}
          <ellipse cx="200" cy="665" rx="115" ry="12" fill="#B8C7D3" opacity="0.5" />

          <Pantalon />
          <Zapatos />

          // En el SVG, busca el grupo del torso y agrega el transform:
          <g
              className="torso-group"
              style={{
                transform: `rotate(${effectiveTorsoTilt}deg)`,
                transformOrigin: "200px 400px", // 👈 Ajusta al punto de rotación (cintura)
              }}
            >  
            <Torso />
            <Cuello />
            
              {/* ✅ 2. Cabeza con las nuevas props faciales */}
            <g
              className="head-group"
              style={{
                transform: `translate(0px, ${headMovementFrame.verticalOffset}px) rotate(${effectiveHeadTilt}deg)`,
                transformOrigin: "200px 100px",
              }}
            >
              <Cabeza
                isBlinking={isBlinking}
                mouthState={mouthState}
                eyebrowRaise={gestureAngles.eyebrowRaise ?? 0}
                smileAmount={gestureAngles.smileAmount ?? 0}
                mouthOpen={gestureAngles.mouthOpen ?? 0}
              />
            </g>          
            </g>

        {/* BRAZO IZQUIERDO */}
          <BrazoCompleto
            lado="izquierdo"
            armAngle={effectiveLeftArmAngle}
            forearmAngle={effectiveLeftForearmAngle}
            handAngle={effectiveLeftHandAngle}
            handPose={
              gesture === "thinking" ? "pensando" :
              gesture === "armsCrossed" ? "relajada" :
              gesture === "wavingLeft" ? "saludando" :  // ✅ Solo saluda si es wavingLeft
               gesture === "pointingUp" ? "señalandoArriba" :
              gesture === "presenting" ? "presentando" : 
              "abierta"  // ✅ Si es wavingRight, queda abierta (reposo)
            }
            handScale={gestureAngles.handScale ?? 1}
            handOffsetX={gestureAngles.handOffsetX ?? 0}
            handOffsetY={gestureAngles.handOffsetY ?? 0}
          />

          {/* BRAZO DERECHO */}
          <BrazoCompleto
            lado="derecho"
            armAngle={effectiveRightArmAngle}
            forearmAngle={effectiveRightForearmAngle}
            handAngle={effectiveRightHandAngle}
            handPose={
              gesture === "thinking" ? "pensando" :
              gesture === "armsCrossed" ? "relajada" :
              gesture === "pointing" ? "señalando" :
              gesture === "pointingUp" ? "señalandoArriba" :
              gesture === "wavingRight" ? "saludando" : // ✅ Solo saluda si es wavingRight
              gesture === "presenting" ? "presentando" :
              "abierta"  // ✅ Si es wavingLeft, queda abierta (reposo)
            }
            handScale={gestureAngles.handScale ?? 1}
            handOffsetX={gestureAngles.handOffsetX ?? 0}
            handOffsetY={gestureAngles.handOffsetY ?? 0}
          />
        </g>
      </g>
    </svg>
  );
};

export default JuanSalazar;
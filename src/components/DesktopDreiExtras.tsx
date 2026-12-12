import React from 'react';
import { Environment, Lightformer, OrbitControls, Sparkles } from '@react-three/drei';

interface DesktopDreiExtrasProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const DesktopDreiExtras: React.FC<DesktopDreiExtrasProps> = ({ reducedMotion, isTouch }) => (
  <>
    {/* Procedural gradient reflections without any network HDR downloads */}
    <Environment resolution={64} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#FFFFFF"
        position={[-4, 4, 3]}
        scale={[6, 3, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#29B6FF"
        position={[-4.5, 1.5, -3.5]}
        scale={[5, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#0B5FB5"
        position={[0, -4.5, 2]}
        scale={[8, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.1}
        color="#D8403C"
        position={[4.5, 0, 1.5]}
        scale={[3.5, 3.5, 1]}
        target={[0, 0, 0]}
      />
    </Environment>

    <Sparkles
      count={48}
      scale={[7.5, 5.2, 3]}
      size={1.6}
      speed={reducedMotion ? 0 : 0.35}
      color="#DCEEFF"
      opacity={0.62}
    />
    {!isTouch && (
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        maxPolarAngle={Math.PI / 1.7}
        minPolarAngle={Math.PI / 2.4}
      />
    )}
  </>
);

export default DesktopDreiExtras;

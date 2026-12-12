import React from 'react';
import { OrbitControls, Sparkles } from '@react-three/drei';

interface DesktopDreiExtrasProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const DesktopDreiExtras: React.FC<DesktopDreiExtrasProps> = ({ reducedMotion, isTouch }) => (
  <>
    <Sparkles
      count={48}
      scale={[7.5, 5.2, 3]}
      size={1.6}
      speed={reducedMotion ? 0 : 0.35}
      color="#CFE7FF"
      opacity={0.5}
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

import React from 'react';
import { OrbitControls, Sparkles } from '@react-three/drei';

interface DesktopDreiExtrasProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const DesktopDreiExtras: React.FC<DesktopDreiExtrasProps> = ({ reducedMotion, isTouch }) => (
  <>
    <Sparkles
      count={55}
      scale={[7.5, 5.2, 3]}
      size={2.2}
      speed={reducedMotion ? 0 : 0.4}
      color="#29B6FF"
      opacity={0.75}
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

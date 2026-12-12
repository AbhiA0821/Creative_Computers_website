import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  Path,
  Points,
  Shape,
} from 'three';

const DesktopDreiExtras = React.lazy(() => import('./DesktopDreiExtras'));

export interface HeroScene3DProps {
  isMobile?: boolean;
  isTouch?: boolean;
  reducedMotion?: boolean;
  isPaused?: boolean;
  onReady?: () => void;
  onError?: () => void;
}

interface MeshQualityProps {
  isMobile: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
  touchTiltRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Lightweight 16-particle starfield using native Three.js Points for mobile,
 * avoiding custom shader compilation overhead.
 */
const MobileParticles: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const pointsRef = useRef<Points>(null);

  const positions = useMemo(() => {
    const count = 16;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread around the hero frame
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 6.5;
      arr[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.5) * 4.2;
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 2.2;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.z += Math.min(delta, 0.05) * 0.04;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#DCEEFF"
        size={0.058}
        transparent
        opacity={0.68}
        sizeAttenuation
      />
    </points>
  );
};

/**
 * Polished Silver Gear with Glowing Cyan Circuit Ring + Red Hub Accent
 */
const CircuitGearMesh: React.FC<MeshQualityProps> = ({
  isMobile,
  isTouch,
  reducedMotion,
  touchTiltRef,
}) => {
  const gearRef = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);

  const gearGeometry = useMemo(() => {
    const shape = new Shape();
    const teeth = 14;
    const outerRadius = 1.65;
    const rootRadius = 1.32;
    const innerHole = 0.62;

    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.22) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.42) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.68) / teeth) * Math.PI * 2;
      const a4 = ((i + 0.88) / teeth) * Math.PI * 2;

      if (i === 0) {
        shape.moveTo(Math.cos(a0) * rootRadius, Math.sin(a0) * rootRadius);
      } else {
        shape.lineTo(Math.cos(a0) * rootRadius, Math.sin(a0) * rootRadius);
      }
      shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
      shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
      shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
      shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
    }
    shape.closePath();

    const hole = new Path();
    hole.absarc(0, 0, innerHole, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const extrude = new ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: !isMobile,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: isMobile ? 0 : 2,
      curveSegments: isMobile ? 6 : 12,
    });
    extrude.center();
    return extrude;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      gearGeometry.dispose();
    };
  }, [gearGeometry]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    if (gearRef.current) {
      gearRef.current.rotation.z += dt * 0.28;

      if (isTouch || isMobile) {
        const t = state.clock.elapsedTime;
        const targetY = Math.sin(t * 0.55) * 0.14 + touchTiltRef.current.x;
        const targetX = Math.cos(t * 0.45) * 0.08 + touchTiltRef.current.y;
        gearRef.current.rotation.y = MathUtils.lerp(gearRef.current.rotation.y, targetY, 0.05);
        gearRef.current.rotation.x = MathUtils.lerp(gearRef.current.rotation.x, targetX, 0.05);
      } else {
        gearRef.current.rotation.y = MathUtils.lerp(
          gearRef.current.rotation.y,
          state.pointer.x * 0.35,
          0.05
        );
        gearRef.current.rotation.x = MathUtils.lerp(
          gearRef.current.rotation.x,
          -state.pointer.y * 0.22,
          0.05
        );
      }
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.45;
    }
  });

  const radialSegs = isMobile ? 6 : 16;
  const tubularSegs = isMobile ? 20 : 48;
  const coreSegs = isMobile ? 12 : 24;

  return (
    <group ref={gearRef} position={[0, 0.1, 0]}>
      {/* Main bright polished silver gear */}
      <mesh geometry={gearGeometry} castShadow={!isMobile} receiveShadow={!isMobile}>
        <meshStandardMaterial
          color="#E3E9F2"
          metalness={0.85}
          roughness={0.2}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Brighter glowing cyan inner circuit ring */}
      <mesh ref={ringRef} position={[0, 0, 0.22]}>
        <torusGeometry args={[0.96, 0.036, radialSegs, tubularSegs]} />
        <meshStandardMaterial
          color="#6BE2FF"
          emissive="#29B6FF"
          emissiveIntensity={3.2}
          toneMapped={false}
        />
      </mesh>

      {/* Vivid glossy Red Swoosh Accent Ring */}
      <mesh position={[-0.25, -0.15, -0.25]} rotation={[0, 0, Math.PI * 0.72]}>
        <torusGeometry args={[1.95, 0.09, radialSegs, tubularSegs, Math.PI * 0.85]} />
        <meshStandardMaterial
          color="#E5483F"
          metalness={0.22}
          roughness={0.14}
          emissive="#E5483F"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Vivid glossy Red Center Core */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.42, coreSegs]} />
        <meshStandardMaterial
          color="#E5483F"
          metalness={0.22}
          roughness={0.14}
          emissive="#E5483F"
          emissiveIntensity={0.38}
        />
      </mesh>
    </group>
  );
};

/**
 * Stylized CNC Spindle / Robotic Axis Arm + Floating CAD Wireframe Models
 */
const CncAndCadWireframes: React.FC<{ isMobile: boolean; reducedMotion: boolean }> = ({
  isMobile,
  reducedMotion,
}) => {
  const wireRef = useRef<Mesh>(null);
  const spindleRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    if (wireRef.current) {
      wireRef.current.rotation.x += dt * 0.25;
      wireRef.current.rotation.y += dt * 0.35;
      if (!isMobile) {
        wireRef.current.position.y = 1.15 + Math.sin(state.clock.elapsedTime * 1.6) * 0.14;
      }
    }
    if (spindleRef.current) {
      spindleRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.16 - 0.55;
      spindleRef.current.rotation.y += dt * 0.4;
    }
  });

  const cylSegs = isMobile ? 10 : 20;
  const coneSegs = isMobile ? 8 : 16;
  const icoDetail = isMobile ? 0 : 1;

  return (
    <>
      {/* Floating CAD Icosahedron Wireframe (bright cyan-white lines) */}
      <mesh ref={wireRef} position={[-2.3, 1.15, -0.6]}>
        <icosahedronGeometry args={[0.62, icoDetail]} />
        <meshBasicMaterial color="#D8F4FF" wireframe transparent opacity={0.78} />
      </mesh>

      {/* Stylized CNC Toolhead / Spindle Assembly (light steel body + collar + glowing cyan tip & light cone) */}
      <group ref={spindleRef} position={[2.25, -0.55, 0.3]} rotation={[0.2, -0.35, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.36, 0.42, 0.7, cylSegs]} />
          <meshStandardMaterial
            color="#D5DCE6"
            metalness={0.85}
            roughness={0.2}
            envMapIntensity={1.25}
          />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.4, cylSegs]} />
          <meshStandardMaterial
            color="#9AA6B5"
            metalness={0.82}
            roughness={0.24}
            envMapIntensity={1.2}
          />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <coneGeometry args={[0.14, 0.5, coneSegs]} />
          <meshStandardMaterial
            color="#6BE2FF"
            emissive="#29B6FF"
            emissiveIntensity={2.3}
            metalness={0.4}
            roughness={0.16}
            toneMapped={false}
          />
        </mesh>
        {/* Subtle glowing cyan light cone below tool tip */}
        <mesh position={[0, -0.72, 0]}>
          <cylinderGeometry args={[0.04, 0.28, 0.5, coneSegs, 1, true]} />
          <meshBasicMaterial color="#29B6FF" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        {!isMobile && (
          <pointLight position={[0, -0.58, 0.25]} intensity={1.1} distance={2.6} color="#29B6FF" />
        )}
      </group>
    </>
  );
};

const FirstFrameNotifier: React.FC<{
  compiledRef: React.MutableRefObject<boolean>;
  onReady?: () => void;
}> = ({ compiledRef, onReady }) => {
  const firedRef = useRef(false);

  useFrame(() => {
    if (firedRef.current || !compiledRef.current) return;
    firedRef.current = true;
    window.requestAnimationFrame(() => {
      onReady?.();
    });
  });

  return null;
};

const HeroScene3D: React.FC<HeroScene3DProps> = ({
  isMobile = false,
  isTouch = false,
  reducedMotion = false,
  isPaused = false,
  onReady,
  onError,
}) => {
  const touchTiltRef = useRef({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const compiledRef = useRef(false);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (reducedMotion || e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (reducedMotion || !touchStartRef.current || e.touches.length === 0) return;
    const t = e.touches[0];
    const dx = (t.clientX - touchStartRef.current.x) / 140;
    const dy = (t.clientY - touchStartRef.current.y) / 140;
    touchTiltRef.current = {
      x: MathUtils.clamp(dx, -0.35, 0.35),
      y: MathUtils.clamp(dy, -0.2, 0.2),
    };
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
    touchTiltRef.current = { x: 0, y: 0 };
  };

  const frameloop: 'always' | 'demand' | 'never' = isPaused
    ? 'never'
    : reducedMotion
      ? 'demand'
      : 'always';

  const antialiasOnNativeDpr =
    typeof window !== 'undefined' ? (window.devicePixelRatio || 1) <= 1 : true;

  return (
    <div
      className="w-full h-full md:min-h-[360px]"
      style={{ touchAction: isTouch || isMobile ? 'pan-y' : undefined }}
      onTouchStart={isTouch || isMobile ? handleTouchStart : undefined}
      onTouchMove={isTouch || isMobile ? handleTouchMove : undefined}
      onTouchEnd={isTouch || isMobile ? handleTouchEnd : undefined}
      onTouchCancel={isTouch || isMobile ? handleTouchEnd : undefined}
    >
      <Canvas
        frameloop={frameloop}
        camera={{
          position: [0, 0.2, 6.2],
          fov: 44,
        }}
        dpr={[1, 1.5]}
        gl={{
          antialias: antialiasOnNativeDpr,
          alpha: true,
          powerPreference: isMobile ? 'low-power' : 'high-performance',
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
        onCreated={({ gl, scene, camera }) => {
          const canvas = gl.domElement;

          const handleContextLost = (ev: Event) => {
            ev.preventDefault();
            onError?.();
          };
          canvas.addEventListener('webglcontextlost', handleContextLost);
          cleanupRef.current = () => {
            canvas.removeEventListener('webglcontextlost', handleContextLost);
          };

          // Compile all shader programs before the first visible frame, then render frame 0
          gl.compile(scene, camera);
          gl.render(scene, camera);
          compiledRef.current = true;
        }}
      >
        <FirstFrameNotifier compiledRef={compiledRef} onReady={onReady} />
        {/* Studio lighting kept well-lit so metallic steel & silver surfaces stay crisp on black */}
        <ambientLight intensity={isMobile ? 0.85 : 0.65} color="#DCE8FF" />
        <directionalLight position={[-5, 6, 5.5]} intensity={isMobile ? 2.7 : 2.9} color="#FFFFFF" />
        <directionalLight position={[-5.5, 2.5, -4]} intensity={2.6} color="#29B6FF" />
        <directionalLight position={[0, -5, 3]} intensity={1.45} color="#0B5FB5" />
        <pointLight position={[4.8, 0.2, 2.5]} intensity={1.25} color="#D8403C" />

        <CircuitGearMesh
          isMobile={isMobile}
          isTouch={isTouch}
          reducedMotion={reducedMotion}
          touchTiltRef={touchTiltRef}
        />
        <CncAndCadWireframes isMobile={isMobile} reducedMotion={reducedMotion} />

        {isMobile ? (
          <MobileParticles reducedMotion={reducedMotion} />
        ) : (
          <Suspense fallback={null}>
            <DesktopDreiExtras reducedMotion={reducedMotion} isTouch={isTouch} />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
};

export default HeroScene3D;

import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  CanvasTexture,
  EquirectangularReflectionMapping,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  PMREMGenerator,
  Path,
  Points,
  SRGBColorSpace,
  Shape,
} from 'three';

const DesktopDreiExtras = React.lazy(() => import('./DesktopDreiExtras'));

function createNightStudioEnvironmentTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#2A3C58');
    bg.addColorStop(0.45, '#0B1220');
    bg.addColorStop(1, '#02050C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 32);

    // Soft white key highlight strip
    const keyGrad = ctx.createRadialGradient(40, 8, 1, 40, 8, 16);
    keyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    keyGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = keyGrad;
    ctx.fillRect(0, 0, 64, 32);

    // Cool cyan back-left rim glow
    const cyanGrad = ctx.createRadialGradient(14, 16, 1, 14, 16, 18);
    cyanGrad.addColorStop(0, 'rgba(41, 182, 255, 0.75)');
    cyanGrad.addColorStop(1, 'rgba(41, 182, 255, 0)');
    ctx.fillStyle = cyanGrad;
    ctx.fillRect(0, 0, 64, 32);

    // Warm red subtle accent on right
    const redGrad = ctx.createRadialGradient(54, 20, 1, 54, 20, 14);
    redGrad.addColorStop(0, 'rgba(216, 64, 60, 0.35)');
    redGrad.addColorStop(1, 'rgba(216, 64, 60, 0)');
    ctx.fillStyle = redGrad;
    ctx.fillRect(0, 0, 64, 32);
  }

  const texture = new CanvasTexture(canvas);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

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
        color="#CFE7FF"
        size={0.055}
        transparent
        opacity={0.55}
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
      {/* Main polished silver metallic gear */}
      <mesh geometry={gearGeometry} castShadow={!isMobile} receiveShadow={!isMobile}>
        <meshStandardMaterial
          color="#C9D1DB"
          metalness={0.9}
          roughness={0.25}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Brighter glowing cyan inner circuit ring */}
      <mesh ref={ringRef} position={[0, 0, 0.22]}>
        <torusGeometry args={[0.96, 0.034, radialSegs, tubularSegs]} />
        <meshStandardMaterial
          color="#4FD2FF"
          emissive="#29B6FF"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </mesh>

      {/* Red Swoosh Accent Ring */}
      <mesh position={[-0.25, -0.15, -0.25]} rotation={[0, 0, Math.PI * 0.72]}>
        <torusGeometry args={[1.95, 0.09, radialSegs, tubularSegs, Math.PI * 0.85]} />
        <meshStandardMaterial
          color="#D8403C"
          metalness={0.45}
          roughness={0.3}
          emissive="#D8403C"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Center Red AI Core */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.42, coreSegs]} />
        <meshStandardMaterial
          color="#D8403C"
          metalness={0.5}
          roughness={0.25}
          emissive="#D8403C"
          emissiveIntensity={0.4}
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
      {/* Floating CAD Icosahedron Wireframe (light silver-blue lines) */}
      <mesh ref={wireRef} position={[-2.3, 1.15, -0.6]}>
        <icosahedronGeometry args={[0.62, icoDetail]} />
        <meshBasicMaterial color="#9AC5FF" wireframe transparent opacity={0.55} />
      </mesh>

      {/* Stylized CNC Toolhead / Spindle Assembly (dark steel body + cyan tip) */}
      <group ref={spindleRef} position={[2.25, -0.55, 0.3]} rotation={[0.2, -0.35, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.36, 0.42, 0.7, cylSegs]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.3} envMapIntensity={1} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.4, cylSegs]} />
          <meshStandardMaterial color="#1E293B" metalness={0.85} roughness={0.28} envMapIntensity={1} />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <coneGeometry args={[0.14, 0.5, coneSegs]} />
          <meshStandardMaterial
            color="#29B6FF"
            emissive="#29B6FF"
            emissiveIntensity={1.6}
            metalness={0.6}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>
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
          let envRT: ReturnType<PMREMGenerator['fromEquirectangular']> | null = null;

          // Use procedural studio reflections on desktop only; mobile uses lightweight direct lights
          if (!isMobile) {
            const rawEnvTex = createNightStudioEnvironmentTexture();
            const pmrem = new PMREMGenerator(gl);
            envRT = pmrem.fromEquirectangular(rawEnvTex);
            scene.environment = envRT.texture;
            rawEnvTex.dispose();
            pmrem.dispose();
          }

          const handleContextLost = (ev: Event) => {
            ev.preventDefault();
            onError?.();
          };
          canvas.addEventListener('webglcontextlost', handleContextLost);
          cleanupRef.current = () => {
            canvas.removeEventListener('webglcontextlost', handleContextLost);
            scene.environment = null;
            envRT?.dispose();
          };

          // Compile all shader programs before the first visible frame, then render frame 0
          gl.compile(scene, camera);
          gl.render(scene, camera);
          compiledRef.current = true;
        }}
      >
        <FirstFrameNotifier compiledRef={compiledRef} onReady={onReady} />
        {/* Faint ambient + soft white key light + back-left cyan rim + subtle warm red accent */}
        <ambientLight intensity={0.25} color="#DCE8FF" />
        <directionalLight position={[4.5, 6, 5]} intensity={isMobile ? 2.1 : 2.3} color="#FFFFFF" />
        <directionalLight position={[-5, 2, -4]} intensity={2.4} color="#29B6FF" />
        {!isMobile && <pointLight position={[4, -1.5, 2]} intensity={0.95} color="#D8403C" />}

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

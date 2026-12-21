import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function MorphingMesh({ addonCount = 1, tierIndex = 0, variant = 'classic', reducedMotion = false }) {
  const meshRef = useRef();
  const ringRef = useRef();

  const colors =
    variant === 'editorial'
      ? ['#B9D8F2', '#00D4FF', '#7B8CFF', '#6EE7B7', '#E3EFFB']
      : ['#7b00ff', '#ff006e', '#00d4ff', '#00ff88', '#f59e0b'];
  const targetColor = colors[Math.min(addonCount + tierIndex, colors.length - 1)];

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.35;
      meshRef.current.rotation.y += delta * 0.55;
      meshRef.current.material.color.lerp(new THREE.Color(targetColor), 0.06);
      meshRef.current.material.emissive.lerp(new THREE.Color(targetColor), 0.06);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.28;
      ringRef.current.rotation.x += delta * 0.18;
    }
  });

  const detailLevel = Math.min(3, Math.max(1, 1 + Math.floor((addonCount + tierIndex) / 2)));

  return (
    <Float speed={reducedMotion ? 0 : 1.8} rotationIntensity={reducedMotion ? 0 : 1.2} floatIntensity={reducedMotion ? 0 : 1.4}>
      <group>
        <mesh ref={meshRef} scale={1.58}>
          <icosahedronGeometry args={[1, detailLevel]} />
          <meshStandardMaterial
            wireframe
            color={targetColor}
            emissive={targetColor}
            emissiveIntensity={0.55 + Math.min(addonCount, 6) * 0.1}
            roughness={0.22}
            metalness={0.8}
          />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[2.05, 0.025, 16, 72]} />
          <meshStandardMaterial
            color={variant === 'editorial' ? '#B9D8F2' : '#00d4ff'}
            emissive={variant === 'editorial' ? '#B9D8F2' : '#00d4ff'}
            emissiveIntensity={0.5}
            transparent
            opacity={0.7}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function PricingCoreCanvas({
  addonCount = 1,
  tierIndex = 0,
  tierLabel = '',
  variant = 'classic',
  className = '',
}) {
  const hostRef = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
    return undefined;
  }, []);

  // Lazy-mount WebGL only while visible and dispose cleanly offscreen
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isEditorial = variant === 'editorial';

  return (
    <div
      id="core-cv"
      ref={hostRef}
      style={{ touchAction: 'pan-y' }}
      className={`w-full h-64 sm:h-72 relative rounded-2xl overflow-hidden ${
        isEditorial
          ? 'bg-[#070B15]/85 border border-[#B9D8F2]/22 shadow-[inset_0_1px_0_rgba(227,239,251,0.12),0_20px_50px_rgba(3,6,15,0.55)]'
          : 'bg-black/40 border border-white/10'
      } ${className}`}
    >
      {/* Subtle radial aurora backdrop */}
      {isEditorial && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(185, 216, 242, 0.14) 0%, rgba(0, 212, 255, 0.05) 45%, rgba(7, 11, 21, 0) 78%)',
          }}
        />
      )}

      {/* Top Left Status Pill */}
      <div
        className={`absolute top-3 left-3 z-10 text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border pointer-events-none ${
          isEditorial
            ? 'bg-[#0B101E]/85 text-[#B9D8F2] border-[#B9D8F2]/25 backdrop-blur-md'
            : 'bg-black/60 text-[#00d4ff] border-white/10'
        }`}
      >
        3D Core · {addonCount} Add-on{addonCount === 1 ? '' : 's'}
        {tierLabel ? ` · ${tierLabel}` : ''}
      </div>

      {/* Bottom Right Drag Hint */}
      <div className="absolute bottom-3 right-3 z-10 text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#E3EFFB]/55 bg-[#0B101E]/70 px-2.5 py-1 rounded-full border border-[#B9D8F2]/15 pointer-events-none">
        Drag to Orbit
      </div>

      {isInView ? (
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 44 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ touchAction: 'pan-y', width: '100%', height: '100%' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 8, 5]} intensity={1.4} color={isEditorial ? '#E3EFFB' : '#ffffff'} />
          <pointLight position={[-8, -8, -8]} color={isEditorial ? '#00D4FF' : '#ff006e'} intensity={1.1} />
          <MorphingMesh
            addonCount={addonCount}
            tierIndex={tierIndex}
            variant={variant}
            reducedMotion={reducedMotion}
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!reducedMotion}
            autoRotateSpeed={1.35}
          />
        </Canvas>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#B9D8F2]/50">
            Initializing 3D Core…
          </span>
        </div>
      )}
    </div>
  );
}

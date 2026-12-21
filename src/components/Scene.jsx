import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Stars, Float, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store'

// ── GLSL Energy Background ──
// Subtle neon directional lines on deep charcoal/black base with electric blue/purple accents
const bgVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const bgFrag = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;

  float fbm(vec2 p) {
    float v = 0.0;
    v += sin(p.x * 2.0 + uTime * 0.2) * 0.5;
    v += cos(p.y * 2.5 - uTime * 0.15) * 0.3;
    return v * 0.5 + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float n = fbm(uv * 3.0);
    
    // Deep charcoal/black base
    vec3 base = vec3(0.02, 0.02, 0.03); // Darkened significantly
    // Electric blue/purple accents
    vec3 accent = mix(vec3(0.05, 0.0, 0.1), vec3(0.0, 0.1, 0.15), n);
    
    vec3 col = mix(base, accent, n * 0.6 + uScroll * 0.2);
    
    // Removed the stark directional lines that were causing reading issues
    gl_FragColor = vec4(col, 1.0);
  }
`

function EnergyBackground({ scrollProgress }) {
  const uniforms = useRef({ uTime: { value: 0 }, uScroll: { value: 0 } })
  
  useFrame(({ clock }) => {
    uniforms.current.uTime.value = clock.elapsedTime
    uniforms.current.uScroll.value += (scrollProgress.current - uniforms.current.uScroll.value) * 0.05
  })
  
  return (
    <mesh position={[0, 0, -15]} scale={[60, 40, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial 
        vertexShader={bgVert} 
        fragmentShader={bgFrag} 
        uniforms={uniforms.current} 
        depthTest={false} 
      />
    </mesh>
  )
}


// ── Floating Objects (Max 2 objects for clarity/performance) ──
function FloatingModels() {
  return (
    <>
      <Float speed={1.5} floatIntensity={1.5} rotationIntensity={0.5}>
        <mesh position={[-5, 2, -4]}>
          <torusKnotGeometry args={[0.6, 0.15, 64, 16]} />
          <meshStandardMaterial color="#7b00ff" emissive="#110033" roughness={0.2} metalness={0.8} />
        </mesh>
      </Float>
      <Float speed={1.2} floatIntensity={1.2} rotationIntensity={0.4}>
        <mesh position={[6, -1, -5]}>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial color="#00d4ff" emissive="#001133" roughness={0.1} metalness={0.9} wireframe />
        </mesh>
      </Float>
    </>
  )
}

// ── Optimized Particle Field (STRICT 800 Limit) ──
function Particles() {
  const ref = useRef()
  const count = 800 // Hard limit for high performance
  
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const baseColor = new THREE.Color('#00d4ff')
    
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 35
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5
      col[i * 3] = baseColor.r
      col[i * 3 + 1] = baseColor.g
      col[i * 3 + 2] = baseColor.b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.05
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial 
        size={0.06} 
        vertexColors 
        transparent 
        opacity={0.6} 
        sizeAttenuation 
        blending={THREE.AdditiveBlending} 
        depthWrite={false} 
      />
    </points>
  )
}

// ── Camera Controller (Dives seamlessly into core) ──
function CameraController({ scrollProgress, preloaderDone }) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const curr = useRef({ x: 0, y: 0, z: 8 })

  useEffect(() => {
    const fn = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', fn, { passive: true })
    return () => window.removeEventListener('mousemove', fn)
  }, [])

  useFrame(() => {
    if (!preloaderDone) return
    const s = scrollProgress.current
    
    // Dive seamlessly into the reactor core (z goes from 8 to -2 over scroll)
    const tz = 8 - s * 10
    const tx = mouse.current.x * 1.5
    const ty = mouse.current.y * 1.0 - s * 3

    curr.current.x += (tx - curr.current.x) * 0.05
    curr.current.y += (ty - curr.current.y) * 0.05
    curr.current.z += (tz - curr.current.z) * 0.05

    camera.position.set(curr.current.x, curr.current.y, curr.current.z)
    camera.lookAt(0, 0, curr.current.z - 5) // Always look ahead
  })
  return null
}

// ── Export ──
export default function Scene({ preloaderDone, scrollProgress, accel }) {
  const storeIsMobile = useStore((state) => state.isMobile)
  const isMobile = storeIsMobile || (typeof window !== 'undefined' && window.innerWidth < 768)

  if (isMobile) {
    return null
  }

  return (
    <>
      <ambientLight intensity={0.2} />
      <EnergyBackground scrollProgress={scrollProgress} />
      <CameraController scrollProgress={scrollProgress} preloaderDone={preloaderDone} />
      
      <FloatingModels />
      <Particles />
      
      <Stars radius={50} depth={50} count={600} factor={2} saturation={0} fade speed={1} />
    </>
  )
}

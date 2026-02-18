import React, { useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Float,
  Text,
  Sparkles,
  Environment,
  Stars,
  MeshDistortMaterial,
  Sphere,
  Trail,
  Clouds,
  Cloud,
  Sky,
  PerspectiveCamera
} from '@react-three/drei'
import * as THREE from 'three'

const LOCAL_FONT = '/fonts/kenpixel.ttf'

/* ============================= */
/* âœ¨ Ø¬Ø²ÙŠØ¦Ø§Øª Ø³Ø­Ø±ÙŠØ© ØªØ·ÙÙˆ Ø­ÙˆÙ„ Ø§Ù„ÙƒØ±Ø§Øª */
/* ============================= */
function MagicParticles({ position, color }) {
  const count = 30
  const particles = useRef()
  
  const particlePositions = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2
    }
    return positions
  }, [])

  useFrame((state) => {
    if (particles.current) {
      particles.current.rotation.y = state.clock.elapsedTime * 0.3
      particles.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.3
    }
  })

  return (
    <points ref={particles} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particlePositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={color}
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

/* ============================= */
/* ðŸŒŸ Ù‡Ø§Ù„Ø© Ù…Ø¶ÙŠØ¦Ø© Ø­ÙˆÙ„ Ø§Ù„ÙƒØ±Ø© Ø§Ù„Ù†Ø´Ø·Ø© */
/* ============================= */
function Glow({ color, scale = 1 }) {
  return (
    <>
      <Sphere args={[0.9 * scale, 32, 32]}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </Sphere>
      <Sphere args={[1.1 * scale, 32, 32]}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </Sphere>
    </>
  )
}


function LevelNode({ id, position, unlockedLevel, onClick, scrollProgress }) {
  const [hovered, setHovered] = useState(false)
  const meshRef = useRef()
  const isLocked = id > unlockedLevel
  const isCompleted = id < unlockedLevel
  const isCurrent = id === unlockedLevel

  const colors = {
    locked: "#1e293b",
    completed: "#166d41",
    current: "#8928af",
    hover: "#f152ff"
  }

  const currentColor = isLocked 
    ? colors.locked
    : isCurrent && hovered
    ? colors.hover
    : isCurrent
    ? colors.current
    : colors.completed

  // ØªØ£Ø«ÙŠØ± Ø§Ù„ØªÙ†ÙØ³ Ù„Ù„ÙƒØ±Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©
  useFrame((state) => {
    if (meshRef.current && isCurrent) {
      const breathe = Math.sin(state.clock.elapsedTime * 2) * 0.1 + 1
      meshRef.current.scale.setScalar(breathe)
    }
  })

  return (
    <group position={position}>
      {isCurrent && <Glow color={currentColor} scale={hovered ? 1.4 : 1.2} />}
      
      <Float 
        speed={isLocked ? 0.5 : 3} 
        rotationIntensity={isLocked ? 0 : 1} 
        floatIntensity={isLocked ? 0.2 : 1.5}
      >
       
        <mesh
          ref={meshRef}
          onClick={() => !isLocked && onClick(id)}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          scale={hovered && !isLocked ? 1.3 : 1}
        >
          <sphereGeometry args={[0.7, 64, 64]} />
          <MeshDistortMaterial
            color={currentColor}
            speed={isLocked ? 0 : 4}
            distort={isLocked ? 0 : 0.4}
            radius={1}
            metalness={0.8}
            roughness={0.1}
            emissive={currentColor}
            emissiveIntensity={isCurrent ? 1.5 : hovered ? 1.2 : 0.6}
            envMapIntensity={2}
          />
        </mesh>

        <Text
          position={[0, 0, 0.9]}
          fontSize={id === 20 ? 0.6 : 0.45}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
          font={LOCAL_FONT}
        >
          {id}
        </Text>

        {!isLocked && (
          <MagicParticles position={[0, 0, 0]} color={currentColor} />
        )}
      </Float>

      {isLocked && (
        <Text
          position={[0, -1.2, 0]}
          fontSize={0.3}
          color="#64748b"
          anchorX="center"
          anchorY="middle"
          font={LOCAL_FONT}
        >
          LOCK
        </Text>
      )}
    </group>
  )
}

function CameraController({ points, scrollProgressRef }) {
  const { camera } = useThree()

  useFrame(() => {
    const offset = scrollProgressRef.current
    const index = Math.floor(offset * (points.length - 1))
    const nextIndex = Math.min(index + 1, points.length - 1)
    const localOffset = (offset * (points.length - 1)) % 1

    const currentPoint = points[index]
    const nextPoint = points[nextIndex]


    const newPos = new THREE.Vector3().lerpVectors(
      currentPoint,
      nextPoint,
      localOffset
    )

    camera.position.lerp(
      new THREE.Vector3(newPos.x + 4, newPos.y + 3, newPos.z + 8),
      0.1
    )
    
    camera.lookAt(newPos.x, newPos.y, newPos.z)
  })

  return null
}

function Scene({ data, points, curve, unlockedLevel, onSelectLevel, scrollProgressRef }) {
  return (
    <>
      <Sky
        distance={450000}
        sunPosition={[0, 1, 0]}
        inclination={0.6}
        azimuth={0.25}
        {...{
          turbidity: 8,
          rayleigh: 3,
          mieCoefficient: 0.005,
          mieDirectionalG: 0.8,
        }}
      />

      <Clouds material={THREE.MeshBasicMaterial}>
        <Cloud 
          segments={40} 
          bounds={[40, 5, 40]} 
          volume={25} 
          color="#ffc9e3" 
          opacity={0.3}
          fade={100}
          position={[0, -10, -20]}
        />
        <Cloud 
          segments={40} 
          bounds={[40, 5, 40]} 
          volume={20} 
          color="#ddd6fe" 
          opacity={0.25}
          fade={100}
          position={[0, -30, -15]}
        />
      </Clouds>

      <Stars 
        radius={100} 
        depth={50} 
        count={5000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={1}
      />

      <Sparkles 
        count={500} 
        scale={50} 
        size={2} 
        speed={0.4} 
        opacity={0.6}
        color="#fbbf24"
      />

      {/* Ø¥Ø¶Ø§Ø¡Ø© Ù…ØªØ¹Ø¯Ø¯Ø© Ø§Ù„Ù…ØµØ§Ø¯Ø± Ù„Ø¬Ùˆ Ø­Ø§Ù„Ù… */}
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 20, 10]} intensity={2} color="#0016db" />
      <pointLight position={[-10, 10, -10]} intensity={1.5} color="#ec4899" />
      <spotLight
        position={[0, 50, 0]}
        angle={0.3}
        penumbra={1}
        intensity={2}
        color="#a78bfa"
        castShadow
      />
      <spotLight
        position={[0, -50, 20]}
        angle={0.4}
        penumbra={1}
        intensity={1}
        color="#60a5fa"
      />

      {/* Ø§Ù„Ù…Ø³Ø§Ø± Ø§Ù„Ø³Ø­Ø±ÙŠ Ø§Ù„ÙˆØ§ØµÙ„ Ø¨ÙŠÙ† Ø§Ù„Ù…Ø³ØªÙˆÙŠØ§Øª */}
      <Trail
        width={0.3}
        color="#000000"
        length={8}
        decay={1}
        attenuation={(width) => width}
      >
        <mesh>
          <tubeGeometry args={[curve, 200, 0.15, 16, false]} />
          <meshStandardMaterial
            color="#070707"
            emissive="#444243"
            emissiveIntensity={3}
            metalness={0.8}
            roughness={0.2}
            transparent
            opacity={0.9}
          />
        </mesh>
      </Trail>

      <mesh>
        <tubeGeometry args={[curve, 200, 0.25, 16, false]} />
        <meshBasicMaterial
          color="#7b44ad"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {data.map((lvl, index) => (
        <LevelNode
          key={lvl.id}
          id={lvl.id}
          position={points[index]}
          unlockedLevel={unlockedLevel}
          onClick={onSelectLevel}
        />
      ))}

      <Environment preset="sunset" />

      <CameraController points={points} scrollProgressRef={scrollProgressRef} />
    </>
  )
}

export default function DreamyMap3D({ levels = [], unlockedLevel = 1, onSelectLevel }) {
  const scrollContainerRef = useRef(null)
  const viewportRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const touchYRef = useRef(null)
  const [hasScrolled, setHasScrolled] = useState(false)

  const data = useMemo(() => 
    Array.from({ length: 20 }, (_, i) => ({ id: i + 1 })), 
  [])

  const points = useMemo(() =>
    data.map((_, i) => {
      const angle = i * 0.8
      const radius = 4 + Math.sin(i * 0.5) * 1.5
      return new THREE.Vector3(
        Math.sin(angle) * radius,
        -i * 2.5,
        Math.cos(angle) * radius
      )
    }), [data])

  const curve = useMemo(() => 
    new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5), 
  [points])

  useEffect(() => {
    const scrollEl = scrollContainerRef.current
    const viewportEl = viewportRef.current
    if (!scrollEl || !viewportEl) return

    const updateScrollProgress = () => {
      const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight
      const progress = maxScroll > 0 ? scrollEl.scrollTop / maxScroll : 0
      scrollProgressRef.current = THREE.MathUtils.clamp(progress, 0, 1)
      
      // Hide instruction after first scroll
      if (scrollEl.scrollTop > 50) setHasScrolled(true)
    }

    // Forward wheel to the scroll container, even when the canvas captures input.
    const forwardWheel = (event) => {
      if (event.cancelable) event.preventDefault()
      scrollEl.scrollTop += event.deltaY
    }

    const onTouchStart = (event) => {
      touchYRef.current = event.touches[0]?.clientY ?? null
    }

    const onTouchMove = (event) => {
      const currentY = event.touches[0]?.clientY
      const lastY = touchYRef.current
      if (typeof currentY !== 'number' || typeof lastY !== 'number') return
      if (event.cancelable) event.preventDefault()
      scrollEl.scrollTop += lastY - currentY
      touchYRef.current = currentY
    }

    const onTouchEnd = () => {
      touchYRef.current = null
    }

    updateScrollProgress()
    scrollEl.addEventListener('scroll', updateScrollProgress, { passive: true })
    viewportEl.addEventListener('wheel', forwardWheel, { passive: false, capture: true })
    viewportEl.addEventListener('touchstart', onTouchStart, { passive: true, capture: true })
    viewportEl.addEventListener('touchmove', onTouchMove, { passive: false, capture: true })
    viewportEl.addEventListener('touchend', onTouchEnd, { passive: true, capture: true })

    return () => {
      scrollEl.removeEventListener('scroll', updateScrollProgress)
      viewportEl.removeEventListener('wheel', forwardWheel, true)
      viewportEl.removeEventListener('touchstart', onTouchStart, true)
      viewportEl.removeEventListener('touchmove', onTouchMove, true)
      viewportEl.removeEventListener('touchend', onTouchEnd, true)
    }
  }, [])

  return (
    <>
      <div
        ref={scrollContainerRef}
        style={{ 
        width: "100%", 
        height: "100vh", 
        overflowY: "auto",
        overflowX: "hidden",
        background: "linear-gradient(to bottom, #0f172a, #1e1b4b, #312e81)",
        position: "relative"
      }}
      >
        <div
          ref={viewportRef}
          style={{
          position: "sticky",
          top: 0,
          width: "100%",
          height: "100vh",
          touchAction: "none"
        }}
        >
        {/* ØªØ¹Ù„ÙŠÙ…Ø§Øª Ø§Ù„Ø³ÙƒØ±ÙˆÙ„ - ØªØ®ØªÙÙŠ Ø¨Ø¹Ø¯ Ø§Ù„Ø³ÙƒØ±ÙˆÙ„ */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 10,
          color: "white",
          fontSize: "1.2rem",
          fontFamily: "KenPixel, monospace",
          textAlign: "center",
          pointerEvents: "none",
          textShadow: "0 0 20px rgba(159, 43, 163, 0.8)",
          animation: "pulse 2s infinite",
          opacity: hasScrolled ? 0 : 1,
          transition: "opacity 0.5s ease-out"
        }}>
         
          Scroll to Journey Through Levels
          
        </div>

        <Canvas shadows dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[4, 3, 8]} fov={60} />

          <Scene
            data={data}
            points={points}
            curve={curve}
            unlockedLevel={unlockedLevel}
            onSelectLevel={onSelectLevel}
            scrollProgressRef={scrollProgressRef}
          />
        </Canvas>
      </div>

      {/* Scroll spacer - this creates the scrollable area */}
      <div style={{ height: "500vh" }} />
      </div>

      <style>{`
        @font-face {
          font-family: 'KenPixel';
          src: url('/fonts/kenpixel.ttf') format('truetype');
          font-display: swap;
        }
        
        body {
          margin: 0;
          overflow-x: hidden;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </>
  )
}


"use client";

import React, { useRef, useEffect, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  Environment,
  ContactShadows,
  Points,
  PointMaterial,
  Text,
  MeshDistortMaterial,
  OrbitControls,
} from "@react-three/drei";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { GraduationCap, Code2, BrainCircuit } from "lucide-react";
import * as THREE from "three";

import DecryptedText from "./DecryptedText";
import ScrollReveal from "./ScrollReveal";
import "./app.css";

/* =========================
   3D: HERO SHAPE
========================= */
const InteractiveShape = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.x = Math.cos(t / 4) / 2;
    meshRef.current.rotation.y = Math.sin(t / 4) / 2;
    meshRef.current.position.y = (1 + Math.sin(t / 1.5)) / 10;
  });

  return (
    <Float speed={1.3} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} scale={2.5}>
        <torusKnotGeometry args={[1, 0.3, 128, 16]} />
        <meshStandardMaterial color="#685779" roughness={0.1} metalness={1} />
      </mesh>
    </Float>
  );
};

/* =========================
   3D: FOOTER PARTICLES
========================= */
const ParticleWave = () => {
  const ref = useRef<THREE.Group>(null);

  const [sphere] = useState(() => {
    const count = 5000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return positions;
  });

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.x -= 0.001;
    ref.current.rotation.y -= 0.0015;
  });

  return (
    <group ref={ref} rotation={[0, 0, Math.PI / 4]}>
      <Points positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#382f5c"
          size={0.03}
          sizeAttenuation
          depthWrite={false}
          opacity={0.8}
        />
      </Points>
    </group>
  );
};

/* =========================
   UI: CUSTOM CURSOR
========================= */
const CustomCursor = () => {
  const cursorDot = useRef<HTMLDivElement>(null);
  const cursorOutline = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      if (cursorDot.current && cursorOutline.current) {
        cursorDot.current.style.left = `${clientX}px`;
        cursorDot.current.style.top = `${clientY}px`;
        cursorOutline.current.animate(
          { left: `${clientX}px`, top: `${clientY}px` },
          { duration: 500, fill: "forwards" }
        );
      }
    };

    window.addEventListener("mousemove", moveCursor);
    return () => window.removeEventListener("mousemove", moveCursor);
  }, []);

  return (
    <>
      <div ref={cursorDot} className="cursor-dot" />
      <div ref={cursorOutline} className="cursor-outline" />
    </>
  );
};

/* =========================
   SCROLL REVEAL PARAGRAPH
========================= */
const Word = ({
  children,
  range,
  progress,
}: {
  children: React.ReactNode;
  range: [number, number];
  progress: any;
}) => {
  const opacity = useTransform(progress, range, [0.1, 1]);
  return (
    <span className="word-span">
      <motion.span style={{ opacity }}>{children}</motion.span>
    </span>
  );
};

const ParagraphReveal = ({ value }: { value: string }) => {
  const element = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: element,
    offset: ["start 0.9", "start 0.25"],
  });

  const words = value.split(" ");
  return (
    <p ref={element} className="reveal-text">
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <Word key={i} range={[start, end]} progress={scrollYProgress}>
            {word}
          </Word>
        );
      })}
    </p>
  );
};

/* =========================
   STACKING CARD
========================= */
const StackingCard = ({
  title,
  icon: Icon,
  children,
  index,
}: {
  title: string;
  icon: any;
  children: React.ReactNode;
  index: number;
}) => {
  return (
    <div className="card-container" style={{ zIndex: index }}>
  <motion.div
    className="info-card"
    initial={{ scale: 0.9, y: 50, opacity: 0 }}
    whileInView={{ scale: 1, y: 0, opacity: 1 }}
    transition={{ duration: 0.5 }}
    viewport={{ once: true }}
    style={{
      background: "rgba(255, 255, 255, 0.1)",
      backdropFilter: "blur(10px)",
      WebkitBackdropFilter: "blur(10px)", // Safari support
      border: "1px solid rgba(255, 255, 255, 0.2)",
      borderRadius: "20px",
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        marginBottom: "1.5rem",
        color: "#ffffff",
      }}
    >
      <Icon size={40} />
      <h3 style={{ fontSize: "2rem", margin: 0, color: "#ffffff" }}>
        {title}
      </h3>
    </div>
    <div style={{ fontSize: "1.2rem", lineHeight: 1.6, color: "#ffffff"  }}>
      {children}
    </div>
  </motion.div>
</div>
  )
};

/* =========================
   PROJECT CARD
========================= */
const ProjectCard = ({
  title,
  tech,
  desc,
  index,
}: {
  title: string;
  tech: string[];
  desc: string;
  index: number;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: index * 0.1 }}
      className="project-card"
    >
      <div style={{ marginBottom: "auto" }}>
        <h3 style={{ fontSize: "3rem", fontWeight: 800 }}>{`0${
          index + 1
        }`}</h3>
      </div>
      <div>
        <h3 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>{title}</h3>
        <p
          style={{
            fontSize: "1.2rem",
            marginBottom: "1.5rem",
            maxWidth: "600px",
          }}
        >
          {desc}
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          {tech.map((t) => (
            <span
              key={t}
              style={{
                border: "1px solid #000",
                padding: "0.5rem 1rem",
                borderRadius: "50px",
                fontSize: "0.9rem",
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

/* ============================= */
/* ENHANCED SKILLS SCENE */
/* ============================= */

type Skill = {
  name: string;
  category: "Front-End" | "Back-End" | "Tooling";
  details: string;
  color: string;
};

const SKILLS: Skill[] = [
  { name: "React (TS)", category: "Front-End", details: "Hooks, architecture, performance UI.", color: "#685779" },
  { name: "Next.js", category: "Front-End", details: "Routing, App Router, SSR/CSR patterns.", color: "#685779" },
  { name: "Three.js", category: "Front-End", details: "R3F scenes, materials, interaction.", color: "#685779" },
  { name: "Canvas API", category: "Front-End", details: "2D games, loops, collisions, UI.", color: "#685779" },
  { name: "Tailwind", category: "Front-End", details: "Utility styling + fast UI system.", color: "#685779" },
  { name: "Figma", category: "Tooling", details: "UI/UX, prototypes, design systems.", color: "#685779" },
  { name: "Spring Boot", category: "Back-End", details: "REST, DTOs, security basics.", color: "#685779" },
  { name: "SQL", category: "Back-End", details: "Queries, joins, relational modeling.", color: "#685779" },
  { name: "Docker", category: "Tooling", details: "Containers, images, compose basics.", color: "#685779" },
  { name: "AWS", category: "Tooling", details: "Deploy/integrations familiarity.", color: "#685779" },
  { name: "Blender", category: "Tooling", details: "3D animations ", color: "#685779" },

];

// Enhanced particle system - fixed to prevent buffer resize
function EnhancedParticles({ position, color, count = 50 }: { position: [number, number, number]; color: string; count?: number }) {
  const particles = useRef<THREE.Points>(null);
  const maxCount = 80; // Fixed max count to prevent buffer resize

  const particleData = useMemo(() => {
    const positions = new Float32Array(maxCount * 3);
    const velocities = new Float32Array(maxCount * 3);
    
    for (let i = 0; i < maxCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 0.5 + Math.random() * 1.5;
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    return { positions, velocities };
  }, []); // Remove count dependency

  useFrame((state) => {
    if (!particles.current) return;
    const positions = particles.current.geometry.attributes.position.array as Float32Array;
    
    // Only update the particles we want to show
    const activeCount = Math.min(count, maxCount);
    
    for (let i = 0; i < activeCount; i++) {
      positions[i * 3] += particleData.velocities[i * 3];
      positions[i * 3 + 1] += particleData.velocities[i * 3 + 1];
      positions[i * 3 + 2] += particleData.velocities[i * 3 + 2];
      
      const dist = Math.sqrt(
        positions[i * 3] ** 2 +
        positions[i * 3 + 1] ** 2 +
        positions[i * 3 + 2] ** 2
      );
      
      if (dist > 2.5) {
        particleData.velocities[i * 3] *= -1;
        particleData.velocities[i * 3 + 1] *= -1;
        particleData.velocities[i * 3 + 2] *= -1;
      }
    }
    
    // Hide inactive particles by moving them far away
    for (let i = activeCount; i < maxCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
    }
    
    particles.current.geometry.attributes.position.needsUpdate = true;
    particles.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  return (
    <points ref={particles} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={maxCount}
          array={particleData.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color={color}
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// Pulsing glow effect
function PulsingGlow({ color, scale = 0.4, intensity = 1 }: { color: string; scale?: number; intensity?: number }) {
  const mesh1 = useRef<THREE.Mesh>(null);
  const mesh2 = useRef<THREE.Mesh>(null);
  const mesh3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.5 + 0.5;
    if (mesh1.current && mesh1.current.material) {
      (mesh1.current.material as THREE.MeshBasicMaterial).opacity = 0.15 * pulse * intensity;
    }
    if (mesh2.current && mesh2.current.material) {
      (mesh2.current.material as THREE.MeshBasicMaterial).opacity = 0.1 * pulse * intensity;
    }
    if (mesh3.current && mesh3.current.material) {
      (mesh3.current.material as THREE.MeshBasicMaterial).opacity = 0.05 * pulse * intensity;
    }
  });

  return (
    <>
      <mesh ref={mesh1}>
        <sphereGeometry args={[0.9 * scale, 32, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh ref={mesh2}>
        <sphereGeometry args={[1.2 * scale, 32, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh ref={mesh3}>
        <sphereGeometry args={[1.5 * scale, 32, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
    </>
  );
}

// Connection line component
function ConnectionLine({ start, end, color, opacity = 0.5 }: { start: THREE.Vector3; end: THREE.Vector3; color: string; opacity?: number }) {
  const lineRef = useRef<THREE.Line>(null);
  
  const points = useMemo(() => [start, end], [start, end]);

  useFrame((state) => {
    if (!lineRef.current || !lineRef.current.material) return;
    const pulse = Math.sin(state.clock.elapsedTime * 2 + start.x + end.y) * 0.3 + 0.7;
    (lineRef.current.material as THREE.LineBasicMaterial).opacity = opacity * pulse;
  });

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    return geom;
  }, [points]);

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
      />
    </line>
  );
}

// Individual skill node
function SkillNode({
  skill,
  position,
  selected,
  onClick,
  connectedPositions,
}: {
  skill: Skill;
  position: THREE.Vector3;
  selected: boolean;
  onClick: (s: Skill) => void;
  connectedPositions: THREE.Vector3[];
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const currentColor = selected ? "#ffffff" : hovered ? "#66176d" : skill.color;
  const currentIntensity = selected ? 2 : hovered ? 1.5 : 1;

  useFrame((state) => {
    if (!meshRef.current || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    
    // Breathing scale
    const breathe = Math.sin(t * 2) * 0.08 + 1;
    const base = selected ? 1.35 : hovered ? 1.2 : 1;
    meshRef.current.scale.setScalar(breathe * base);
    
    // Gentle floating
    groupRef.current.position.y = position.y + Math.sin(t + position.x) * 0.1;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Connection lines */}
      {selected && connectedPositions.map((connPos, idx) => (
        <ConnectionLine
          key={idx}
          start={new THREE.Vector3(0, 0, 0)}
          end={new THREE.Vector3(
            connPos.x - position.x,
            connPos.y - position.y,
            connPos.z - position.z
          )}
          color={skill.color}
          opacity={0.4}
        />
      ))}

      {/* Glow effect */}
      <PulsingGlow color={skill.color} scale={hovered ? 1.5 : selected ? 1.3 : 1} intensity={currentIntensity} />

      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
        <mesh
          ref={meshRef}
          onClick={() => onClick(skill)}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[0.7, 64, 64]} />
          <MeshDistortMaterial
            color={currentColor}
            speed={selected ? 5 : 3}
            distort={selected ? 0.45 : 0.3}
            metalness={1}
            roughness={0.05}
            emissive={skill.color}
            emissiveIntensity={selected ? 2 : hovered ? 1.5 : 0.8}
          />
        </mesh>

        {/* Skill name */}
        <Text
          position={[0, -1.2, 0]}
          fontSize={0.24}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#000000"
        >
          {skill.name}
        </Text>

        {/* Particle system - now with fixed buffer size */}
        <EnhancedParticles position={[0, 0, 0]} color={skill.color} count={selected ? 80 : 50} />
      </Float>
    </group>
  );
}

// Background environment
function BackgroundEnvironment() {
  const starsRef = useRef<THREE.Points>(null);

  const starPositions = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (!starsRef.current) return;
    starsRef.current.rotation.y = state.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2000}
          array={starPositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#ffffff"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Main scene with all nodes
function SkillsScene({
  skills,
  selectedSkill,
  onSelectSkill,
}: {
  skills: Skill[];
  selectedSkill: Skill | null;
  onSelectSkill: (s: Skill) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  // Arrange nodes in a 3D constellation
  const nodePositions = useMemo(() => {
    return skills.map((_, i) => {
      const layer = Math.floor(i / 5);
      const indexInLayer = i % 5;
      const radius = 4 + layer * 1.5;
      const angle = (indexInLayer / 5) * Math.PI * 2 + layer * 0.5;
      const height = Math.sin(angle * 2) * 1.5 + layer * 0.8;
      
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius
      );
    });
  }, [skills]);

  // Calculate connections (connect nearby nodes)
  const connections = useMemo(() => {
    const conns: { from: number; to: number }[] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < 5) {
          conns.push({ from: i, to: j });
        }
      }
    }
    return conns;
  }, [nodePositions]);

  // Draw all connections
  const allConnections = useMemo(() => {
    return connections.map((conn, idx) => (
      <ConnectionLine
        key={idx}
        start={nodePositions[conn.from]}
        end={nodePositions[conn.to]}
        color="#3c3652"
        opacity={0.15}
      />
    ));
  }, [connections, nodePositions]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.001;
  });

  const selectedIndex = selectedSkill ? skills.findIndex(s => s.name === selectedSkill.name) : -1;
  const connectedPositions = selectedIndex >= 0
    ? connections
        .filter(conn => conn.from === selectedIndex || conn.to === selectedIndex)
        .map(conn => nodePositions[conn.from === selectedIndex ? conn.to : conn.from])
    : [];

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={3} color="#a78bfa" />
      <pointLight position={[-10, -10, -10]} intensity={2} color="#ec4899" />
      <pointLight position={[0, 15, 0]} intensity={2} color="#60a5fa" />

      <Environment preset="night" />
      <BackgroundEnvironment />

      {/* All connection lines */}
      {allConnections}

      {/* Skill nodes */}
      <group ref={groupRef}>
        {skills.map((skill, idx) => (
          <SkillNode
            key={skill.name}
            skill={skill}
            position={nodePositions[idx]}
            selected={selectedSkill?.name === skill.name}
            onClick={onSelectSkill}
            connectedPositions={selectedSkill?.name === skill.name ? connectedPositions : []}
          />
        ))}
      </group>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        minDistance={8}
        maxDistance={25}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 4}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </>
  );
}

// Canvas wrapper
function SkillBalls({
  skills,
  selectedSkill,
  onSelectSkill,
}: {
  skills: Skill[];
  selectedSkill: Skill | null;
  onSelectSkill: (s: Skill) => void;
}) {
  return (
    <Canvas camera={{ position: [0, 5, 15], fov: 60 }} dpr={[1, 2]}>
      <SkillsScene
        skills={skills}
        selectedSkill={selectedSkill}
        onSelectSkill={onSelectSkill}
      />
    </Canvas>
  );
}

/* =========================
   PAGE
========================= */
export default function Portfolio() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(SKILLS[0]);

  return (
    <div className="main-wrapper">
      <CustomCursor />

      {/* Scroll Bar */}
      <motion.div
        style={{
          scaleX,
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "5px",
          background: "#111",
          transformOrigin: "0%",
          zIndex: 1000,
        }}
      />

      {/* 1. HERO */}
      <section className="section hero-container">
        <div className="hero-text">
          <motion.h1
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1 }}
          >
            SHAHD
            <br />
            ABUZER
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            style={{
              marginTop: "2rem",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <span style={{ height: "1px", width: "50px", background: "white" }} />
            <p style={{ color: "white", fontSize: "1.2rem" }}>
              Software Engineer. 3D Web Enthusiast.
            </p>
          </motion.div>
        </div>

        <div className="canvas-container">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <Environment preset="studio" />
            <ContactShadows
              position={[0, -1.5, 0]}
              opacity={0.4}
              scale={10}
              blur={2.5}
              far={4}
            />
            <InteractiveShape />
          </Canvas>
        </div>
      </section>

      {/* 2. SCROLLYTELLING */}
      <section className="section" style={{ padding: "4rem 0" }}>
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "0 2rem",
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
          }}
        >
          <ParagraphReveal value="I am a highly motivated Software Engineering student passionate about crafting innovative solutions and using technology to tackle real-world challenges." />
        </div>

        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 2rem" }}>
          <ScrollReveal baseOpacity={0.1} enableBlur baseRotation={3} blurStrength={4}>
            I build sleek front-end experiences, then push them into immersive 3D worlds.
          </ScrollReveal>
        </div>
      </section>

      {/* 3. STACKING DETAILS */}
      <section className="stacking-section">
        <h2 style={{ color: "#fff", marginBottom: "-2rem" }}>The Breakdown</h2>

        <StackingCard index={1} title="Education & Academics" icon={GraduationCap}>
          <p>
            Currently pursuing a <strong>Software Engineering Bachelor</strong> at Bethlehem
            University.
            <br />
            <br />
            I maintain a <strong>3.4 GPA</strong> and scored <strong>94.6%</strong> in Tawjihi.
            Also selected for the top 10 student coding camp in Palestine.
          </p>
        </StackingCard>

        <StackingCard index={2} title="Technical Expertise" icon={Code2}>
          <p>
            My focus is strictly on high-performance <strong>Front-End Development</strong>. I
            build dynamic applications using <strong>React (TS), Three.js, and Canvas</strong>.
            <br />
            <br />
            Proficient in <strong>Java Spring Boot and AWS</strong> microservices.
          </p>
        </StackingCard>

        <StackingCard index={3} title="Professional Ethos" icon={BrainCircuit}>
          <p>
            I am detail-oriented and ambitious with a knack for <strong>team collaboration</strong>.
            <br />
            <br />
            Serving as the <strong>Secretary of the IEEE Student Branch</strong> (Term 23/24),
            I've learned to bridge the gap between technical complexity and human interaction.
          </p>
        </StackingCard>
      </section>

      {/* 4. FULL IMMERSIVE SKILLS SCENE */}
      <section className="section" style={{ background: "#000", minHeight: "100vh", position: "relative" }}>
        <h2 style={{ textAlign: "center", paddingTop: "3rem", position: "relative", zIndex: 10 }}>
          <DecryptedText
            text="Technical Arsenal"
            speed={110}
            maxIterations={10}
            characters="ABCD1234!?"
            className="skills-title-revealed"
            parentClassName="skills-title-parent"
            encryptedClassName="skills-title-encrypted"
          />
        </h2>

        <p style={{ 
          textAlign: "center", 
          color: "rgba(255,255,255,0.6)", 
          fontSize: "1.1rem",
          marginTop: "0.5rem",
          marginBottom: "2rem",
          position: "relative",
          zIndex: 10
        }}>
          Click nodes to explore • Drag to orbit • Scroll to zoom
        </p>

        {/* Full viewport 3D scene */}
        <div style={{
          width: "100%",
          height: "85vh",
          position: "relative",
        }}>
          <SkillBalls
            skills={SKILLS}
            selectedSkill={selectedSkill}
            onSelectSkill={setSelectedSkill}
          />
        </div>

        {/* Floating info panel */}
        <motion.div
          key={selectedSkill?.name ?? "none"}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            position: "absolute",
            bottom: "3rem",
            left: "3rem",
            maxWidth: "400px",
            borderRadius: 20,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(5,5,10,0.85)",
            backdropFilter: "blur(20px)",
            padding: "2rem",
            color: "#fff",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "1rem",
            marginBottom: "1rem"
          }}>
            <div style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: selectedSkill?.color,
              boxShadow: `0 0 20px ${selectedSkill?.color}`,
            }} />
            <span style={{ 
              fontSize: "0.9rem", 
              opacity: 0.7,
              textTransform: "uppercase",
              letterSpacing: "1px"
            }}>
              {selectedSkill?.category}
            </span>
          </div>

          <h3 style={{ 
            fontSize: "2.5rem", 
            margin: "0.5rem 0",
            fontWeight: 800,
            background: `linear-gradient(135deg, ${selectedSkill?.color}, white)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            {selectedSkill?.name}
          </h3>

          <p style={{ 
            margin: "1.5rem 0 0 0", 
            lineHeight: 1.7, 
            color: "rgba(255,255,255,0.85)",
            fontSize: "1.05rem"
          }}>
            {selectedSkill?.details}
          </p>
        </motion.div>
      </section>

      {/* 5. PROJECTS */}
      <section className="section">
        <motion.h2
          initial={{ x: -100, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          style={{ marginBottom: "4rem" }}
        >
          Selected Works
        </motion.h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "4rem" }}>
          <ProjectCard
            index={0}
            title="LMS for Kids"
            tech={["React", "Three.js", "Spring Boot"]}
            desc="Interactive learning platform for children (6-12) incorporating game-based learning via Canvas API and Three.js."
          />
          <ProjectCard
            index={1}
            title="Multi-Game Arcade"
            tech={["Canvas", "Physics", "React"]}
            desc="A versatile game hosting platform blending 2D canvas games with immersive 3D graphics."
          />
          <ProjectCard
            index={2}
            title="Evaluation System"
            tech={["React", "MUI", "Docker"]}
            desc="A secure, anonymous teacher evaluation system for Bethlehem University."
          />
        </div>
      </section>

      {/* 6. FOOTER */}
      <section className="footer-section">
        <div className="footer-canvas">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ParticleWave />
          </Canvas>
        </div>

        <motion.div
          className="footer-content"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <p style={{ textTransform: "uppercase", letterSpacing: "4px", opacity: 1 }}>
            Ready for the next step?
          </p>

          <h2 style={{ fontSize: "4rem", maxWidth: "800px", lineHeight: 1 }}>
            Let's build something impossible.
          </h2>

          <div className="footer-socials">
            <a
              href="https://github.com/ShahdAbuzer"
              className="footer-link"
              target="_blank"
              rel="noreferrer"
            >
              GITHUB
            </a>
            <a
              href="https://www.linkedin.com/in/shahdabuzer"
              className="footer-link"
              target="_blank"
              rel="noreferrer"
            >
              LINKEDIN
            </a>
            <a
              href="mailto:Shahdabuzer2@gmail.com"
              className="footer-link"
              target="_blank"
              rel="noreferrer"
            >
              EMAIL
            </a>
          </div>

          <p style={{ marginTop: "5rem", fontSize: "0.8rem", opacity: 0.3, color: "#fff" }}>
            © {new Date().getFullYear()} Shahd Abuzer.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
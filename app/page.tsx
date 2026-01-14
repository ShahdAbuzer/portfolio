"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, ContactShadows, Points, PointMaterial } from '@react-three/drei';
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'framer-motion';
import { Github, Linkedin, GraduationCap, Code2, BrainCircuit } from 'lucide-react';
import * as THREE from 'three';
import './app.css';

// --- 3D COMPONENTS ---

const InteractiveShape = () => {
  const meshRef = useRef<any>(null);
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.x = Math.cos(t / 4) / 2;
    meshRef.current.rotation.y = Math.sin(t / 4) / 2;
    meshRef.current.position.y = (1 + Math.sin(t / 1.5)) / 10;
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh ref={meshRef} scale={2.5}>
        <torusKnotGeometry args={[1, 0.3, 128, 16]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.1} metalness={0.8} />
      </mesh>
    </Float>
  );
};

// New: 3D Particle Wave for Footer
const ParticleWave = () => {
  const ref = useRef<any>(null);
  // Generate random points for the particle field
  const [sphere] = useState(() => {
    const count = 5000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;      // Wide spread X
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;  // Wide spread Y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;  // Depth Z
    }
    return positions;
  });

  useFrame((state) => {
    if (!ref.current) return;
    // Rotate the entire galaxy slowly
    ref.current.rotation.x -= 0.001;
    ref.current.rotation.y -= 0.0015;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#5D3FD3" // Your accent purple
          size={0.03}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={0.8}
        />
      </Points>
    </group>
  );
};

// --- UI COMPONENTS ---

const CustomCursor = () => {
  const cursorDot = useRef<HTMLDivElement>(null);
  const cursorOutline = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      if (cursorDot.current && cursorOutline.current) {
        cursorDot.current.style.left = `${clientX}px`;
        cursorDot.current.style.top = `${clientY}px`;
        cursorOutline.current.animate({ left: `${clientX}px`, top: `${clientY}px` }, { duration: 500, fill: "forwards" });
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



// Scrollytelling Components
const Word = ({ children, range, progress }: any) => {
  const opacity = useTransform(progress, range, [0.1, 1]);
  return <span className="word-span"><motion.span style={{ opacity }}>{children}</motion.span></span>;
};

const ParagraphReveal = ({ value }: { value: string }) => {
  const element = useRef(null);
  const { scrollYProgress } = useScroll({ target: element, offset: ['start 0.9', 'start 0.25'] });
  const words = value.split(" ");
  return (
    <p ref={element} className="reveal-text">
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + (1 / words.length);
        return <Word key={i} range={[start, end]} progress={scrollYProgress}>{word}</Word>
      })}
    </p>
  );
};

const StackingCard = ({ title, icon: Icon, children, index }: any) => {
  return (
    <div className="card-container" style={{ zIndex: index }}>
      <motion.div 
        className="info-card"
        initial={{ scale: 0.9, y: 50, opacity: 0 }}
        whileInView={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', color: '#5D3FD3' }}>
          <Icon size={40} />
          <h3 style={{ fontSize: '2rem', margin: 0, color: '#fff' }}>{title}</h3>
        </div>
        <div style={{ fontSize: '1.2rem', lineHeight: 1.6, color: '#ccc' }}>{children}</div>
      </motion.div>
    </div>
  );
};

// Project Card
const ProjectCard = ({ title, tech, desc, index }: any) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: index * 0.1 }}
      className="project-card"
    >
      <div style={{ marginBottom: 'auto' }}><h3 style={{ fontSize: '3rem', fontWeight: 800 }}>{`0${index + 1}`}</h3></div>
      <div>
        <h3 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{title}</h3>
        <p style={{ fontSize: '1.2rem', marginBottom: '1.5rem', maxWidth: '600px' }}>{desc}</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {tech.map((t: string) => (
            <span key={t} style={{ border: '1px solid #000', padding: '0.5rem 1rem', borderRadius: '50px', fontSize: '0.9rem' }}>{t}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// --- MAIN APP ---

export default function Portfolio() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  return (
    <div className="main-wrapper">
      <CustomCursor />
      
      {/* Scroll Bar */}
      <motion.div style={{ scaleX, position: 'fixed', top: 0, left: 0, right: 0, height: '5px', background: '#111', transformOrigin: '0%', zIndex: 1000 }} />

      {/* 1. HERO */}
      <section className="section hero-container">
        <div className="hero-text">
          <motion.h1 initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1 }}>
            SHAHD<br />ABUZER
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }} style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ height: '1px', width: '50px', background: 'white' }}></span>
            <p style={{ color: 'white', fontSize: '1.2rem' }}>Software Engineer. 3D Web Enthusiast.</p>
          </motion.div>
        </div>
        <div className="canvas-container">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <Environment preset="studio" />
            <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
            <InteractiveShape />
          </Canvas>
        </div>
      </section>

      {/* 2. SCROLLYTELLING */}
      <section className="section" style={{ padding: '4rem 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
          <ParagraphReveal value="I am a highly motivated Software Engineering student passionate about crafting innovative solutions and using technology to tackle real-world challenges." />
        </div>
      </section>

      {/* 3. STACKING DETAILS */}
      <section className="stacking-section">
        <h2 style={{ color: '#fff', marginBottom: '-2rem' }}>The Breakdown</h2>
        <StackingCard index={1} title="Education & Academics" icon={GraduationCap}>
          <p>Currently pursuing a <strong>Software Engineering Bachelor</strong> at Bethlehem University.<br /><br />I maintain a <strong>3.4 GPA</strong> and scored <strong>94.6%</strong> in Tawjihi. Also selected for the top 10 student coding camp in Palestine.</p>
        </StackingCard>
        <StackingCard index={2} title="Technical Expertise" icon={Code2}>
          <p>My focus is strictly on high-performance <strong>Front-End Development</strong>. I build dynamic applications using <strong>React (TS), Three.js, and Canvas</strong>.<br /><br />Proficient in <strong>Java Spring Boot and AWS</strong> microservices.</p>
        </StackingCard>
        <StackingCard index={3} title="Professional Ethos" icon={BrainCircuit}  >
          <p>I am detail-oriented and ambitious with a knack for <strong>team collaboration</strong>.<br /><br />Serving as the <strong>Secretary of the IEEE Student Branch</strong> (Term 23/24), I've learned to bridge the gap between technical complexity and human interaction.</p>
        </StackingCard>
      </section>

      {/* 4. SKILLS */}
      <section className="section" style={{ background: '#f0f0f0' }}>
        <h2 style={{ textAlign: 'center' }}>Technical Arsenal</h2>
        <div className="skill-grid">
           {['React (TS/JS)', 'Three.js', 'Canvas API', 'Tailwind', 'Figma', 'Next.js'].map((skill, i) => (
             <motion.div key={skill} className="skill-item" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
               <h3>{skill}</h3><p style={{ fontSize: '0.9rem', color: '#666' }}>Front-End</p>
             </motion.div>
           ))}
           {['Java Spring Boot', 'Python', 'SQL', 'Docker', 'AWS'].map((skill, i) => (
             <motion.div key={skill} className="skill-item" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: (i + 6) * 0.05 }}>
               <h3>{skill}</h3><p style={{ fontSize: '0.9rem', color: '#666' }}>Back-End</p>
             </motion.div>
           ))}
        </div>
      </section>

      {/* 5. PROJECTS */}
      <section className="section">
        <motion.h2 initial={{ x: -100, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} style={{ marginBottom: '4rem' }}>Selected Works</motion.h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
          <ProjectCard index={0} title="LMS for Kids" tech={['React', 'Three.js', 'Spring Boot']} desc="Interactive learning platform for children (6-12) incorporating game-based learning via Canvas API and Three.js." />
          <ProjectCard index={1} title="Multi-Game Arcade" tech={['Canvas', 'Physics', 'React']} desc="A versatile game hosting platform blending 2D canvas games with immersive 3D graphics." />
          <ProjectCard index={2} title="Evaluation System" tech={['React', 'MUI', 'Docker']} desc="A secure, anonymous teacher evaluation system for Bethlehem University." />
        </div>
      </section>

      {/* 6. THE INSANE FOOTER */}
      <section className="footer-section">
        {/* Layer 1: The 3D Void */}
        <div className="footer-canvas">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ParticleWave />
          </Canvas>
        </div>

        {/* Layer 2: The Content */}
        <motion.div 
          className="footer-content"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <p style={{ textTransform: 'uppercase', letterSpacing: '4px', opacity: 1 }}>Ready for the next step?</p>
          <h2 style={{ fontSize: '4rem', maxWidth: '800px', lineHeight: 1 }}>Let's build something impossible.</h2>

          {/* Layer 3: Magnetic Interaction */}

          <div className="footer-socials">
            <a href="https://github.com/ShahdAbuzer" className="footer-link" target="_blank" rel="noreferrer">GITHUB</a>
            <a href="https://www.linkedin.com/in/shahdabuzer" className="footer-link" target="_blank" rel="noreferrer">LINKEDIN</a>
            <a href="mailto:Shahdabuzer2@gmail.com" className="footer-link" target="_blank" rel="noreferrer">EMAIL</a>
          </div>

          <p style={{ marginTop: '5rem', fontSize: '0.8rem', opacity: 0.3 , color: '#fff' }}>
            © {new Date().getFullYear()} Shahd Abuzer.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
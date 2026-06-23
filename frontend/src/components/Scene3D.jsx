import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Sphere } from '@react-three/drei';
import * as THREE from 'three';

/* ========================================
   Floating Orb — A distorted glowing sphere
   ======================================== */
const FloatingOrb = ({ position, color, size = 1, speed = 1, distort = 0.3 }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.15 * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2 * speed;
    }
  });

  return (
    <Float speed={speed * 1.5} rotationIntensity={0.4} floatIntensity={2}>
      <mesh ref={meshRef} position={position} scale={size}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color={color}
          transparent
          opacity={0.15}
          distort={distort}
          speed={2}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
    </Float>
  );
};

/* ========================================
   Particle Field — Floating particle stars 
   ======================================== */
const ParticleField = ({ count = 200 }) => {
  const meshRef = useRef();

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // Mix of purple and cyan particle colors
      const colorChoice = Math.random();
      if (colorChoice > 0.7) {
        colors[i * 3] = 0.39;     // R
        colors[i * 3 + 1] = 0.4;  // G
        colors[i * 3 + 2] = 0.95; // B (indigo)
      } else if (colorChoice > 0.4) {
        colors[i * 3] = 0.02;
        colors[i * 3 + 1] = 1.0;
        colors[i * 3 + 2] = 0.65; // (accent green)
      } else {
        colors[i * 3] = 0.66;
        colors[i * 3 + 1] = 0.33;
        colors[i * 3 + 2] = 0.97; // (purple)
      }

      sizes[i] = Math.random() * 0.03 + 0.01;
    }
    return { positions, colors, sizes };
  }, [count]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particles.colors.length / 3}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

/* ========================================
   Wireframe Torus — Rotating ring
   ======================================== */
const WireframeTorus = ({ position, color = '#6366f1' }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.3} floatIntensity={1.5}>
      <mesh ref={meshRef} position={position}>
        <torusGeometry args={[1.2, 0.04, 16, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
    </Float>
  );
};

/* ========================================
   Hero Scene — Composed 3D Scene for Hero
   ======================================== */
export const HeroScene = () => {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={0.5} color="#6366f1" />
      <pointLight position={[-5, -5, 5]} intensity={0.3} color="#06ffa5" />

      {/* Shifted elements to the right to balance the left-aligned text */}
      <FloatingOrb position={[4, 1, -2]} color="#6366f1" size={1.8} speed={0.8} distort={0.4} />
      <FloatingOrb position={[1.5, -2, -3]} color="#a855f7" size={1.4} speed={1.2} distort={0.3} />
      <FloatingOrb position={[3.5, 3, -4]} color="#06ffa5" size={1.0} speed={0.6} distort={0.5} />

      <WireframeTorus position={[4.5, -1, -2]} color="#6366f1" />
      <WireframeTorus position={[1.5, 2.5, -3]} color="#a855f7" />

      <ParticleField count={300} />
    </Canvas>
  );
};

/* ========================================
   Background Scene — Subtle ambient 3D
   ======================================== */
export const BackgroundScene = () => {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 40 }}
        style={{ pointerEvents: 'none' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.15} />
        <FloatingOrb position={[-5, 3, -8]} color="#6366f1" size={2} speed={0.3} distort={0.2} />
        <FloatingOrb position={[5, -2, -6]} color="#a855f7" size={1.5} speed={0.4} distort={0.3} />
        <ParticleField count={150} />
      </Canvas>
    </div>
  );
};

/* ========================================
   Product Scene — 3D scene for product page
   ======================================== */
export const ProductScene = () => {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.2} />
      <pointLight position={[3, 3, 3]} intensity={0.4} color="#6366f1" />
      <FloatingOrb position={[2, 1, -2]} color="#06ffa5" size={0.6} speed={1} distort={0.4} />
      <FloatingOrb position={[-2, -1, -3]} color="#6366f1" size={0.8} speed={0.7} distort={0.3} />
      <ParticleField count={80} />
    </Canvas>
  );
};

export default HeroScene;

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Sparkles, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { InstancedParticles } from './InstancedParticles';
import { generateTreeData } from '../utils/math';
import { TreeMorphState } from '../types';
import * as THREE from 'three';

interface Props {
  treeState: TreeMorphState;
}

export const ArixExperience: React.FC<Props> = ({ treeState }) => {
  // Generate data once
  const particles = useMemo(() => generateTreeData({
    count: 2200, // Total particles
    radius: 3.5,
    height: 9,
    scatterRadius: 15
  }), []);

  // Controls Ref for auto-rotate
  const controlsRef = useRef<any>(null);

  // Smooth camera float/sway for cinematic feel
  useFrame((state) => {
    if (controlsRef.current) {
        // Slow auto rotation
        controlsRef.current.update();
    }
  });

  return (
    <>
      {/* --- LIGHTING --- */}
      <ambientLight intensity={0.2} color="#001100" />
      {/* Main Key Light (Warm Gold) */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={2} 
        color="#ffeebb" 
        castShadow 
      />
      {/* Fill Light (Cool Emerald) */}
      <pointLight position={[-10, 5, -10]} intensity={1} color="#004411" />
      
      {/* Rim Light for drama */}
      <spotLight position={[0, -5, 10]} angle={0.5} intensity={1.5} color="#FFD700" />

      {/* --- ENVIRONMENT --- */}
      {/* City preset gives nice high contrast reflections for the gold */}
      <Environment preset="city" background={false} />

      {/* --- PARTICLES --- */}
      <group position={[0, -1, 0]}>
        {/* We separate instanced meshes by geometry/material type for performance & aesthetics */}
        <InstancedParticles data={particles} state={treeState} type="NEEDLE" />
        <InstancedParticles data={particles} state={treeState} type="ORNAMENT" />
        <InstancedParticles data={particles} state={treeState} type="DIAMOND" />
        
        {/* The Star on Top (Only visible when tree is formed, roughly) */}
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh position={[0, 4.8, 0]} scale={treeState === TreeMorphState.TREE_SHAPE ? 1 : 0.01}>
                <octahedronGeometry args={[0.4, 0]} />
                <meshStandardMaterial 
                    color="#FFD700" 
                    emissive="#FFAA00"
                    emissiveIntensity={4}
                    toneMapped={false}
                />
            </mesh>
        </Float>
      </group>

      {/* --- ATMOSPHERE --- */}
      <Sparkles 
        count={100} 
        scale={12} 
        size={4} 
        speed={0.4} 
        opacity={0.5} 
        color="#FFD700"
      />
      
      <ContactShadows 
        opacity={0.5} 
        scale={20} 
        blur={2} 
        far={4.5} 
        resolution={256} 
        color="#000000" 
      />

      {/* --- POST PROCESSING (The Arix Signature Look) --- */}
      <EffectComposer disableNormalPass>
        {/* Intense Bloom for the glowing lights/gold */}
        <Bloom 
            luminanceThreshold={1.1} // Only very bright things glow (emissive materials)
            mipmapBlur 
            intensity={1.5} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.7} />
        <Noise opacity={0.02} /> 
      </EffectComposer>

      {/* --- CAMERA CONTROLS --- */}
      <OrbitControls 
        ref={controlsRef}
        autoRotate 
        autoRotateSpeed={0.5}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
        minDistance={8}
        maxDistance={20}
      />
    </>
  );
};

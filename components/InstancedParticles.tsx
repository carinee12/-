import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleData, TreeMorphState } from '../types';

interface Props {
  data: ParticleData[];
  state: TreeMorphState;
  type: 'NEEDLE' | 'ORNAMENT' | 'DIAMOND';
}

const tempObject = new THREE.Object3D();
const tempPos = new THREE.Vector3();
const tempQuat = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const targetQuat = new THREE.Quaternion();

// Geometry maps
const geometries = {
  NEEDLE: new THREE.TetrahedronGeometry(0.15), // Sharp, angular for needles
  ORNAMENT: new THREE.IcosahedronGeometry(0.2, 1), // Round but faceted for reflection
  DIAMOND: new THREE.OctahedronGeometry(0.15) // Classic diamond shape
};

export const InstancedParticles: React.FC<Props> = ({ data, state, type }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Filter data for this specific layer
  const items = useMemo(() => data.filter((d) => d.type === type), [data, type]);
  const count = items.length;

  useLayoutEffect(() => {
    if (meshRef.current) {
      // Initialize colors once
      items.forEach((item, i) => {
        meshRef.current!.setColorAt(i, item.color);
      });
      meshRef.current.instanceColor!.needsUpdate = true;
    }
  }, [items]);

  useFrame((stateThree, delta) => {
    if (!meshRef.current) return;

    // Interpolation speed (smooth damping)
    // We use a lerp factor. 
    // If state is TREE, we lerp current position to treePosition.
    // However, to make it performant, we calculate the interpolated state on the fly 
    // instead of mutating the 'current' property in the data array heavily.
    
    // We use a global lerp factor based on the state for a unified transition, 
    // but adds some noise per particle for organic feel.
    
    const time = stateThree.clock.getElapsedTime();
    const isForming = state === TreeMorphState.TREE_SHAPE;
    
    // Damping factor for smooth movement
    const alpha = 3.5 * delta; 

    items.forEach((item, i) => {
      // 1. Get current instance Matrix
      meshRef.current!.getMatrixAt(i, tempObject.matrix);
      tempObject.matrix.decompose(tempPos, tempQuat, tempScale);

      // 2. Determine Target
      const targetPos = isForming ? item.treePosition : item.scatterPosition;
      // For rotation, we convert Euler to Quat
      const rotEuler = isForming ? item.treeRotation : item.scatterRotation;
      targetQuat.setFromEuler(rotEuler);

      // 3. Add some floating noise when in Scattered state
      if (!isForming) {
        targetPos.y += Math.sin(time + item.id) * 0.005;
        targetPos.x += Math.cos(time * 0.5 + item.id) * 0.005;
      } else {
        // Subtle shimmer in tree state
        targetQuat.x += Math.sin(time * 2 + item.id) * 0.002;
      }

      // 4. Lerp Position
      tempPos.lerp(targetPos, alpha);
      
      // 5. Slerp Rotation
      tempQuat.slerp(targetQuat, alpha);

      // 6. Scale Animation (pulse slightly on diamonds)
      let s = item.scale;
      if (type === 'DIAMOND') {
        s = item.scale * (1 + Math.sin(time * 5 + item.id) * 0.2);
      }
      tempScale.setScalar(s);

      // 7. Update Matrix
      tempObject.position.copy(tempPos);
      tempObject.quaternion.copy(tempQuat);
      tempObject.scale.copy(tempScale);
      tempObject.updateMatrix();
      
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Material Selection based on Arix Aesthetics
  const renderMaterial = () => {
    if (type === 'NEEDLE') {
      return (
        <meshStandardMaterial 
          color="#034d1b"
          roughness={0.6}
          metalness={0.1}
          emissive="#001a08"
          emissiveIntensity={0.2}
        />
      );
    }
    if (type === 'ORNAMENT') {
      // High polish gold
      return (
        <meshStandardMaterial 
          roughness={0.1}
          metalness={1}
          envMapIntensity={2}
          color="#FFD700"
        />
      );
    }
    if (type === 'DIAMOND') {
      // High glow material
      return (
        <meshPhysicalMaterial 
          color="#ffffff"
          roughness={0}
          metalness={0.1}
          transmission={0.9} // Glass-like
          thickness={1}
          emissive="#ffffff"
          emissiveIntensity={2} // Triggers Bloom
          toneMapped={false}
        />
      );
    }
    return <meshStandardMaterial />;
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometries[type], undefined, count]}
      castShadow
      receiveShadow
    >
      {renderMaterial()}
    </instancedMesh>
  );
};

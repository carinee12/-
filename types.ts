import * as THREE from 'three';

export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}

export interface ParticleData {
  id: number;
  // The target position when forming the tree
  treePosition: THREE.Vector3;
  treeRotation: THREE.Euler;
  // The target position when scattered
  scatterPosition: THREE.Vector3;
  scatterRotation: THREE.Euler;
  // Current dynamic state
  currentPosition: THREE.Vector3;
  currentRotation: THREE.Euler;
  // Visuals
  scale: number;
  type: 'NEEDLE' | 'ORNAMENT' | 'DIAMOND';
  color: THREE.Color;
}

export interface TreeConfig {
  count: number;
  radius: number;
  height: number;
  scatterRadius: number;
}

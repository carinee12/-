import * as THREE from 'three';
import { ParticleData, TreeConfig } from '../types';

// Constants for Arix Palette
const COLOR_EMERALD = new THREE.Color('#024518');
const COLOR_EMERALD_DARK = new THREE.Color('#001a08');
const COLOR_GOLD = new THREE.Color('#FFD700');
const COLOR_ROSE_GOLD = new THREE.Color('#E0BFB8');

export const generateTreeData = (config: TreeConfig): ParticleData[] => {
  const data: ParticleData[] = [];
  const { count, radius, height, scatterRadius } = config;

  for (let i = 0; i < count; i++) {
    // --- 1. TREE SHAPE CALCULATION (Spiral Cone) ---
    // Normalized height (0 to 1)
    const yNorm = i / count;
    // The actual Y position (-height/2 to height/2)
    const y = (yNorm - 0.5) * height;
    
    // Radius at this height (wider at bottom, narrow at top)
    // Using a power function gives a nice curve to the tree
    const r = radius * (1 - Math.pow(yNorm, 0.8));
    
    // Spiral angle (Golden Angle approximation for natural distribution)
    const theta = i * 2.4; 

    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);

    const treePos = new THREE.Vector3(x, y, z);
    
    // Random rotation for the tree state (needles facing out roughly)
    const treeRot = new THREE.Euler(
      Math.random() * Math.PI,
      theta, // Align roughly with the spiral
      Math.random() * 0.5
    );

    // --- 2. SCATTERED SHAPE CALCULATION (Spherical Chaos) ---
    const u = Math.random();
    const v = Math.random();
    const phi = Math.acos(2 * u - 1);
    const az = 2 * Math.PI * v;
    const sr = scatterRadius * Math.cbrt(Math.random()); // Cubic root for uniform sphere distribution

    const sx = sr * Math.sin(phi) * Math.cos(az);
    const sy = sr * Math.sin(phi) * Math.sin(az);
    const sz = sr * Math.cos(phi);

    const scatterPos = new THREE.Vector3(sx, sy, sz);
    const scatterRot = new THREE.Euler(
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    );

    // --- 3. TYPE & COLOR ASSIGNMENT ---
    const rand = Math.random();
    let type: ParticleData['type'] = 'NEEDLE';
    let color = COLOR_EMERALD;
    let scale = 0.5 + Math.random() * 0.5;

    // 85% Needles, 10% Gold Ornaments, 5% Diamonds
    if (rand > 0.95) {
      type = 'DIAMOND';
      color = new THREE.Color('#FFFFFF'); // Sparkle white
      scale = 0.8;
    } else if (rand > 0.85) {
      type = 'ORNAMENT';
      color = Math.random() > 0.5 ? COLOR_GOLD : COLOR_ROSE_GOLD;
      scale = 1.2;
    } else {
      // Needles vary slightly in green
      color = Math.random() > 0.5 ? COLOR_EMERALD : COLOR_EMERALD_DARK;
    }

    data.push({
      id: i,
      treePosition: treePos,
      treeRotation: treeRot,
      scatterPosition: scatterPos,
      scatterRotation: scatterRot,
      currentPosition: scatterPos.clone(), // Start scattered
      currentRotation: scatterRot.clone(),
      scale,
      type,
      color,
    });
  }

  return data;
};

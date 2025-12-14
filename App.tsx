import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { ArixExperience } from './components/ArixExperience';
import { UIOverlay } from './components/UIOverlay';
import { TreeMorphState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeMorphState.SCATTERED 
        ? TreeMorphState.TREE_SHAPE 
        : TreeMorphState.SCATTERED
    );
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-black to-[#011405]">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas
          shadows
          dpr={[1, 2]} // Support high pixel ratio for retina screens
          camera={{ position: [0, 0, 16], fov: 45 }}
          gl={{ 
            antialias: false, // Postprocessing handles AA usually, or we turn it off for performance with Bloom
            toneMappingExposure: 1.2
          }}
        >
          <Suspense fallback={null}>
            <ArixExperience treeState={treeState} />
          </Suspense>
        </Canvas>
        <Loader 
          containerStyles={{ background: 'black' }} 
          barStyles={{ height: '2px', background: '#FFD700' }}
          dataInterpolation={(p) => `Loading Luxury ${p.toFixed(0)}%`}
        />
      </div>

      {/* UI Overlay Layer */}
      <UIOverlay currentState={treeState} onToggle={toggleState} />
    </div>
  );
};

export default App;

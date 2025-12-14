import React from 'react';
import { TreeMorphState } from '../types';

interface Props {
  currentState: TreeMorphState;
  onToggle: () => void;
}

export const UIOverlay: React.FC<Props> = ({ currentState, onToggle }) => {
  const isTree = currentState === TreeMorphState.TREE_SHAPE;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10 text-[#FFD700]">
      {/* Header / Branding */}
      <header className="flex flex-col items-center md:items-start space-y-2 opacity-90">
        <h1 className="text-3xl md:text-5xl font-bold tracking-widest font-serif" style={{ fontFamily: 'Cinzel, serif' }}>
          ARIX
        </h1>
        <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent md:via-[#FFD700] md:to-transparent md:from-[#FFD700]"></div>
        <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-emerald-100/70 font-light">
          Signature Collection
        </p>
      </header>

      {/* Center Message (optional interaction prompt) */}
      <div className={`transition-opacity duration-1000 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center ${isTree ? 'opacity-0' : 'opacity-100'}`}>
         <h2 className="text-4xl md:text-6xl font-serif text-white/10 select-none pointer-events-none">
            CHAOS
         </h2>
      </div>
      
      <div className={`transition-opacity duration-1000 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center ${!isTree ? 'opacity-0' : 'opacity-100'}`}>
         <h2 className="text-4xl md:text-6xl font-serif text-white/10 select-none pointer-events-none">
            ORDER
         </h2>
      </div>

      {/* Footer / Controls */}
      <footer className="flex flex-col items-center w-full pointer-events-auto">
        <button
          onClick={onToggle}
          className="group relative px-8 py-4 bg-black/40 backdrop-blur-md border border-[#FFD700]/30 hover:border-[#FFD700] transition-all duration-500 rounded-sm overflow-hidden"
        >
          {/* Button Background Glow */}
          <div className="absolute inset-0 bg-[#FFD700]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
          
          <div className="relative flex items-center space-x-4">
             <span className={`h-2 w-2 rounded-full transition-colors duration-500 ${isTree ? 'bg-[#FFD700] shadow-[0_0_10px_#FFD700]' : 'bg-emerald-500'}`} />
             <span className="font-serif tracking-widest text-lg md:text-xl uppercase">
               {isTree ? 'Disperse' : 'Assemble'}
             </span>
          </div>
        </button>
        
        <div className="mt-4 text-[10px] text-emerald-200/40 tracking-widest font-mono">
          INTERACTIVE 3D EXPERIENCE
        </div>
      </footer>
    </div>
  );
};

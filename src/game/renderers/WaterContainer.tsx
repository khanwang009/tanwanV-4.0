import React, { useState } from 'react';
import { StepRendererProps } from '../types/engine';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'motion/react';

function Tank({ dimensions, waterHeight }: any) {
  const [l, w, h] = dimensions;
  
  const maxDim = Math.max(l, w, h);
  const scale = 2 / maxDim;
  
  const sx = l * scale;
  const sz = w * scale;
  const sy = h * scale;

  const waterSy = waterHeight * scale;

  return (
    <group>
      {/* Outer Glass Tank */}
      <mesh position={[0, sy/2, 0]}>
         <boxGeometry args={[sx, sy, sz]} />
         <meshPhysicalMaterial 
            color="#ffffff" 
            transmission={0.9} 
            opacity={1} 
            transparent 
            roughness={0} 
            ior={1.5} 
            thickness={0.05} 
         />
         <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(sx, sy, sz)]} />
            <lineBasicMaterial color="#1A1A1A" linewidth={1} />
         </lineSegments>
      </mesh>

      {/* Inner Water */}
      {waterHeight > 0 && (
         <mesh position={[0, waterSy/2, 0]}>
            <boxGeometry args={[sx - 0.02, waterSy - 0.02, sz - 0.02]} />
            <meshStandardMaterial color="#2E5BFF" transparent opacity={0.6} />
         </mesh>
      )}

      {/* Grid base */}
      <gridHelper args={[5, 10, '#888', '#ccc']} position={[0, 0, 0]} />
    </group>
  );
}

export const WaterContainer: React.FC<StepRendererProps> = ({ step, onSuccess, onFail }) => {
  const { question, dimensions, targetWaterHeight, options, correctIndex } = step.payload;
  const [currentHeight, setCurrentHeight] = useState(0);

  const [_, h] = [dimensions[0], dimensions[2]]; // target max height is dimensions[2]
  // if dimensions = [L, W, H], actually dimensions[1] is W or Depth. Let's use dimensions[2] as H.
  const tankH = dimensions[2];

  const handleSelect = (idx: number) => {
    if (idx === correctIndex) {
      if (currentHeight === targetWaterHeight) {
          onSuccess();
      } else {
          // forces them to set water level first
          alert("Please fill the water to the target height first!");
      }
    } else {
      onFail();
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full pb-8">
      <div className="text-center font-medium text-ink mb-2">{question}</div>
      
      <div className="flex-1 bg-[#EEF0F2] rounded-game overflow-hidden relative border border-editorial shadow-inner mb-4">
         <Canvas camera={{ position: [2, 3, 4], fov: 45 }}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <Tank dimensions={dimensions} waterHeight={currentHeight} />
            <OrbitControls enableZoom={true} enablePan={false} autoRotate={currentHeight === 0} />
         </Canvas>
         
         <div className="absolute left-4 bottom-4 top-4 flex flex-col items-center bg-white/80 p-2 rounded-game border border-editorial pointer-events-auto">
            <div className="text-[10px] font-bold text-muted mb-2 tracking-widest uppercase">水位</div>
            <input 
               type="range" 
               min="0" 
               max={tankH} 
               step="0.5" 
               value={currentHeight} 
               onChange={(e) => setCurrentHeight(parseFloat(e.target.value))}
               className="flex-1 appearance-none bg-editorial rounded-full w-2 slider-vertical"
               style={{ writingMode: 'vertical-lr' as any, direction: 'rtl' as any }}
            />
            <div className="text-xs font-mono font-bold mt-2 text-ink">{currentHeight}h</div>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
         {options?.map((opt: string, idx: number) => (
            <motion.button
               key={idx}
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => handleSelect(idx)}
               className={`py-4 border border-editorial rounded-game text-ink font-bold shadow-sm transition-colors ${currentHeight === targetWaterHeight ? 'bg-white hover:bg-[#F8F9FA]' : 'bg-[#EEE] opacity-50 cursor-not-allowed'}`}
               disabled={currentHeight !== targetWaterHeight}
            >
               {opt}
            </motion.button>
         ))}
      </div>
      {currentHeight !== targetWaterHeight && (
          <div className="text-center text-[10px] text-accent font-bold tracking-widest mt-2">
              (答题前请先将水注满至高度 {targetWaterHeight})
          </div>
      )}
    </div>
  );
};

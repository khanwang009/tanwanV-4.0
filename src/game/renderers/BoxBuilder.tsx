import React, { useState, useEffect } from 'react';
import { StepRendererProps } from '../types/engine';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'motion/react';

function ExplodedBox({ dimensions, progress }: any) {
  const [l, w, h] = dimensions;
  
  const maxDim = Math.max(l, w, h);
  const scale = 2 / maxDim;
  
  const sx = l * scale;
  const sz = w * scale;
  const sy = h * scale;

  // The faces and their initial offsets
  const faces = [
    { name: 'front', rot: [0, 0, 0], pos: [0, 0, sz/2], outOffset: [0, 0, 1] },
    { name: 'back', rot: [0, Math.PI, 0], pos: [0, 0, -sz/2], outOffset: [0, 0, -1] },
    { name: 'top', rot: [-Math.PI / 2, 0, 0], pos: [0, sy/2, 0], outOffset: [0, 1, 0] },
    { name: 'bottom', rot: [Math.PI / 2, 0, 0], pos: [0, -sy/2, 0], outOffset: [0, -1, 0] },
    { name: 'left', rot: [0, -Math.PI / 2, 0], pos: [-sx/2, 0, 0], outOffset: [-1, 0, 0] },
    { name: 'right', rot: [0, Math.PI / 2, 0], pos: [sx/2, 0, 0], outOffset: [1, 0, 0] },
  ];

  return (
    <group>
       {faces.map((face) => {
         let planeW, planeH;
         if (face.name === 'front' || face.name === 'back') { planeW = sx; planeH = sy; }
         else if (face.name === 'top' || face.name === 'bottom') { planeW = sx; planeH = sz; }
         else { planeW = sz; planeH = sy; }
         
         const actRot = new THREE.Euler(...face.rot);
         
         // progress 0 = fully exploded outOffset
         // progress 1 = assembled at pos
         const currentPos = [
            face.pos[0] + face.outOffset[0] * (1 - progress),
            face.pos[1] + face.outOffset[1] * (1 - progress),
            face.pos[2] + face.outOffset[2] * (1 - progress)
         ];

         return (
           <mesh 
             key={face.name} 
             position={new THREE.Vector3(...currentPos)} 
             rotation={actRot}
           >
             <planeGeometry args={[planeW, planeH]} />
             <meshStandardMaterial 
                color="#FFC107" 
                side={THREE.DoubleSide}
                roughness={0.5}
             />
             <lineSegments>
                <edgesGeometry args={[new THREE.PlaneGeometry(planeW, planeH)]} />
                <lineBasicMaterial color="#1A1A1A" linewidth={2} />
             </lineSegments>
           </mesh>
         )
       })}
    </group>
  );
}

export const BoxBuilder: React.FC<StepRendererProps> = ({ step, onSuccess, onFail }) => {
  const { question, dimensions, options, correctIndex } = step.payload;
  const [progress, setProgress] = useState(0);

  const handleSelect = (idx: number) => {
    if (idx === correctIndex) onSuccess();
    else onFail();
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full pb-8">
      <div className="text-center font-medium text-ink mb-2">{question}</div>
      
      <div className="flex-1 bg-[#EEF0F2] rounded-game overflow-hidden relative border border-editorial shadow-inner mb-4">
         <Canvas camera={{ position: [3, 3, 4], fov: 45 }}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={1} />
            <ExplodedBox dimensions={dimensions || [5,3,4]} progress={progress} />
            <OrbitControls enableZoom={true} enablePan={false} autoRotate={true} autoRotateSpeed={0.5} />
         </Canvas>
         
         <div className="absolute left-4 bottom-4 right-4 flex flex-col items-center bg-white/80 p-3 rounded-game border border-editorial pointer-events-auto">
            <div className="text-[10px] font-bold text-muted mb-2 tracking-widest uppercase">组装拉杆</div>
            <input 
               type="range" 
               min="0" 
               max="1" 
               step="0.01" 
               value={progress} 
               onChange={(e) => setProgress(parseFloat(e.target.value))}
               className="w-full appearance-none bg-editorial rounded-full h-2 slider-horizontal accent-ink"
            />
         </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
         {options?.map((opt: string, idx: number) => (
            <motion.button
               key={idx}
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => handleSelect(idx)}
               className="py-4 border border-editorial bg-white rounded-game text-ink font-bold shadow-sm transition-colors hover:bg-[#F8F9FA]"
            >
               {opt}
            </motion.button>
         ))}
      </div>
    </div>
  );
};

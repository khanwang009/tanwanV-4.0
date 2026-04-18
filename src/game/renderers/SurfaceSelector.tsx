import React, { useState, useMemo, useRef } from 'react';
import { StepRendererProps } from '../types/engine';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const FACE_CONFIG = [
  { name: 'front', rot: [0, 0, 0], pos: [0, 0, 0.5] },
  { name: 'back', rot: [0, Math.PI, 0], pos: [0, 0, -0.5] },
  { name: 'top', rot: [-Math.PI / 2, 0, 0], pos: [0, 0.5, 0] },
  { name: 'bottom', rot: [Math.PI / 2, 0, 0], pos: [0, -0.5, 0] },
  { name: 'left', rot: [0, -Math.PI / 2, 0], pos: [-0.5, 0, 0] },
  { name: 'right', rot: [0, Math.PI / 2, 0], pos: [0.5, 0, 0] },
];

function BoxFaces({ dimensions, selected, onToggle }: any) {
  const [l, w, h] = dimensions;
  
  // Normalize visually by tracking max dim
  const maxDim = Math.max(l, w, h);
  const scale = 2 / maxDim;
  
  const sl = l * scale;
  const sw = w * scale; // usually width = depth in math problems, let's assume dim is [L, Depth, Height] or [L, W, H]
  // Dimensions typical format: [length(width/x), depth(y/z), height(y/z)]
  // Let's standardise: x=l, z=w, y=h
  const sx = l * scale;
  const sz = w * scale;
  const sy = h * scale;

  return (
    <group>
       <mesh>
         {/* Inner wireframe just to hold spatial context if everything is unselected */}
         <boxGeometry args={[sx, sy, sz]} />
         <meshBasicMaterial color="#ccc" wireframe={true} transparent opacity={0.2} />
       </mesh>
       {FACE_CONFIG.map((face) => {
         const isSelected = selected.includes(face.name);
         
         let planeW, planeH;
         if (face.name === 'front' || face.name === 'back') { planeW = sx; planeH = sy; }
         else if (face.name === 'top' || face.name === 'bottom') { planeW = sx; planeH = sz; }
         else { planeW = sz; planeH = sy; }
         
         const actRot = new THREE.Euler(...face.rot);
         const actPos = new THREE.Vector3(
            face.pos[0] * sx,
            face.pos[1] * sy,
            face.pos[2] * sz
         );

         return (
           <mesh 
             key={face.name} 
             position={actPos} 
             rotation={actRot}
             onClick={(e) => { e.stopPropagation(); onToggle(face.name); }}
           >
             <planeGeometry args={[planeW, planeH]} />
             <meshStandardMaterial 
                color={isSelected ? '#2E5BFF' : '#ffffff'} 
                side={THREE.DoubleSide}
                transparent 
                opacity={isSelected ? 0.9 : 0.4}
                roughness={0.2}
                metalness={0.1}
             />
             <lineSegments>
                <edgesGeometry args={[new THREE.PlaneGeometry(planeW, planeH)]} />
                <lineBasicMaterial color={isSelected ? '#ffffff' : '#1A1A1A'} linewidth={2} />
             </lineSegments>
           </mesh>
         )
       })}
    </group>
  );
}

export const SurfaceSelector: React.FC<StepRendererProps> = ({ step, onSuccess, onFail }) => {
  const { question, dimensions, targetSurfaces } = step.payload;
  const [selected, setSelected] = useState<string[]>([]);

  const toggleFace = (name: string) => {
    setSelected(prev => 
      prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]
    );
  };

  const checkResult = () => {
    if (selected.length !== targetSurfaces.length) {
      onFail();
      return;
    }
    const isCorrect = selected.every(f => targetSurfaces.includes(f));
    if (isCorrect) onSuccess();
    else onFail();
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full pb-8">
      <div className="text-center font-medium text-ink mb-2 px-4 shadow-sm pb-4">{question}</div>
      <div className="text-center text-xs text-muted mb-4 uppercase tracking-widest font-bold">
         点击面进行选中或取消
      </div>

      <div className="flex-1 bg-[#EEF0F2] rounded-game overflow-hidden relative border border-editorial shadow-inner">
         <Canvas camera={{ position: [2, 2, 3], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <BoxFaces dimensions={dimensions || [10,10,10]} selected={selected} onToggle={toggleFace} />
            <OrbitControls enableZoom={true} enablePan={false} autoRotate={!selected.length} autoRotateSpeed={0.5} />
         </Canvas>
      </div>

      <div className="mt-6 flex justify-between items-center gap-4">
         <div className="text-xs font-mono bg-white border border-editorial px-3 py-2 rounded">
            已选: {selected.length} / {targetSurfaces?.length || '?'}
         </div>
         <button 
           onClick={checkResult}
           className="flex-1 py-3 bg-ink text-white font-bold text-xs uppercase tracking-widest rounded-game shadow-game hover:opacity-90"
         >
           确认选择
         </button>
      </div>
    </div>
  );
};

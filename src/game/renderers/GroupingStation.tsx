import React, { useState } from 'react';
import { StepRendererProps } from '../types/engine';
import { motion, AnimatePresence } from 'motion/react';

export const GroupingStation: React.FC<StepRendererProps> = ({ step, onSuccess, onFail }) => {
  const { question, items, groups, correctMapping } = step.payload;
  
  // Track which group each item is currently in
  // null means not placed yet
  const [placements, setPlacements] = useState<Record<string, number | null>>(() => {
    const init: Record<string, number | null> = {};
    items?.forEach((item: string) => { init[item] = null; });
    return init;
  });

  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const handleGroupClick = (groupIndex: number) => {
    if (selectedItem) {
      setPlacements(prev => ({ ...prev, [selectedItem]: groupIndex }));
      setSelectedItem(null);
    }
  };

  const checkResult = () => {
    let allPlacedInfo = true;
    let allCorrect = true;

    for (const item of items) {
      if (placements[item] === null) {
        allPlacedInfo = false;
        break;
      }
      if (placements[item] !== correctMapping[item]) {
        allCorrect = false;
      }
    }

    if (!allPlacedInfo) {
      // should ideally not happen if button disabled
      return; 
    }

    if (allCorrect) {
      onSuccess();
    } else {
      onFail();
    }
  };

  const allPlaced = Object.values(placements).every(val => val !== null);

  return (
    <div className="flex-1 flex flex-col w-full h-full pb-8">
      <div className="text-center font-medium text-ink mb-6">{question}</div>
      
      {/* Unplaced Items Pool */}
      <div className="flex flex-wrap gap-2 mb-8 min-h-[40px]">
        <AnimatePresence>
          {items.map((item: string) => (
             placements[item] === null && (
                 <motion.button
                   layoutId={`item-${item}`}
                   key={item}
                   onClick={() => setSelectedItem(item === selectedItem ? null : item)}
                   className={`px-4 py-2 border rounded-game font-mono text-sm shadow-sm transition-colors ${selectedItem === item ? 'bg-ink text-white border-ink' : 'bg-white border-editorial text-ink'}`}
                 >
                 {item}
               </motion.button>
             )
          ))}
        </AnimatePresence>
      </div>

      {/* Drop Zones */}
      <div className="grid grid-cols-2 gap-4 flex-1">
         {groups?.map((groupName: string, gIdx: number) => (
            <div 
               key={gIdx} 
               onClick={() => handleGroupClick(gIdx)}
               className={`border-2 border-dashed rounded-game p-4 flex flex-col ${selectedItem ? 'border-accent bg-accent/5 cursor-pointer' : 'border-editorial bg-white'}`}
            >
               <div className="text-center text-xs font-bold uppercase tracking-wider text-muted mb-4 border-b border-editorial pb-2">{groupName}</div>
               <div className="flex-1 flex flex-wrap gap-2 content-start">
                  <AnimatePresence>
                     {items.map((item: string) => (
                        placements[item] === gIdx && (
                           <motion.button
                             layoutId={`item-${item}`}
                             key={item}
                             onClick={(e) => {
                               e.stopPropagation();
                               setPlacements(prev => ({...prev, [item]: null}));
                             }}
                             className="px-3 py-1 bg-[#F0F2F5] border border-editorial rounded-game font-mono text-xs text-ink hover:line-through"
                           >
                             {item}
                           </motion.button>
                        )
                     ))}
                  </AnimatePresence>
               </div>
            </div>
         ))}
      </div>

      <div className="mt-8">
        <button 
           disabled={!allPlaced}
           onClick={checkResult}
           className={`w-full py-4 rounded-game font-bold text-xs uppercase tracking-widest ${allPlaced ? 'bg-ink text-white shadow-game' : 'bg-[#EEE] text-muted cursor-not-allowed'}`}
        >
          {allPlaced ? '检查答案' : '请先放置所有元素'}
        </button>
      </div>
    </div>
  );
};

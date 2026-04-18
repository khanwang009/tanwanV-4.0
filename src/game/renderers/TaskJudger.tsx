import React from 'react';
import { StepRendererProps } from '../types/engine';
import { motion } from 'motion/react';

export const TaskJudger: React.FC<StepRendererProps> = ({ step, onSuccess, onFail }) => {
  const { question, options, correctIndex } = step.payload;

  const handleSelect = (idx: number) => {
    if (idx === correctIndex) onSuccess();
    else onFail();
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full justify-between pb-8">
       <div className="flex-1 flex items-center justify-center p-6 text-xl text-ink font-medium text-center leading-relaxed">
          {question}
       </div>
       <div className="space-y-3">
          {options?.map((opt: string, idx: number) => (
             <motion.button
                key={idx}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect(idx)}
                className="w-full text-left p-4 bg-white border border-editorial rounded-game shadow-sm text-ink font-semibold flex items-center hover:bg-[#F8F9FA]"
             >
                <div className="w-8 h-8 rounded shrink-0 bg-ink text-white flex items-center justify-center mr-4 font-serif italic">
                   {String.fromCharCode(65 + idx)}
                </div>
                {opt}
             </motion.button>
          ))}
       </div>
    </div>
  );
};

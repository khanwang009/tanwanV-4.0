import React, { useState } from 'react';
import { StepConfig } from '../types/engine';
import { RendererRegistry } from './RendererRegistry';
import { motion, AnimatePresence } from 'motion/react';

interface GameEngineProps {
  steps: StepConfig[];
  onComplete: () => void;
  onTrack: (stepId: string, result: boolean) => void;
}

export const GameEngine: React.FC<GameEngineProps> = ({ steps, onComplete, onTrack }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showFeedback, setShowFeedback] = useState<'success' | 'fail' | null>(null);

  const currentStep = steps[currentStepIndex];
  
  if (!currentStep) return null;

  const handleSuccess = () => {
    setShowFeedback('success');
    onTrack(currentStep.stepId, true);
    setTimeout(() => {
      setShowFeedback(null);
      if (currentStepIndex < steps.length - 1) {
        setCurrentStepIndex(currentStepIndex + 1);
      } else {
        onComplete();
      }
    }, 1500);
  };

  const handleFail = () => {
    setShowFeedback('fail');
    onTrack(currentStep.stepId, false);
    setTimeout(() => {
      setShowFeedback(null);
    }, 1500);
  };

  const Renderer = RendererRegistry[currentStep.interactionType] || RendererRegistry['task_judger'];

  // Progress calculations
  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;

  return (
    <div className="flex-1 flex flex-col relative bg-[#F8F9FA] overflow-hidden">
        {/* HUD */}
        <div className="p-6 pb-2 pointer-events-none z-10">
           <div className="flex justify-between items-end mb-4">
               <div>
                   <div className="text-[10px] tracking-widest text-[#666] font-bold mb-1">
                       第 {currentStepIndex + 1} / {steps.length} 关
                   </div>
                   <h2 className="text-xl font-serif text-ink tracking-tight font-bold">
                       {currentStep.title}
                   </h2>
               </div>
               <div className="flex gap-1">
                   {steps.map((_, i) => (
                       <div key={i} className={`h-1 w-6 rounded-full ${i <= currentStepIndex ? 'bg-ink' : 'bg-[#E0E0E0]'}`} />
                   ))}
               </div>
           </div>
           
           <div className="text-sm text-[#444] bg-white p-3 rounded-game border border-editorial shadow-sm pointer-events-auto">
               🎯 {currentStep.goal}
           </div>
        </div>

        {/* Renderer Stage */}
        <div className="flex-1 relative p-4 flex flex-col justify-center items-center">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep.stepId}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="w-full h-full flex flex-col"
                >
                    <Renderer step={currentStep} onSuccess={handleSuccess} onFail={handleFail} />
                </motion.div>
            </AnimatePresence>
        </div>

        {/* Global Feedback Layer */}
        <AnimatePresence>
            {showFeedback === 'success' && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center bg-green-50/80 backdrop-blur-sm"
                >
                    <motion.div 
                        initial={{ scale: 0, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", bounce: 0.6 }}
                        className="bg-white px-8 py-4 rounded-game shadow-game border-2 border-green-500 text-green-600 font-serif text-3xl font-bold"
                    >
                        太棒了！
                    </motion.div>
                </motion.div>
            )}
            
            {showFeedback === 'fail' && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center bg-red-50/80 backdrop-blur-sm"
                >
                    <motion.div 
                        initial={{ x: -20 }}
                        animate={{ x: [20, -20, 10, -10, 0] }}
                        className="bg-white px-8 py-4 rounded-game shadow-game border-2 border-red-500 text-red-600 font-serif text-xl font-bold"
                    >
                        再想想哦...
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
};

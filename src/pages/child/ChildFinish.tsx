import { CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ChildFinish() {
  return (
    <div className="flex-1 flex flex-col p-8 bg-bg justify-center">
       <div className="flex flex-col items-center border border-editorial bg-white p-10 rounded-game shadow-game text-center space-y-6">
          <div className="text-sm font-serif text-accent font-bold">训练完成</div>
          <h1 className="text-4xl font-serif text-ink tracking-tight font-bold">已保存</h1>
          <p className="text-xs text-muted uppercase tracking-widest leading-relaxed">
             成果已记录<br/>
             请将手机交还给家长
          </p>
       </div>
    </div>
  );
}

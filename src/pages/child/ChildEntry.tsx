import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PlayCircle, Target, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ChildEntry() {
  const { id } = useParams();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/session/' + id)
      .then(res => res.json())
      .then(data => {
         if (data.success) {
            setSession(data.session);
         }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex-1 flex items-center justify-center">正在加载你的专属任务...</div>;
  if (!session) return <div className="flex-1 flex flex-col items-center justify-center space-y-4">
     <AlertCircle className="w-12 h-12 text-slate-300" />
     <span className="text-slate-500">找不到该任务哦，请让爸爸妈妈重新发一下。</span>
  </div>;

  return (
    <div className="flex-1 flex flex-col bg-white">
       <div className="h-12 bg-bg flex items-center justify-center text-xs font-bold border-b border-editorial uppercase tracking-widest text-ink">
         训练关卡
       </div>
       <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-8">
          <div className="text-center space-y-3">
             <h1 className="text-3xl font-serif tracking-tight text-ink">挑战任务</h1>
             <p className="text-muted text-sm px-4">
                共被拆成了 <span className="text-accent font-bold">{session.decomposition?.learningSteps?.length || 0}</span> 个闯关节点
             </p>
          </div>

          <div className="w-full bg-[#F0F7FF] p-4 rounded-game border border-[#BCD4F0]">
             <div className="text-xs text-accent font-bold mb-2">目标技能点</div>
             <div className="flex flex-col gap-2">
                {session.decomposition?.knowledgePoints?.map((kp: any) => (
                   <span key={kp.id} className="text-xs font-mono text-ink">
                      - {kp.name}
                   </span>
                ))}
             </div>
          </div>
       </div>

       <div className="p-6">
          <button 
             onClick={() => navigate(`/play/${id}/training`)}
             className="w-full py-3 bg-accent text-white rounded-game font-bold text-sm shadow-soft flex items-center justify-center hover:opacity-90 active:scale-95 transition-all uppercase tracking-wider"
          >
             开始训练
          </button>
       </div>
    </div>
  );
}

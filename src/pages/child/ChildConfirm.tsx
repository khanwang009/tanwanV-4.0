import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, HelpCircle, FileImage } from 'lucide-react';
import { motion } from 'motion/react';

export default function ChildConfirm() {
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

  const handleConfirm = async (result: 'already_know' | 'not_yet') => {
    try {
      await fetch(`/api/session/${id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finalResult: result })
      });
      navigate(`/play/${id}/finish`);
    } catch(e) {
      console.error(e);
    }
  };

  if (loading) return <div className="flex-1 flex items-center justify-center">加载中...</div>;
  if (!session) return <div className="flex-1 flex items-center justify-center">找不到任务</div>;

  return (
    <div className="flex-1 flex flex-col p-8 bg-white overflow-y-auto space-y-8">
       <div className="pt-8 flex flex-col items-center border-b border-editorial pb-6 text-center">
          <div className="text-sm font-serif text-accent font-bold mb-2">已完成</div>
          <h1 className="text-4xl font-serif text-ink tracking-tight font-bold">做得很棒！</h1>
          <p className="text-[0.65rem] text-muted mt-3 tracking-widest uppercase font-bold">恭喜你搞定了全部节点</p>
       </div>
       
       <div className="bg-bg p-6 rounded-game border border-editorial flex flex-col items-center">
          <div className="text-xs font-bold text-ink uppercase tracking-widest mb-4">
             原题回看确认
          </div>
          <div className="bg-white p-2 rounded-game border border-editorial shadow-sm mb-4 w-full">
             <img src={session.imageUrl} alt="错题" className="w-full h-auto object-contain max-h-48" />
          </div>
          <p className="text-xs text-muted text-center leading-relaxed">
              请拿出纸笔，或者看看这道题，现在你能做出来了吗？<br/>
              系统将记录你的选择。
          </p>
       </div>

       <div className="grid grid-cols-2 gap-3 pt-4">
          <button 
             onClick={() => handleConfirm('not_yet')}
             className="w-full py-3 bg-[#EEE] text-ink border-none rounded-game font-bold text-xs uppercase tracking-widest hover:bg-editorial transition-colors"
          >
             还不会做
          </button>
          
          <button 
             onClick={() => handleConfirm('already_know')}
             className="w-full py-3 bg-ink text-bg border-none rounded-game font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-colors"
          >
             已经会做
          </button>
       </div>
    </div>
  );
}

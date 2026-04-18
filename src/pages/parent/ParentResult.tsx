import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Copy, Share2, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function ParentResult() {
  const { sessionId } = useParams();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let timeoutId: any;
    const fetchSession = () => {
      fetch('/api/session/' + sessionId)
        .then(res => res.json())
        .then(data => {
           if (data.success) {
              setSession(data.session);
              if (data.session.status === 'processing') {
                timeoutId = setTimeout(fetchSession, 2000);
              } else {
                setLoading(false);
              }
           } else {
              setLoading(false);
           }
        })
        .catch(() => setLoading(false));
    };
    fetchSession();
    return () => clearTimeout(timeoutId);
  }, [sessionId]);

  const trainingLink = `${window.location.origin}/play/${sessionId}`;

  const copyLink = () => {
     navigator.clipboard.writeText(trainingLink);
     setCopied(true);
     setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="flex-1 flex flex-col items-center justify-center space-y-4">
      <div className="w-8 h-8 border-4 border-ink border-t-transparent rounded-full animate-spin"></div>
      <div className="text-sm font-bold tracking-widest text-ink">加载核心模块...</div>
  </div>;

  if (!session) return <div className="p-6 text-center text-muted">找不到该任务记录</div>;

  if (session.status === 'processing') return <div className="flex-1 flex flex-col items-center justify-center space-y-4">
      <div className="w-8 h-8 border-4 border-ink border-t-transparent rounded-full animate-spin"></div>
      <div className="text-sm font-bold tracking-widest text-ink">正在智能分析...</div>
  </div>;

  if (session.status === 'error') return <div className="flex-1 flex flex-col p-8 bg-bg"><div className="bg-red-50 p-6 rounded-game border border-red-200">
      <h2 className="text-red-600 font-bold mb-2">分析失败</h2>
      <p className="text-sm text-red-500">{session.errorMessage}</p>
      <button onClick={() => navigate('/upload')} className="mt-4 px-4 py-2 bg-ink text-white text-xs font-bold tracking-wider rounded">再试一次</button>
  </div></div>;

  return (
    <div className="flex-1 flex flex-col p-8 space-y-8 bg-bg overflow-y-auto pb-20">
       <div className="pt-10 flex flex-col items-start border-b-2 border-ink pb-6">
         <h1 className="text-5xl font-serif tracking-tight text-ink">贪玩数学</h1>
       </div>

       {/* Ocr Insight */}
       <div className="bg-white p-6 rounded-game shadow-game border border-editorial w-full">
         <div className="text-sm font-serif opacity-30 mb-2">03</div>
         <div className="text-xs uppercase tracking-[0.1em] text-muted mb-4 border-b border-editorial pb-2">分析结果</div>
                  <div className="space-y-4">
            <div>
               <span className="text-xs font-bold uppercase text-ink block mb-1">OCR - 题型</span>
               <div className="font-mono text-xs bg-[#F0F2F5] px-2 py-1 rounded inline-block">{session.ocr?.questionType || '未知题型'}</div>
            </div>
            <div>
               <span className="text-xs font-bold uppercase text-ink block mb-1">OCR - 痛点</span>
               <div className="font-mono text-xs bg-[#F0F2F5] px-2 py-1 rounded inline-block text-red-600 border border-red-200">{session.ocr?.wrongEvidence || '未发现明显批改痕迹'}</div>
            </div>
            <div>
               <span className="text-xs font-bold uppercase text-ink block mb-2">知识点拆解</span>
               <div className="space-y-2 font-mono text-xs bg-ink text-gray-300 p-3 rounded-game">
                 {session.decomposition?.learningSteps?.map((step: any, idx: number) => (
                    <div key={idx}>[第 {idx + 1} 步] {step.title}</div>
                 ))}
               </div>
            </div>
         </div>
       </div>

       {/* Link Section */}
       <div className="bg-white p-6 rounded-game shadow-game border border-editorial w-full">
         <div className="text-sm font-serif opacity-30 mb-2">04</div>
         <div className="text-xs uppercase tracking-[0.1em] text-muted mb-4 border-b border-editorial pb-2">部署任务</div>
         
         <div className="flex flex-col gap-2 mb-6">
            <span className="text-xs font-bold text-ink uppercase">自动生成训练链接</span>
            <div className="flex gap-2">
               <input 
                 readOnly 
                 value={trainingLink} 
                 className="flex-1 text-xs border border-editorial p-2 font-mono bg-bg outline-none"
               />
               <button 
                 onClick={copyLink}
                 className="bg-ink text-white px-3 py-2 text-xs font-bold uppercase hover:opacity-90 transition-colors rounded-game"
               >
                 {copied ? '已复制' : '复制'}
               </button>
            </div>
            <p className="text-[0.65rem] text-muted mt-1">发给孩子即可开始闯关</p>
         </div>

         <div className="grid grid-cols-2 gap-3">
             <button 
               className="border border-ink text-ink py-2.5 rounded-game text-xs font-bold hover:bg-bg transition-colors flex items-center justify-center tracking-wider"
               onClick={() => {
                  window.open(trainingLink, '_blank');
               }}
             >
                自己试试
             </button>
             <button 
               className="bg-accent text-white py-2.5 rounded-game text-xs font-bold hover:opacity-90 transition-colors tracking-wider"
               onClick={() => navigate('/upload')}
             >
                继续扫题
             </button>
         </div>
       </div>

       {session.status === 'completed' && (
         <div className="bg-white rounded-game border border-editorial shadow-sm p-4 text-center">
            <span className="text-sm font-bold text-ink uppercase">孩子反馈:</span>
            <span className="text-sm text-accent ml-2 font-bold uppercase border-b-2 border-accent pb-0.5">
               {session.finalResult === 'already_know' ? '已经会做' : '还不会做'}
            </span>
         </div>
       )}

    </div>
  );
}

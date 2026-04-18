import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GameEngine } from '../../game/engine/GameEngine';

export default function ChildTraining() {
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

  if (loading) return <div className="flex-1 flex flex-col items-center justify-center space-y-4">
      <div className="w-8 h-8 border-4 border-ink border-t-transparent rounded-full animate-spin"></div>
      <div className="text-sm font-bold tracking-widest text-ink">加载核心模块...</div>
  </div>;

  if (!session) return <div className="flex-1 flex items-center justify-center">找不到任务</div>;

  const steps = session.decomposition?.learningSteps || [];

  const handleTrack = (stepId: string, result: boolean) => {
    fetch(`/api/session/${id}/track`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
          stepId,
          result: result ? 'correct' : 'wrong'
       })
    });
  };

  const handleComplete = () => {
    navigate(`/play/${id}/confirm`);
  };

  return <GameEngine steps={steps} onComplete={handleComplete} onTrack={handleTrack} />;
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ParentLogin() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (code !== '789987') {
      setError('验证码错误，请输入 789987');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code })
      });
      const data = await res.json();
      if (data.success) {
        navigate('/upload');
      } else {
        setError(data.message || '登录失败');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-8 space-y-10 bg-bg">
      <div className="pt-10 flex flex-col items-start border-b-2 border-ink pb-6">
        <h1 className="text-5xl font-serif tracking-tight text-ink">贪玩数学</h1>
        <p className="text-xs uppercase tracking-[0.1em] text-muted mt-2 font-bold px-3 py-1 bg-ink text-bg rounded-full">单题理解重建工具 · MVP v2.0</p>
      </div>

      <div className="bg-white p-6 rounded-game shadow-game border border-editorial w-full max-w-sm mx-auto">
        <div className="text-sm font-serif opacity-30 mb-2">01</div>
        <div className="text-xs uppercase tracking-[0.1em] text-muted mb-4 border-b border-editorial pb-2">家长入口</div>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
             <label className="text-[0.7rem] font-bold text-ink uppercase">手机号</label>
             <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="请输入手机号"
                required
                className="w-full p-2.5 rounded-game border border-ink outline-none focus:border-accent transition-all font-mono text-sm bg-bg"
             />
          </div>
          <div className="space-y-1">
             <label className="text-[0.7rem] font-bold text-ink uppercase">验证码 (固定: 789987)</label>
             <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="789987"
                required
                className="w-full p-2.5 rounded-game border border-ink outline-none focus:border-accent transition-all font-mono tracking-widest text-lg bg-bg"
             />
          </div>

          {error && <div className="text-xs font-mono text-red-600 bg-red-50 p-2 border-l-2 border-red-500 mt-2">{error}</div>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 mt-4 bg-accent text-bg rounded-game font-bold shadow-soft hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm tracking-wider"
          >
             {loading ? <span className="animate-spin mr-2">⟳</span> : null}
             {loading ? '正在登录...' : '验证并登录'}
          </button>
        </form>
      </div>
    </div>
  );
}

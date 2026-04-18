import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileImage, Sparkles, Loader2 } from 'lucide-react';

export default function ParentUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError('');
    }
  };

  const handleSubmit = async () => {
    if (!file) {
       setError("请先上传题目图片");
       return;
    }
    setIsProcessing(true);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
       const res = await fetch('/api/upload', {
         method: 'POST',
         body: formData
       });
       
       const text = await res.text();
       let data;
       try {
         data = JSON.parse(text);
       } catch (err) {
         throw new Error(`(${res.status}) ${text.substring(0, 100)}`);
       }

       if (data.success) {
         navigate('/result/' + data.sessionId);
       } else {
         setError(data.message || '上传处理失败');
       }
    } catch(e: any) {
       setError(e.message);
    } finally {
       setIsProcessing(false);
    }
  };

  if (isProcessing) {
     return (
        <div className="flex-1 flex flex-col p-8 space-y-10 bg-bg">
           <div className="pt-10 flex flex-col items-start border-b-2 border-ink pb-6">
             <h1 className="text-5xl font-serif tracking-tight text-ink">贪玩数学</h1>
           </div>
           <div className="bg-white p-6 rounded-game shadow-game border border-editorial w-full">
              <div className="text-sm font-serif opacity-30 mb-2">处理中</div>
              <div className="text-xs uppercase tracking-[0.1em] text-muted mb-4 border-b border-editorial pb-2">智能处理</div>
              <div className="flex flex-col items-center justify-center py-10 space-y-4">
                 <Loader2 className="w-8 h-8 text-accent animate-spin" />
                 <div className="font-mono text-xs text-muted">Qwen VL 结构化识别中...</div>
                 <div className="font-mono text-xs text-muted">生成针对性闯关训练...</div>
              </div>
           </div>
        </div>
     );
  }

  return (
    <div className="flex-1 flex flex-col p-8 space-y-8 bg-bg">
      <div className="pt-10 flex flex-col items-start border-b-2 border-ink pb-6">
        <h1 className="text-5xl font-serif tracking-tight text-ink">贪玩数学</h1>
      </div>

      <div className="bg-white p-6 rounded-game shadow-game border border-editorial w-full flex-1 flex flex-col">
        <div className="text-sm font-serif opacity-30 mb-2">02</div>
        <div className="text-xs uppercase tracking-[0.1em] text-muted mb-4 border-b border-editorial pb-2">上传题目</div>

      {!preview ? (
        <div 
           className="flex-1 border-2 border-dashed border-editorial rounded-game bg-bg flex flex-col items-center justify-center space-y-2 cursor-pointer hover:bg-[#F0F2F5] transition-colors min-h-[300px]"
           onClick={() => fileInputRef.current?.click()}
        >
           <Upload className="w-6 h-6 text-ink mb-2" />
           <span className="text-sm text-ink font-bold">上传错题截图</span>
           <span className="text-xs text-muted">目前仅支持单题截图</span>
        </div>
      ) : (
        <div className="flex-1 min-h-[300px] rounded-game overflow-hidden relative border border-editorial shadow-sm bg-bg">
           <img src={preview} alt="错题预览" className="w-full h-full object-contain" />
           <button 
             onClick={() => { setFile(null); setPreview(null); }}
             className="absolute top-4 right-4 bg-ink text-bg px-4 py-2 rounded-game text-xs font-bold uppercase hover:opacity-90"
           >
             重新选择
           </button>
        </div>
      )}

      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {error && <div className="text-xs font-mono text-red-600 bg-red-50 p-2 border-l-2 border-red-500 mt-4">{error}</div>}

      <div className="pt-6">
         <button 
           className="w-full py-3 bg-accent text-bg rounded-game font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-sm tracking-wider"
           disabled={!file}
           onClick={handleSubmit}
         >
           <FileImage className="w-4 h-4 mr-2" />
           提交分析
         </button>
      </div>
     </div>
    </div>
  );
}

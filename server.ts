import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import multer from 'multer';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

// Standard setup
const app = express();
const PORT = 3000;
app.use(express.json());

// Set up Multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Mock Database
const sessions = new Map<string, any>();

// Helper to interact with Qwen / LLM
async function callQwenVL(imageBase64: string): Promise<any> {
  const dashscopeKey = process.env.DASHSCOPE_API_KEY;
  if (!dashscopeKey) {
    console.warn("DASHSCOPE_API_KEY not found. Using fallback mock behavior from Gemini integration if present.");
    // Fallback or explicit warning logic here.
    return {
      questionText: "这是一道题目：1 + 1 = ?",
      studentAnswer: "11",
      correctAnswer: "2",
      wrongEvidence: "加法计算错误",
      questionType: "计算题",
      rawOcrText: "1 + 1 = 11"
    };
  }

  const client = new OpenAI({
    apiKey: dashscopeKey,
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  });

  try {
    const response = await client.chat.completions.create({
      model: 'qwen-vl-plus',
      messages: [
         {
          role: "user",
          content: [
            { type: "text", text: `你是一个专业的OCR识别助手。请对这道做错的数学题截图进行结构化提取。
必须返回严格的JSON格式（不要加\`\`\`json，直接输出文本的JSON对象），提取以下字段：
{
  "questionText": "题干内容（印刷体题干、印刷体选项）",
  "studentAnswer": "学生填写的答案（黑色手写体）",
  "correctAnswer": "正确答案（红色手写体正确书写）",
  "wrongEvidence": "试卷上的批改痕迹，如红叉、评分、圈注",
  "questionType": "题型（如选择题，填空题）",
  "rawOcrText": "完整的OCR文字内容"
}
如果某个内容不存在请输出空字符串，不要臆造。` },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${imageBase64}` }
            }
          ]
         }
      ]
    });

    const content = response.choices[0].message.content;
    let jsonStr = content?.replace(/```json\n|\n```|```/g, "").trim() || "{}";
    return JSON.parse(jsonStr);
  } catch (e: any) {
    console.error("Qwen VL Error:", e);
    throw new Error("OCR 识别失败：" + e.message);
  }
}

async function callQwenDecompose(ocrResult: any): Promise<any> {
    const dashscopeKey = process.env.DASHSCOPE_API_KEY;
    if (!dashscopeKey) {
      console.warn("DASHSCOPE_API_KEY not found. Returning mock decomposition.");
      return {
        knowledgePoints: [{ id: "kp_1", name: "长方体表面积", role: "核心知识" }],
        learningSteps: [
          { 
            stepId: "step_1", 
            title: "认识长方体各个面", 
            goal: "找到无盖鱼缸需要计算的哪些面",
            interactionType: "surface_selector",
            payload: {
              question: "制作一个无盖鱼缸，需要用到哪些面的玻璃？请在下方模型中选中它们。",
              dimensions: [5, 3, 4],
              targetSurfaces: ["bottom", "front", "back", "left", "right"]
            }
           },
          { 
            stepId: "step_2", 
            title: "计算容积与水位", 
            goal: "理解水位高度不等于鱼缸高度",
            interactionType: "water_container",
            payload: {
              question: "在这个长5、宽3、高4的鱼缸里，加入高度为2的水，水的体积是多少？",
              dimensions: [5, 3, 4],
              targetWaterHeight: 2,
              options: ["30", "60", "20"],
              correctIndex: 0
            }
          },
          { 
            stepId: "step_3", 
            title: "分类运算", 
            goal: "复习一下基础乘法运算结果特征",
            interactionType: "grouping_station",
            payload: {
              question: "把下面的数字归类到正确的组里",
              items: ["5x3", "3x4", "5x4", "10"],
              groups: ["奇数", "偶数"],
              correctMapping: { "5x3": 0, "3x4": 1, "5x4": 1, "10": 1 }
            }
          }
        ],
        retryGoal: { title: "线下回看原题", successCondition: "用户确认已经会做原题" }
      };
    }

    const client = new OpenAI({
      apiKey: dashscopeKey,
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    });

    try {
      const response = await client.chat.completions.create({
        model: 'qwen-max', // instructions call for qwen3.6, qwen-max is standard API name for top text model. 
        messages: [
           {
            role: "system",
            content: "你是一个专业的错题拆解专家，负责将孩子做错的数学题拆解为可训练的小步骤。"
           },
           {
            role: "user",
            content: `请对这道题进行知识点提取和学习步骤拆解。
要求输出严格的JSON格式，包含以下字段：
{
  "knowledgePoints": [ { "id": "kp_X", "name": "...", "role": "..." } ],
  "learningSteps": [ 
     { 
       "stepId": "step_X", 
       "title": "...", 
       "goal": "...", 
       "interactionType": "task_judger", // 或 surface_selector, water_container, box_builder, grouping_station
       "payload": {
           // 根据interactionType提供不同的字段
           // task_judger (单项选择): {"question": "...", "options": ["A", "B"], "correctIndex": 0}
           // surface_selector (表面积选择): {"question": "...", "dimensions": [长,宽,高], "targetSurfaces": ["top","bottom","front","back","left","right"]} 
           // water_container (水位容积): {"question": "...", "dimensions": [长,宽,高], "targetWaterHeight": 目标水位, "options": [体积值A, 体积值B], "correctIndex": 0}
           // grouping_station (分组): {"question": "...", "items": ["1", "2"], "groups": ["奇数", "偶数"], "correctMapping": {"1":0, "2":1}}
           // box_builder (拼装长方体): {"question": "...", "dimensions": [长,宽,高], "options": ["能拼成", "不能拼成"], "correctIndex": 0}
       }
     } 
  ],
  "retryGoal": { "title": "线下回看原题", "successCondition": "用户确认已经会做原题" }
}

题目信息如下：
题干: ${ocrResult.questionText}
学生答案: ${ocrResult.studentAnswer}
正确答案: ${ocrResult.correctAnswer}
批改痕迹: ${ocrResult.wrongEvidence}

步骤拆解原则：
- 围绕“帮助孩子会做原题”来拆解
- 步数有限（最多3-4个核心步骤）
- 面向儿童理解
- 必须优先使用空间/3D交互 (surface_selector, water_container, box_builder) 来解析几何问题
- 若不是几何问题，可使用分组 (grouping_station) 或选择 (task_judger)`
           }
        ]
      });

      const content = response.choices[0].message.content;
      let jsonStr = content?.replace(/```json\n|\n```|```/g, "").trim() || "{}";
      return JSON.parse(jsonStr);
    } catch (e: any) {
      console.error("Qwen Decompose Error:", e);
      throw new Error("拆解失败：" + e.message);
    }
}

// API Routes

app.post('/api/login', (req, res) => {
  const { code } = req.body;
  if (code === '789987') {
    res.json({ success: true, token: 'mock-token' });
  } else {
    res.status(401).json({ success: false, message: '验证码错误' });
  }
});

app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const sessionId = 'ses_' + Math.random().toString(36).substring(2, 9);
    const base64Image = req.file.buffer.toString('base64');
    
    // Store preliminary session
    sessions.set(sessionId, {
      id: sessionId,
      status: 'processing',
      imageUrl: `data:${req.file.mimetype};base64,${base64Image}`,
      history: []
    });

    res.json({ success: true, sessionId });

    // Start background processing
    (async () => {
      try {
        const ocrResult = await callQwenVL(base64Image);
        const decomposition = await callQwenDecompose(ocrResult);
        
        const currentSession = sessions.get(sessionId);
        if (currentSession) {
           sessions.set(sessionId, {
             ...currentSession,
             ocr: ocrResult,
             decomposition: decomposition,
             status: 'ready'
           });
        }
      } catch (error: any) {
        console.error("Background processing error", error);
        const currentSession = sessions.get(sessionId);
        if (currentSession) {
           sessions.set(sessionId, {
             ...currentSession,
             status: 'error',
             errorMessage: error.message
           });
        }
      }
    })();

  } catch (error: any) {
    console.error("Upload error", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/session/:id', (req, res) => {
  const session = sessions.get(req.params.id);
  if (session) {
    res.json({ success: true, session });
  } else {
    res.status(404).json({ success: false, message: 'Session not found' });
  }
});

app.post('/api/session/:id/track', (req, res) => {
  const session = sessions.get(req.params.id);
  if (session) {
    const { stepId, result } = req.body;
    session.history.push({ stepId, result, time: new Date() });
    sessions.set(req.params.id, session);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: 'Session not found' });
  }
});

app.post('/api/session/:id/confirm', (req, res) => {
  const session = sessions.get(req.params.id);
  if (session) {
    const { finalResult } = req.body;
    session.finalResult = finalResult;
    session.status = 'completed';
    sessions.set(req.params.id, session);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: 'Session not found' });
  }
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  if (req.path.startsWith('/api/')) {
    res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
  } else {
    next(err);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import CyberBackground from './components/CyberBackground';
import OracleForm, { DivinationData } from './components/OracleForm';
import ResultDisplay from './components/ResultDisplay';
import { ALGORITHMS } from './constants';
import { Sparkles, Moon, Star } from 'lucide-react';

export default function App() {
  const [history, setHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [lastData, setLastData] = useState<DivinationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('');

  const loadingMessages = [
    "正在编织星辰之网...",
    "正在聆听月亮的低语...",
    "正在从梦境中提取启示...",
    "正在校准星辰阵法...",
    "正在同步宇宙频率..."
  ];

  const handleStartDivination = async (data: DivinationData, followUpMessage?: string, isConsultant?: boolean) => {
    setIsLoading(true);
    setError(null);
    if (!followUpMessage && !isConsultant) setLastData(data);
    
    const messageInterval = setInterval(() => {
      setLoadingMessage(isConsultant ? "正在解析星象，匹配最优阵法..." : loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
    }, 2000);
    setLoadingMessage(isConsultant ? "正在感应命运之轮..." : loadingMessages[0]);

    try {
      let systemPrompt = '';
      let currentHistory = [...history];

      if (isConsultant) {
        const { ALGORITHM_CONSULTANT_PROMPT, ALGORITHMS } = await import('./constants');
        const algorithmsList = ALGORITHMS.map((a, i) => `${i + 1}. ${a.name}`).join('\n');
        systemPrompt = `${ALGORITHM_CONSULTANT_PROMPT}\n\n[当前可用算法列表]\n${algorithmsList}`;
        currentHistory = [{ role: 'user', content: `我想问的问题适合用哪个文件提问？：${data.question}` }];
      } else {
        const algorithm = ALGORITHMS.find(a => a.id === data.algorithmId);
        if (!algorithm) throw new Error('未找到指定的占卜阵法');
        systemPrompt = algorithm.prompt;
        
        if (followUpMessage) {
          currentHistory.push({ role: 'user', content: followUpMessage });
        } else {
          let userPrompt = `【求问者姓名】: ${data.userName}\n【求问者母名】: ${data.motherName}\n【所求何事】: ${data.question}`;
          if (data.culturalBelief) {
            userPrompt += `\n【文化信仰范围】: ${data.culturalBelief}`;
          }
          currentHistory = [{ role: 'user', content: userPrompt }];
        }
      }

      // If it's a follow-up, we should provide context that it's a follow-up or a response to a question
      const finalSystemPrompt = (followUpMessage && !isConsultant)
        ? `${systemPrompt}\n\n[注意] 当前是对话的后续。如果之前的推演中你向用户提出了问题，请根据用户的回答继续执行算法的后续步骤。如果用户只是在进行普通追问，请基于之前的推演结果进行针对性解答，不要重新开始整个测算流程。`
        : systemPrompt;

      if (data.useInternalGemini) {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
        
        // Special handling for Algorithm 21 (Anaqeer) image generation
        if (data.algorithmId === 'anaqeer_v8' && followUpMessage === '1') {
          // Find the last assistant message which should contain the Arabic drawing prompt
          const lastAssistantMsg = [...history].reverse().find(m => m.role === 'assistant');
          if (lastAssistantMsg) {
            // Extract the Arabic drawing prompt (Line 3)
            const lines = lastAssistantMsg.content.split('\n');
            const drawingPrompt = lines[2] || lastAssistantMsg.content;

            const response = await ai.models.generateContent({
              model: "gemini-2.5-flash-image",
              contents: [{ parts: [{ text: drawingPrompt }] }]
            });

            let imageUrl = '';
            for (const part of response.candidates?.[0]?.content?.parts || []) {
              if (part.inlineData) {
                imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
              }
            }

            if (imageUrl) {
              setHistory([...currentHistory, { role: 'assistant', content: `![Generated Tarot Card](${imageUrl})` }]);
              return;
            }
          }
        }

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: currentHistory.map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          })),
          config: {
            systemInstruction: finalSystemPrompt,
          }
        });

        const responseText = response.text || '未能生成推演结果';
        setHistory([...currentHistory, { role: 'assistant', content: responseText }]);
      } else {
        if (!data.customApiKey) throw new Error('请输入 API Key');
        
        const messages = [
          { role: "system", content: finalSystemPrompt },
          ...currentHistory
        ];

        const response = await fetch(data.customApiUrl || 'https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${data.customApiKey}`
          },
          body: JSON.stringify({
            model: data.customModel || "deepseek-chat",
            messages: messages,
            temperature: 0.3
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error?.message || `请求失败，状态码: ${response.status}`);
        }
        const json = await response.json();
        const responseText = json.choices[0].message.content;
        setHistory([...currentHistory, { role: 'assistant', content: responseText }]);
      }
    } catch (err) {
      console.error('Divination error:', err);
      setError(err instanceof Error ? err.message : '推演过程中发生未知错误');
    } finally {
      clearInterval(messageInterval);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-start py-6 px-4 md:py-20 md:px-8">
      <CyberBackground />

      <main className="w-full max-w-2xl z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 md:mb-12"
        >
          <div className="inline-flex items-center gap-2 md:gap-3 px-4 md:px-6 py-1 md:py-2 bg-magic-primary/10 border border-magic-primary/20 rounded-full text-magic-primary mb-4 md:mb-6 shadow-[0_0_15px_rgba(255,119,255,0.2)]">
            <Moon size={14} className="animate-pulse md:w-4 md:h-4" />
            <span className="text-[10px] md:text-xs font-serif uppercase tracking-[0.2em] md:tracking-[0.3em]">Dreamy Oracle Protocol v8.0</span>
          </div>
          <h1 className="text-3xl md:text-7xl font-serif font-bold tracking-tight mb-2 md:mb-4 bg-gradient-to-b from-white to-magic-primary/50 bg-clip-text text-transparent drop-shadow-sm">
            梦幻星语控制台
          </h1>
          <p className="text-white/40 font-serif text-[10px] md:text-sm tracking-[0.2em] md:tracking-[0.4em] uppercase">
            星辰占卜 · 梦境解析 · 命运指引
          </p>
        </motion.div>

        <div className="magic-glass p-4 md:p-10 shadow-2xl">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-mono"
              >
                ⚠️ 推演中断：{error}
              </motion.div>
            )}

            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 space-y-6"
              >
                <div className="relative w-16 h-16 md:w-24 md:h-24">
                  <div className="absolute inset-0 border-4 border-magic-primary/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-magic-primary border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-3 md:inset-4 border-2 border-magic-secondary/20 rounded-full" />
                  <div className="absolute inset-3 md:inset-4 border-2 border-magic-secondary border-b-transparent rounded-full animate-spin-slow" />
                </div>
                <div className="text-center">
                  <p className="text-magic-primary font-serif text-sm animate-pulse">
                    {loadingMessage}
                  </p>
                  <p className="text-white/20 text-[10px] uppercase tracking-[0.3em] mt-2 font-serif">
                    Celestial Processing...
                  </p>
                </div>
              </motion.div>
            ) : history.length === 0 ? (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <OracleForm 
                  onStart={handleStartDivination} 
                  onConsultant={(data) => handleStartDivination(data, undefined, true)}
                  isLoading={isLoading} 
                />
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ResultDisplay 
                  history={history} 
                  onReset={() => {
                    setHistory([]);
                    setLastData(null);
                  }} 
                  onFollowUp={(msg) => {
                    if (lastData) {
                      handleStartDivination(lastData, msg);
                    }
                  }}
                  isLoading={isLoading}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 md:mt-12 text-center"
        >
          <p className="text-[10px] font-serif text-white/20 uppercase tracking-[0.3em]">
            © 2026 Celestial Oracle Systems · All Rights Reserved
          </p>
        </motion.footer>
      </main>
    </div>
  );
}

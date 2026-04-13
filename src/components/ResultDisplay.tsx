/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Moon, Share2, RefreshCcw, Send, Star } from 'lucide-react';

interface ResultDisplayProps {
  history: { role: 'user' | 'assistant', content: string }[];
  onReset: () => void;
  onFollowUp: (message: string) => void;
  isLoading: boolean;
}

export default function ResultDisplay({ history, onReset, onFollowUp, isLoading }: ResultDisplayProps) {
  const [followUp, setFollowUp] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (followUp.trim() && !isLoading) {
      onFollowUp(followUp);
      setFollowUp('');
    }
  };

  const lastResult = history[history.length - 1]?.content || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full min-h-[400px] md:min-h-[600px] max-h-[90vh]"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4 md:pb-6 mb-4 md:mb-6">
        <div className="flex items-center gap-2 md:gap-3 text-magic-primary">
          <Moon size={18} className="animate-pulse md:w-5 md:h-5" />
          <span className="font-serif text-[10px] md:text-sm uppercase tracking-[0.2em] md:tracking-[0.3em]">星辰启示</span>
        </div>
        <div className="flex gap-2 md:gap-3">
          <button 
            onClick={() => navigator.clipboard.writeText(lastResult)}
            className="p-2 md:p-3 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-magic-primary"
            title="分享星语"
          >
            <Share2 className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </button>
          <button 
            onClick={onReset}
            className="p-2 md:p-3 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-magic-primary"
            title="重启占卜"
          >
            <RefreshCcw className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 md:space-y-10 pr-2 md:pr-4 custom-scrollbar"
      >
        {history.map((msg, idx) => (
          <div key={idx} className={`space-y-3 md:space-y-6 ${msg.role === 'user' ? 'opacity-60' : ''}`}>
            {msg.role === 'user' && (
              <div className="flex items-center gap-2 md:gap-3 text-[8px] md:text-[10px] font-serif text-magic-primary/40 uppercase tracking-[0.2em] md:tracking-[0.3em]">
                <Star className="w-2 h-2 md:w-2.5 md:h-2.5" />
                星辰指令 / Celestial Command
              </div>
            )}
            <div className={`prose prose-invert max-w-none ${msg.role === 'user' ? 'text-xs md:text-sm italic font-serif' : 'font-sans text-sm md:text-base'}`}>
              <div className="leading-relaxed text-white/90 whitespace-pre-wrap">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 md:pt-8 mt-4 md:mt-6 border-t border-white/10 space-y-4 md:space-y-6">
        <form onSubmit={handleSubmit} className="relative group">
          <input
            type="text"
            placeholder="向星辰寻求更多指引..."
            className="magic-input pr-12 md:pr-16 py-3 md:py-5 bg-white/5 border-white/10 focus:bg-white/10 transition-all shadow-inner text-sm"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!followUp.trim() || isLoading}
            className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 p-1 md:p-2 text-magic-primary hover:text-magic-accent disabled:text-white/10 transition-all"
          >
            <Send className="w-[18px] h-[18px] md:w-5 md:h-5" />
          </button>
        </form>
        
        <div className="flex items-center gap-2 md:gap-3 text-[8px] md:text-[10px] font-serif text-white/30 uppercase tracking-[0.1em] md:tracking-[0.2em]">
          <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full blur-[1px] ${isLoading ? 'bg-magic-accent animate-pulse' : 'bg-magic-primary'}`} />
          {isLoading ? '星辰正在低语...' : '命运之轮已就绪。'}
        </div>
      </div>
    </motion.div>
  );
}

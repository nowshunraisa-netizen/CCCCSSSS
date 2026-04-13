/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ALGORITHMS } from '../constants';
import { Sparkles, User, Heart, MessageSquare, Key, Info, Moon, Star, Wand2 } from 'lucide-react';
import AlgorithmSelector from './AlgorithmSelector';

interface OracleFormProps {
  onStart: (data: DivinationData) => void;
  onConsultant: (data: DivinationData) => void;
  isLoading: boolean;
}

export interface DivinationData {
  algorithmId: string;
  userName: string;
  motherName: string;
  question: string;
  culturalBelief?: string;
  customApiKey?: string;
  customApiUrl?: string;
  customModel?: string;
  useInternalGemini: boolean;
}

export default function OracleForm({ onStart, onConsultant, isLoading }: OracleFormProps) {
  const [formData, setFormData] = useState<DivinationData>({
    algorithmId: ALGORITHMS[0].id,
    userName: '',
    motherName: '',
    question: '',
    culturalBelief: '【中国】(China)',
    customApiKey: '',
    customApiUrl: 'https://api.deepseek.com/v1/chat/completions',
    customModel: 'deepseek-chat',
    useInternalGemini: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      motherName: formData.motherName.trim() || '女娲'
    };
    onStart(submissionData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 md:space-y-10">
      <div className="space-y-4 md:space-y-8">
        {/* Algorithm Selection */}
        <div className="space-y-2 md:space-y-3">
          <label className="magic-label flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Wand2 size={14} />
              选择星辰阵法 (Algorithm)
            </span>
            <span className="text-[10px] text-magic-primary/50 font-serif">
              {ALGORITHMS.length} AVAILABLE
            </span>
          </label>
          <AlgorithmSelector 
            value={formData.algorithmId} 
            onChange={(id) => setFormData({ ...formData, algorithmId: id })} 
          />
        </div>

        {/* User Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          <div className="space-y-2 md:space-y-3">
            <label className="magic-label flex items-center gap-2">
              <User size={14} className="text-magic-primary" />
              求问者姓名
            </label>
            <input
              type="text"
              placeholder="例如：张三"
              className="magic-input py-3 md:py-4"
              value={formData.userName}
              onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2 md:space-y-3">
            <label className="magic-label flex items-center gap-2">
              <Heart size={14} className="text-magic-primary" />
              求问者母名
            </label>
            <input
              type="text"
              placeholder="例如：李四 (未知填“女娲”)"
              className="magic-input py-3 md:py-4"
              value={formData.motherName}
              onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Question */}
        <div className="space-y-2 md:space-y-3">
          <label className="magic-label flex items-center gap-2">
            <MessageSquare size={14} className="text-magic-primary" />
            所求何事
          </label>
          <textarea
            placeholder="请详细描述你的问题，例如：我最近的运势如何？或者：我和某某的缘分是什么？"
            className="magic-input min-h-[100px] md:min-h-[150px] resize-none leading-relaxed py-3 md:py-4"
            value={formData.question}
            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            required
          />
          <div className="flex items-center gap-2 text-[10px] text-white/30 font-serif italic">
            <Star size={10} />
            描述越详细，星辰的指引越清晰。
          </div>
        </div>

        {/* Cultural Belief (Algorithm 20 only) */}
        {formData.algorithmId === 'ism_azam_v8' && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
            <label className="magic-label flex items-center gap-2">
              <Sparkles size={14} className="text-magic-primary" />
              文化信仰范围 (Cultural Belief)
            </label>
            <select
              className="magic-input"
              value={formData.culturalBelief}
              onChange={(e) => setFormData({ ...formData, culturalBelief: e.target.value })}
            >
              <option value="【中国】(China)">【中国】(China)</option>
              <option value="【阿拉伯】(Arab)">【阿拉伯】(Arab)</option>
              <option value="【欧洲】(Europe)">【欧洲】(Europe)</option>
              <option value="【印度】(India)">【印度】(India)</option>
            </select>
          </div>
        )}

        {/* API Config */}
        <div className="pt-4 md:pt-8 border-t border-white/10 space-y-4 md:space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key size={14} className="text-magic-primary" />
              <span className="magic-label mb-0">秘法配置</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-serif text-white/40 uppercase tracking-widest">使用内置灵力</span>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, useInternalGemini: !formData.useInternalGemini })}
                className={`w-10 h-5 md:w-12 md:h-6 rounded-full transition-all duration-500 relative ${formData.useInternalGemini ? 'bg-magic-primary/30 border border-magic-primary/50' : 'bg-white/5 border border-white/10'}`}
              >
                <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 md:w-4 md:h-4 rounded-full transition-all duration-500 ${formData.useInternalGemini ? 'left-6 md:left-7 bg-magic-primary shadow-[0_0_15px_rgba(255,119,255,0.6)]' : 'left-1 bg-white/20'}`} />
              </button>
            </div>
          </div>

          {!formData.useInternalGemini && (
            <div className="space-y-4 md:space-y-6 animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="space-y-2 md:space-y-3">
                <label className="magic-label">灵力终端地址 (Endpoint)</label>
                <input
                  type="text"
                  placeholder="例如：https://api.deepseek.com/v1/chat/completions"
                  className="magic-input py-3 md:py-4 text-xs md:text-sm"
                  value={formData.customApiUrl}
                  onChange={(e) => setFormData({ ...formData, customApiUrl: e.target.value })}
                  required={!formData.useInternalGemini}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-2 md:space-y-3">
                  <label className="magic-label">灵力核心 (Model)</label>
                  <input
                    type="text"
                    placeholder="例如：deepseek-chat"
                    className="magic-input py-3 md:py-4 text-xs md:text-sm"
                    value={formData.customModel}
                    onChange={(e) => setFormData({ ...formData, customModel: e.target.value })}
                    required={!formData.useInternalGemini}
                  />
                </div>
                <div className="space-y-2 md:space-y-3">
                  <label className="magic-label">秘法密钥 (Key)</label>
                  <input
                    type="password"
                    placeholder="输入你的 API Key"
                    className="magic-input py-3 md:py-4 text-xs md:text-sm"
                    value={formData.customApiKey}
                    onChange={(e) => setFormData({ ...formData, customApiKey: e.target.value })}
                    required={!formData.useInternalGemini}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <button
          type="button"
          disabled={isLoading || !formData.question.trim()}
          onClick={() => onConsultant(formData)}
          className="magic-button-secondary py-3 md:py-4 w-full flex items-center justify-center gap-3 group"
        >
          <Info size={18} className="group-hover:text-magic-primary transition-colors" />
          <span className="tracking-widest uppercase text-sm">星象咨询</span>
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className="magic-button py-3 md:py-4 w-full flex items-center justify-center gap-3 group"
        >
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span className="tracking-widest text-sm">正在编织...</span>
            </div>
          ) : (
            <>
              <Sparkles size={18} className="group-hover:animate-pulse transition-all group-hover:scale-110" />
              <span className="tracking-widest uppercase text-sm">启动占卜</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}


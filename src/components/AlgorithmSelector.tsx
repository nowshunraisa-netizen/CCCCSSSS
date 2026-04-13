/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { ALGORITHMS } from '../constants';
import { Search, ChevronDown, Check, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AlgorithmSelectorProps {
  value: string;
  onChange: (id: string) => void;
}

export default function AlgorithmSelector({ value, onChange }: AlgorithmSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedAlgo = useMemo(() => 
    ALGORITHMS.find(a => a.id === value) || ALGORITHMS[0],
  [value]);

  const filteredAlgos = useMemo(() => {
    return ALGORITHMS.filter(algo => 
      algo.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="magic-input flex items-center justify-between group"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <Wand2 size={16} className="text-magic-primary shrink-0" />
          <span className="truncate text-sm font-serif">{selectedAlgo.name}</span>
        </div>
        <ChevronDown 
          size={16} 
          className={`text-white/30 transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-20" 
              onClick={() => setIsOpen(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full left-0 right-0 mt-3 z-30 magic-glass overflow-hidden shadow-2xl border-magic-primary/20"
            >
              <div className="p-2 md:p-3 border-b border-white/10">
                <div className="relative">
                  <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="text"
                    placeholder="寻找星辰阵法..."
                    className="w-full bg-white/5 rounded-xl pl-10 pr-4 py-2 md:py-3 text-xs text-white focus:outline-none focus:bg-white/10 transition-all"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>

              <div className="max-h-[250px] md:max-h-[350px] overflow-y-auto py-1 md:py-2 custom-scrollbar">
                {filteredAlgos.length > 0 ? (
                  filteredAlgos.map((algo) => (
                    <button
                      key={algo.id}
                      type="button"
                      onClick={() => {
                        onChange(algo.id);
                        setIsOpen(false);
                        setSearch('');
                      }}
                      className={`w-full flex items-center justify-between px-4 md:px-6 py-3 md:py-4 text-left text-sm transition-all hover:bg-magic-primary/10 ${
                        value === algo.id ? 'text-magic-primary bg-magic-primary/5 font-bold' : 'text-white/70'
                      }`}
                    >
                      <span className="truncate font-serif">{algo.name}</span>
                      {value === algo.id && <Check size={14} />}
                    </button>
                  ))
                ) : (
                  <div className="px-6 py-10 text-center text-white/20 text-xs font-serif uppercase tracking-widest">
                    未找到匹配星象
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

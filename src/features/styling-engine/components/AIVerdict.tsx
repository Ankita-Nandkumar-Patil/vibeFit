'use client';

import React, { useEffect, useState } from 'react';
import { getStyleAdvice } from '../utils/styleAdvice';
import ColorHarmony from './ColorHarmony';

interface Item {
  id: string;
  name: string;
  category: string;
}

interface AIVerdictProps {
  top: Item;
  bottom: Item;
  layer: Item;
  bodyType?: string;
  skinTone?: string;
}

export default function AIVerdict({ 
  top, 
  bottom, 
  layer, 
  bodyType = 'rectangle',
  skinTone = 'medium' 
}: AIVerdictProps) {
  const [currentVerdict, setCurrentVerdict] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    
    setTimeout(() => {
      const verdict = getStyleAdvice(bodyType, top, bottom, layer);
      setCurrentVerdict(verdict);
      setIsAnimating(false);
    }, 300);
  }, [top, bottom, layer, bodyType]);

  return (
    <div className="sticky top-8">
      <div className="border-l border-zinc-100 pl-8 h-full">
        <div className="mb-6">
          <span className="text-[8px] uppercase tracking-[0.4em] text-zinc-400">
            Mood: Sophisticated Minimalism
          </span>
        </div>

        <ColorHarmony skinTone={skinTone} />
        
        <h3 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 mb-6">
          Designer&apos;s Note
        </h3>
        
        <div className={`transition-all duration-700 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
          <div className="max-w-md">
            <p className="text-lg font-light leading-relaxed tracking-tight italic text-zinc-700">
              {currentVerdict}
            </p>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-zinc-100">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 block mb-1">
                Occasion
              </span>
              <span className="text-sm text-zinc-600">
                Business Casual
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 block mb-1">
                Season
              </span>
              <span className="text-sm text-zinc-600">
                Transitional
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 block mb-1">
                Style Profile
              </span>
              <span className="text-sm text-zinc-600">
                Modern Minimalist
              </span>
            </div>
          </div>
        </div>
        
        <div className="mt-12">
          <button className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 hover:text-zinc-600 transition-colors duration-300">
            Save This Look →
          </button>
        </div>
      </div>
    </div>
  );
}
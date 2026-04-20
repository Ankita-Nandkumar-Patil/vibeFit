'use client';

import React from 'react';
import { getColorRecommendations } from '../utils/styleAdvice';

interface ColorHarmonyProps {
  skinTone?: string;
}

export default function ColorHarmony({ skinTone = 'medium' }: ColorHarmonyProps) {
  const colors = getColorRecommendations(skinTone);

  return (
    <div className="mb-8">
      <h4 className="text-[8px] uppercase tracking-[0.4em] text-zinc-500 mb-4">
        Recommended Accent Colors
      </h4>
      <div className="flex gap-4">
        {colors.map((color) => (
          <div key={color.name} className="flex flex-col items-center space-y-2">
            <div 
              className="w-5 h-5 rounded-full border border-zinc-200"
              style={{ backgroundColor: color.hex }}
              aria-label={color.name}
            />
            <span className="text-[8px] uppercase tracking-wider text-zinc-500">
              {color.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
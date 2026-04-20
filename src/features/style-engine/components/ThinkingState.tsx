'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

export default function ThinkingState() {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex flex-col items-center justify-center space-y-8">
        {/* Premium animated loader */}
        <div className="relative w-24 h-24">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border border-[#E5E5E5] animate-pulse-slow" />
          
          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#1A1A1A] rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#666666] rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#999999] rounded-full" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#CCCCCC] rounded-full" />
          </div>
          
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-[#1A1A1A] animate-pulse" />
          </div>
        </div>

        {/* Text content */}
        <div className="text-center space-y-3">
          <h2 className="font-playfair text-2xl md:text-3xl font-light text-[#1A1A1A] animate-fade-in">
            Curating Your Look
          </h2>
          <p className="text-sm text-[#666666] max-w-sm mx-auto leading-relaxed animate-fade-in-delay">
            Our AI stylist is analyzing your wardrobe to create the perfect ensemble
          </p>
        </div>

        {/* Progress indicators */}
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="w-16 h-1 bg-[#E5E5E5] rounded-full overflow-hidden"
            >
              <div 
                className="h-full bg-[#1A1A1A] rounded-full animate-progress"
                style={{ 
                  animationDelay: `${index * 0.3}s`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Subtle status messages */}
        <div className="text-xs text-[#999999] animate-fade-in-delay-2 text-center">
          <p className="animate-text-cycle">
            <span>Analyzing style preferences...</span>
            <span>Matching colors and patterns...</span>
            <span>Finalizing recommendations...</span>
          </p>
        </div>
      </div>
    </div>
  );
}
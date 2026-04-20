'use client';

import React, { useState } from 'react';
import VibeInput from './VibeInput';
import ThinkingState from './ThinkingState';
import OutfitReveal from './OutfitReveal';
import { getOutfitRecommendation } from '../api/outfit-recommendations';
import type { StyleMeState, OutfitRecommendation } from '../types';
import { AlertCircle } from 'lucide-react';

export default function StyleMeDashboard() {
  const [state, setState] = useState<StyleMeState>('input');
  const [recommendation, setRecommendation] = useState<OutfitRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentVibe, setCurrentVibe] = useState<string>('');

  const handleVibeSubmit = async (vibe: string) => {
    setCurrentVibe(vibe);
    setState('thinking');
    setError(null);

    try {
      // Add a minimum delay for better UX (shows the beautiful loading state)
      const [result] = await Promise.all([
        getOutfitRecommendation(vibe),
        new Promise(resolve => setTimeout(resolve, 2000))
      ]);

      setRecommendation(result);
      setState('reveal');
    } catch (err: any) {
      console.error('Failed to get recommendation:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      setState('error');
    }
  };

  const handleReset = () => {
    setState('input');
    setRecommendation(null);
    setError(null);
    setCurrentVibe('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-white to-[#F9F9F9]">
      <div className="container mx-auto px-6 md:px-12 py-12 md:py-20">
        {/* State-based content rendering */}
        <div className="min-h-[60vh] flex items-center justify-center">
          {state === 'input' && (
            <VibeInput 
              onSubmit={handleVibeSubmit} 
              isLoading={false} 
            />
          )}

          {state === 'thinking' && (
            <ThinkingState />
          )}

          {state === 'reveal' && recommendation && (
            <OutfitReveal 
              recommendation={recommendation} 
              onReset={handleReset} 
            />
          )}

          {state === 'error' && (
            <div className="w-full max-w-md mx-auto text-center space-y-6 animate-fade-in">
              <div className="flex justify-center">
                <div className="p-4 bg-[#F9F9F9] rounded-full">
                  <AlertCircle className="w-8 h-8 text-[#666666]" />
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="font-playfair text-2xl font-light text-[#1A1A1A]">
                  Oops, Something Went Wrong
                </h2>
                <p className="text-sm text-[#666666] leading-relaxed">
                  {error || 'We couldn\'t generate your outfit recommendation. Please try again.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 border border-[#1A1A1A] text-[#1A1A1A] text-xs uppercase 
                           tracking-[0.2em] font-medium transition-all duration-300 
                           hover:bg-[#1A1A1A] hover:text-white"
                >
                  Try Again
                </button>
                {currentVibe && (
                  <button
                    onClick={() => handleVibeSubmit(currentVibe)}
                    className="px-6 py-3 bg-[#1A1A1A] text-white text-xs uppercase 
                             tracking-[0.2em] font-medium transition-all duration-300 
                             hover:bg-black hover:shadow-lg"
                  >
                    Retry Same Vibe
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer hint */}
        {state === 'input' && (
          <div className="text-center mt-16">
            <p className="text-xs text-[#999999]">
              Powered by AI • Personalized to your wardrobe
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
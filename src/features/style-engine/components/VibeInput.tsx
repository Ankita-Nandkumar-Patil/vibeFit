'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface VibeInputProps {
  onSubmit: (vibe: string) => void;
  isLoading: boolean;
}

export default function VibeInput({ onSubmit, isLoading }: VibeInputProps) {
  const [vibe, setVibe] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Auto-focus on mount
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vibe.trim() && !isLoading) {
      onSubmit(vibe.trim());
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="text-center space-y-6">
          <h1 className="font-playfair text-4xl md:text-5xl font-light tracking-tight text-[#1A1A1A]">
            What's Your Vibe?
          </h1>
          <p className="text-[#666666] text-sm md:text-base max-w-md mx-auto leading-relaxed">
            Describe the occasion, mood, or style you're going for. 
            Our AI stylist will curate the perfect look from your wardrobe.
          </p>
        </div>

        <div className="relative">
          <textarea
            ref={textareaRef}
            value={vibe}
            onChange={(e) => {
              setVibe(e.target.value);
              adjustTextareaHeight();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="A tech conference in Bangalore..."
            className="w-full px-0 py-4 bg-transparent border-0 border-b-2 border-[#E5E5E5] text-lg md:text-xl text-center placeholder:text-[#CCCCCC] focus:outline-none focus:border-[#1A1A1A] transition-all duration-500 resize-none overflow-hidden leading-relaxed"
            rows={1}
            disabled={isLoading}
            maxLength={200}
          />
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#1A1A1A] to-transparent scale-x-0 transition-transform duration-500"
                style={{ transform: vibe ? 'scaleX(1)' : 'scaleX(0)' }} />
        </div>

        <div className="flex flex-col items-center gap-4">
          <button
            type="submit"
            disabled={!vibe.trim() || isLoading}
            className={`group relative px-10 py-4 bg-[#1A1A1A] text-white text-xs uppercase tracking-[0.2em] font-medium transition-all duration-500 overflow-hidden ${!vibe.trim() || isLoading ? 'opacity-30 cursor-not-allowed' : 'hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]'}`}
          >
            <span className="relative z-10 flex items-center gap-3">
              <Sparkles className="w-4 h-4" />
              Style Me
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-[#2A2A2A] to-[#1A1A1A] translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          </button>

          {vibe && (
            <p className="text-xs text-[#999999]">
              {200 - vibe.length} characters remaining
            </p>
          )}
        </div>
      </form>

      {/* Example prompts for inspiration */}
      <div className="mt-16 space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#999999] text-center">
          Need Inspiration?
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            'Business meeting in Mumbai',
            'Beach vacation in Goa', 
            'Wedding reception tonight',
            'Coffee date this afternoon',
            'Art gallery opening'
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => setVibe(prompt)}
              disabled={isLoading}
              className="px-4 py-2 text-xs border border-[#E5E5E5] text-[#666666] hover:border-[#1A1A1A] hover:text-[#1A1A1A] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
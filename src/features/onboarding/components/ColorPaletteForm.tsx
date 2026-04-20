'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/shared/Button';

interface Tone {
  id: string;
  name: string;
  hexValue: string;
}

const tones: Tone[] = [
  { id: 'fair', name: 'Fair', hexValue: '#FDE2DC' },
  { id: 'light', name: 'Light', hexValue: '#F5D5C8' },
  { id: 'medium', name: 'Medium', hexValue: '#E5B299' },
  { id: 'tan', name: 'Tan', hexValue: '#D4A574' },
  { id: 'deep', name: 'Deep', hexValue: '#AA7755' },
  { id: 'rich', name: 'Rich', hexValue: '#8B5A3C' }
];

export default function ColorPaletteForm() {
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const router = useRouter();

  const handleContinue = () => {
    if (selectedTone) {
      console.log('Selected tone:', selectedTone);
      router.push('/onboarding/essentials');
    }
  };

  const handleBack = () => {
    router.push('/onboarding');
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extralight tracking-tighter text-center mb-4">
        Identify your palette
      </h1>
      
      <p className="text-sm text-zinc-500 text-center mb-16 max-w-2xl mx-auto">
        This allows our AI to recommend colors that complement your natural undertone.
      </p>
      
      <div className="grid grid-cols-3 gap-8 mb-16 max-w-3xl mx-auto">
        {tones.map((tone) => (
          <button
            key={tone.id}
            onClick={() => setSelectedTone(tone.id)}
            className="group relative flex flex-col items-center space-y-4 p-4 transition-all duration-500"
            aria-label={`Select ${tone.name} skin tone`}
          >
            <div 
              className={`
                w-32 h-32 rounded-full transition-all duration-500
                ${selectedTone === tone.id 
                  ? 'ring-1 ring-zinc-900 ring-offset-4 ring-offset-white' 
                  : 'hover:scale-105'
                }
              `}
              style={{ backgroundColor: tone.hexValue }}
            />
            <span 
              className={`
                text-[10px] uppercase tracking-[0.3em] transition-all duration-300
                ${selectedTone === tone.id 
                  ? 'text-zinc-900 opacity-100' 
                  : 'text-zinc-400 opacity-0 group-hover:opacity-100'
                }
              `}
            >
              {tone.name}
            </span>
          </button>
        ))}
      </div>
      
      <div className="flex justify-center gap-4">
        <Button 
          onClick={handleBack}
          variant="ghost"
          className="min-w-[120px]"
        >
          Back
        </Button>
        <Button 
          onClick={handleContinue}
          disabled={!selectedTone}
          className="min-w-[200px]"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
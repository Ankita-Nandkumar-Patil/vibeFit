'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/shared/Button';

interface Silhouette {
  id: string;
  label: string;
  svgPath: string;
}

const silhouettes: Silhouette[] = [
  {
    id: 'rectangle',
    label: 'Rectangle',
    svgPath: 'M 25 15 L 25 85 L 55 85 L 55 15 Z M 25 30 L 20 35 L 20 65 L 25 70 M 55 30 L 60 35 L 60 65 L 55 70'
  },
  {
    id: 'pear',
    label: 'Pear',
    svgPath: 'M 30 15 L 28 40 L 25 55 L 22 85 L 58 85 L 55 55 L 52 40 L 50 15 Z M 30 30 L 25 35 L 22 65 L 25 70 M 50 30 L 55 35 L 58 65 L 55 70'
  },
  {
    id: 'hourglass',
    label: 'Hourglass',
    svgPath: 'M 22 15 L 25 35 L 35 50 L 25 65 L 22 85 L 58 85 L 55 65 L 45 50 L 55 35 L 58 15 Z M 22 30 L 18 35 L 22 45 M 58 30 L 62 35 L 58 45 M 22 55 L 18 65 L 22 70 M 58 55 L 62 65 L 58 70'
  },
  {
    id: 'inverted-triangle',
    label: 'Inverted Triangle',
    svgPath: 'M 20 15 L 25 40 L 35 55 L 38 85 L 42 85 L 45 55 L 55 40 L 60 15 Z M 20 30 L 15 35 L 20 65 L 25 70 M 60 30 L 65 35 L 60 65 L 55 70'
  },
  {
    id: 'apple',
    label: 'Apple',
    svgPath: 'M 28 15 L 25 35 L 22 50 L 25 65 L 28 85 L 52 85 L 55 65 L 58 50 L 55 35 L 52 15 Z M 28 30 L 22 35 L 20 50 L 22 65 L 28 70 M 52 30 L 58 35 L 60 50 L 58 65 L 52 70'
  }
];

export default function SilhouetteForm() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const router = useRouter();

  const handleContinue = () => {
    if (selectedId) {
      console.log('Selected silhouette:', selectedId);
      router.push('/onboarding/color');
    }
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extralight tracking-tighter text-center mb-16">
        Select your silhouette
      </h1>
      
      <div className="grid grid-cols-5 gap-4 mb-16">
        {silhouettes.map((silhouette) => (
          <button
            key={silhouette.id}
            onClick={() => setSelectedId(silhouette.id)}
            className={`
              relative p-6 transition-all duration-500
              ${selectedId === silhouette.id 
                ? 'bg-zinc-50 border-b-2 border-zinc-900' 
                : 'bg-white hover:bg-zinc-50/50'
              }
            `}
            aria-label={`Select ${silhouette.label} silhouette`}
          >
            <div className="flex flex-col items-center space-y-3">
              <svg
                viewBox="0 0 80 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-24 stroke-zinc-900"
                strokeWidth="1"
              >
                <ellipse cx="40" cy="10" rx="6" ry="8" stroke="currentColor" fill="none" />
                <path
                  d={silhouette.svgPath}
                  stroke="currentColor"
                  fill="none"
                />
              </svg>
              <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
                {silhouette.label}
              </span>
            </div>
          </button>
        ))}
      </div>
      
      <div className="flex justify-center">
        <Button 
          onClick={handleContinue}
          disabled={!selectedId}
          className="min-w-[200px]"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
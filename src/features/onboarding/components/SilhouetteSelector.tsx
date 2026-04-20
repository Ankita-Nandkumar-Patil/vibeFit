'use client';

import React, { useState } from 'react';
import { Button } from '@/components/shared/Button';
import RectangleSilhouette from './silhouettes/RectangleSilhouette';
import PearSilhouette from './silhouettes/PearSilhouette';
import HourglassSilhouette from './silhouettes/HourglassSilhouette';
import InvertedTriangleSilhouette from './silhouettes/InvertedTriangleSilhouette';
import AppleSilhouette from './silhouettes/AppleSilhouette';

type SilhouetteType = 'rectangle' | 'pear' | 'hourglass' | 'inverted-triangle' | 'apple';

interface Silhouette {
  id: SilhouetteType;
  name: string;
  component: React.FC<{ className?: string }>;
}

const silhouettes: Silhouette[] = [
  { id: 'rectangle', name: 'Rectangle', component: RectangleSilhouette },
  { id: 'pear', name: 'Pear', component: PearSilhouette },
  { id: 'hourglass', name: 'Hourglass', component: HourglassSilhouette },
  { id: 'inverted-triangle', name: 'Inverted Triangle', component: InvertedTriangleSilhouette },
  { id: 'apple', name: 'Apple', component: AppleSilhouette },
];

export default function SilhouetteSelector() {
  const [selectedSilhouette, setSelectedSilhouette] = useState<SilhouetteType | null>(null);

  const handleContinue = () => {
    if (selectedSilhouette) {
      console.log('Selected silhouette:', selectedSilhouette);
    }
  };

  return (
    <div className="studio-container min-h-screen flex flex-col items-center justify-center px-8 py-20">
      <div className="max-w-6xl w-full">
        <h1 className="text-4xl font-extralight tracking-tighter text-center mb-16">
          Select your silhouette
        </h1>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-16">
          {silhouettes.map((silhouette) => {
            const Icon = silhouette.component;
            return (
              <button
                key={silhouette.id}
                onClick={() => setSelectedSilhouette(silhouette.id)}
                className={`
                  group relative p-8 transition-all duration-500
                  ${selectedSilhouette === silhouette.id 
                    ? 'bg-zinc-50' 
                    : 'bg-white hover:bg-zinc-50/50'
                  }
                `}
                aria-label={`Select ${silhouette.name} silhouette`}
              >
                <div className="flex flex-col items-center space-y-4">
                  <Icon className="w-20 h-32 stroke-zinc-900" />
                  <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
                    {silhouette.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="flex justify-center">
          <Button 
            onClick={handleContinue}
            disabled={!selectedSilhouette}
            className="min-w-[200px]"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
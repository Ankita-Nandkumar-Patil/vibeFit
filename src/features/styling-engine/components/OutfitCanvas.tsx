'use client';

import React, { useState } from 'react';
import { Button } from '@/components/shared/Button';
import AIVerdict from './AIVerdict';

interface Item {
  id: string;
  name: string;
  category: string;
}

const tops: Item[] = [
  { id: 'white-shirt', name: 'White Shirt', category: 'Tops' },
  { id: 'silk-camisole', name: 'Silk Camisole', category: 'Tops' },
  { id: 'oversized-tee', name: 'Oversized Tee', category: 'Tops' },
  { id: 'knit-polo', name: 'Knit Polo', category: 'Tops' }
];

const bottoms: Item[] = [
  { id: 'tailored-trousers', name: 'Tailored Trousers', category: 'Bottoms' },
  { id: 'straight-denim', name: 'Straight Denim', category: 'Bottoms' },
  { id: 'slip-skirt', name: 'Slip Skirt', category: 'Bottoms' },
  { id: 'chinos', name: 'Chinos', category: 'Bottoms' }
];

const layers: Item[] = [
  { id: 'structured-blazer', name: 'Structured Blazer', category: 'Layers' },
  { id: 'trench-coat', name: 'Trench Coat', category: 'Layers' },
  { id: 'denim-jacket', name: 'Denim Jacket', category: 'Layers' },
  { id: 'cardigan', name: 'Cardigan', category: 'Layers' }
];

export default function OutfitCanvas() {
  const [selectedTop, setSelectedTop] = useState<Item>(tops[0]);
  const [selectedBottom, setSelectedBottom] = useState<Item>(bottoms[0]);
  const [selectedLayer, setSelectedLayer] = useState<Item>(layers[0]);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Mock user profile - in production this would come from context/props
  const userProfile = {
    bodyType: 'rectangle',
    skinTone: 'medium'
  };

  const handleShuffle = () => {
    setIsAnimating(true);
    
    setTimeout(() => {
      // Randomly select new combination
      const newTop = tops[Math.floor(Math.random() * tops.length)];
      const newBottom = bottoms[Math.floor(Math.random() * bottoms.length)];
      const newLayer = layers[Math.floor(Math.random() * layers.length)];
      
      setSelectedTop(newTop);
      setSelectedBottom(newBottom);
      setSelectedLayer(newLayer);
      setIsAnimating(false);
    }, 300);
  };

  const renderItemCard = (item: Item, category: string) => (
    <div 
      className={`
        relative border border-zinc-100 p-16 bg-white
        transition-all duration-700 transform
        ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}
      `}
    >
      <span className="absolute top-4 left-4 text-[10px] uppercase tracking-widest text-zinc-400">
        {category}
      </span>
      <div className="text-center">
        <span className="text-2xl uppercase tracking-wider text-zinc-900">
          {item.name.toUpperCase()}
        </span>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="mb-12">
            <h1 className="text-5xl font-extralight tracking-tighter mb-2">
              Today&apos;s Ensemble
            </h1>
            <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-500">
              Curated for your silhouette
            </p>
          </div>
          
          <div className="space-y-6">
            {renderItemCard(selectedTop, 'TOP')}
            
            <div className="flex justify-center">
              <span className="text-zinc-300 text-2xl font-extralight">+</span>
            </div>
            
            {renderItemCard(selectedBottom, 'BOTTOM')}
            
            <div className="flex justify-center">
              <span className="text-zinc-300 text-2xl font-extralight">+</span>
            </div>
            
            {renderItemCard(selectedLayer, 'LAYER')}
          </div>
          
          <div className="mt-12 flex gap-4">
            <Button 
              onClick={handleShuffle}
              variant="outline"
              className="min-w-[150px]"
            >
              Re-style
            </Button>
            <Button 
              variant="outline"
              className="min-w-[150px]"
            >
              Add to Almirah
            </Button>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <AIVerdict 
            top={selectedTop}
            bottom={selectedBottom}
            layer={selectedLayer}
            bodyType={userProfile.bodyType}
            skinTone={userProfile.skinTone}
          />
        </div>
      </div>
    </div>
  );
}
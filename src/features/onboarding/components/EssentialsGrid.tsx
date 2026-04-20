'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/shared/Button';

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

export default function EssentialsGrid() {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showValidationHint, setShowValidationHint] = useState(false);
  const router = useRouter();

  const toggleItem = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
    setShowValidationHint(false);
  };

  const getSelectedCountByCategory = (category: string): number => {
    const categoryItems = category === 'Tops' ? tops : category === 'Bottoms' ? bottoms : layers;
    return selectedItems.filter(id => 
      categoryItems.some(item => item.id === id)
    ).length;
  };

  const isBalancedSelection = (): boolean => {
    const hasTops = getSelectedCountByCategory('Tops') > 0;
    const hasBottoms = getSelectedCountByCategory('Bottoms') > 0;
    const hasLayers = getSelectedCountByCategory('Layers') > 0;
    return hasTops && hasBottoms && hasLayers;
  };

  const handleComplete = () => {
    if (!isBalancedSelection()) {
      setShowValidationHint(true);
      return;
    }
    console.log('Selected items:', selectedItems);
    router.push('/dashboard');
  };

  const handleBack = () => {
    router.push('/onboarding/color');
  };

  const buttonText = isBalancedSelection() 
    ? 'Complete My Almirah' 
    : 'Continue';

  const renderCategorySection = (categoryName: string, items: Item[]) => {
    const selectedCount = getSelectedCountByCategory(categoryName);
    
    return (
      <div key={categoryName} className="mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`
                relative p-8 transition-all duration-500
                ${selectedItems.includes(item.id) 
                  ? 'bg-zinc-900 text-white' 
                  : 'bg-white text-zinc-900 hover:bg-zinc-50'
                }
              `}
              aria-label={`${selectedItems.includes(item.id) ? 'Deselect' : 'Select'} ${item.name}`}
            >
              <div className="flex flex-col items-center justify-center space-y-3 h-full">
                <span className="text-[11px] uppercase tracking-[0.3em] font-medium">
                  {item.name}
                </span>
              </div>
            </button>
          ))}
        </div>
        <div className="text-center">
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400">
            Selected: {selectedCount}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extralight tracking-tighter text-center mb-4">
        Curate your essentials
      </h1>
      
      <p className="text-sm text-zinc-500 text-center mb-16 max-w-2xl mx-auto">
        Select the pieces already in your wardrobe to begin your digital Almirah.
      </p>

      <div className="space-y-8 mb-8">
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 mb-4">The Tops</h2>
          {renderCategorySection('Tops', tops)}
        </div>
        
        <div className="border-t border-zinc-100"></div>
        
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 mb-4">The Bottoms</h2>
          {renderCategorySection('Bottoms', bottoms)}
        </div>
        
        <div className="border-t border-zinc-100"></div>
        
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 mb-4">The Layers</h2>
          {renderCategorySection('Layers', layers)}
        </div>
      </div>

      {showValidationHint && (
        <p className="text-sm text-zinc-500 text-center mb-4">
          Please select at least one top, bottom, and layer to balance your Almirah.
        </p>
      )}
      
      <div className="flex justify-center gap-4">
        <Button 
          onClick={handleBack}
          variant="ghost"
          className="min-w-[120px]"
        >
          Back
        </Button>
        <Button 
          onClick={handleComplete}
          disabled={selectedItems.length === 0}
          className="min-w-[200px]"
        >
          {buttonText}
        </Button>
      </div>
    </div>
  );
}
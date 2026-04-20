'use client';

import React from 'react';
import { Package2, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onAddItem?: () => void;
}

export default function EmptyState({ onAddItem }: EmptyStateProps) {
  return (
    <div className="empty-state fade-in">
      <div className="relative mb-8">
        <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-[#F9F9F9] to-white flex items-center justify-center shadow-inner">
          <Package2 className="w-12 h-12 text-[#999999]" strokeWidth={1} />
        </div>
        <Sparkles className="absolute top-0 right-1/3 w-6 h-6 text-[#CCCCCC] animate-pulse" />
      </div>
      
      <h2 className="mb-4">Your Wardrobe Awaits</h2>
      
      <p className="text-[#666666] max-w-md mx-auto mb-8">
        Begin your style journey by adding your first piece. 
        Our AI will learn your taste and help you build the perfect wardrobe.
      </p>
      
      <button
        onClick={onAddItem}
        className="btn-primary"
      >
        Add Your First Item
      </button>
    </div>
  );
}
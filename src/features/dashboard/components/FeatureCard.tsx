'use client';

import React from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
  onClick: () => void;
}

export default function FeatureCard({ title, description, onClick }: FeatureCardProps) {
  return (
    <button
      onClick={onClick}
      className="group relative p-12 bg-white hover:bg-zinc-50 transition-all duration-500 text-left"
      aria-label={`Navigate to ${title}`}
    >
      <div className="space-y-4">
        <h3 className="text-2xl font-extralight tracking-tight">
          {title}
        </h3>
        <p className="text-sm text-zinc-500">
          {description}
        </p>
        <div className="pt-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 group-hover:text-zinc-900 transition-colors duration-300">
            Explore →
          </span>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-zinc-100 group-hover:bg-zinc-900 transition-colors duration-500" />
    </button>
  );
}
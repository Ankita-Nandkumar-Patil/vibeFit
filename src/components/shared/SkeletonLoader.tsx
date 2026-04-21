'use client';

import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
  count?: number;
  variant?: 'text' | 'rectangular' | 'circular';
}

export default function SkeletonLoader({ 
  className = '', 
  count = 1, 
  variant = 'rectangular' 
}: SkeletonLoaderProps) {
  const variantClasses = {
    text: 'h-4 rounded',
    rectangular: 'h-32 rounded-sm',
    circular: 'h-12 w-12 rounded-full'
  };

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`skeleton ${variantClasses[variant]} ${className}`}
          role="status"
          aria-label="Loading content"
        >
          <span className="sr-only">Loading...</span>
        </div>
      ))}
    </>
  );
}
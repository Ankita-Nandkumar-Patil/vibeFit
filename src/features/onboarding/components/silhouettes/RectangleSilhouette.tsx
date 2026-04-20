import React from 'react';

interface RectangleSilhouetteProps {
  className?: string;
}

export default function RectangleSilhouette({ className = '' }: RectangleSilhouetteProps) {
  return (
    <svg
      viewBox="0 0 80 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      strokeWidth="1"
    >
      <ellipse cx="40" cy="12" rx="8" ry="10" stroke="currentColor" fill="none" />
      
      <path
        d="M 32 22 L 32 50 L 30 60 L 30 90 L 35 120 L 45 120 L 50 90 L 50 60 L 48 50 L 48 22 Z"
        stroke="currentColor"
        fill="none"
      />
      
      <line x1="32" y1="22" x2="28" y2="50" stroke="currentColor" />
      <line x1="48" y1="22" x2="52" y2="50" stroke="currentColor" />
      
      <line x1="28" y1="50" x2="28" y2="70" stroke="currentColor" />
      <line x1="52" y1="50" x2="52" y2="70" stroke="currentColor" />
    </svg>
  );
}
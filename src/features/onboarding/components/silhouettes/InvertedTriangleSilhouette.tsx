import React from 'react';

interface InvertedTriangleSilhouetteProps {
  className?: string;
}

export default function InvertedTriangleSilhouette({ className = '' }: InvertedTriangleSilhouetteProps) {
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
        d="M 28 22 L 30 50 L 33 60 L 35 90 L 38 120 L 42 120 L 45 90 L 47 60 L 50 50 L 52 22 Z"
        stroke="currentColor"
        fill="none"
      />
      
      <line x1="28" y1="22" x2="24" y2="50" stroke="currentColor" />
      <line x1="52" y1="22" x2="56" y2="50" stroke="currentColor" />
      
      <line x1="24" y1="50" x2="26" y2="70" stroke="currentColor" />
      <line x1="56" y1="50" x2="54" y2="70" stroke="currentColor" />
    </svg>
  );
}
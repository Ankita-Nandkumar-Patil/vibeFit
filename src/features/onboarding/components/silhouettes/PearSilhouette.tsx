import React from 'react';

interface PearSilhouetteProps {
  className?: string;
}

export default function PearSilhouette({ className = '' }: PearSilhouetteProps) {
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
        d="M 34 22 L 33 50 L 28 60 L 25 90 L 32 120 L 48 120 L 55 90 L 52 60 L 47 50 L 46 22 Z"
        stroke="currentColor"
        fill="none"
      />
      
      <line x1="34" y1="22" x2="30" y2="50" stroke="currentColor" />
      <line x1="46" y1="22" x2="50" y2="50" stroke="currentColor" />
      
      <line x1="30" y1="50" x2="26" y2="70" stroke="currentColor" />
      <line x1="50" y1="50" x2="54" y2="70" stroke="currentColor" />
    </svg>
  );
}
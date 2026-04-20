import React from 'react';

interface HourglassSilhouetteProps {
  className?: string;
}

export default function HourglassSilhouette({ className = '' }: HourglassSilhouetteProps) {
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
        d="M 30 22 L 32 45 L 35 55 L 32 65 L 28 90 L 32 120 L 48 120 L 52 90 L 48 65 L 45 55 L 48 45 L 50 22 Z"
        stroke="currentColor"
        fill="none"
      />
      
      <line x1="30" y1="22" x2="26" y2="50" stroke="currentColor" />
      <line x1="50" y1="22" x2="54" y2="50" stroke="currentColor" />
      
      <line x1="26" y1="50" x2="30" y2="70" stroke="currentColor" />
      <line x1="54" y1="50" x2="50" y2="70" stroke="currentColor" />
    </svg>
  );
}
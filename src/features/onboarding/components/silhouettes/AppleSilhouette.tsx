import React from 'react';

interface AppleSilhouetteProps {
  className?: string;
}

export default function AppleSilhouette({ className = '' }: AppleSilhouetteProps) {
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
        d="M 32 22 L 30 50 L 28 65 L 30 90 L 35 120 L 45 120 L 50 90 L 52 65 L 50 50 L 48 22 Z"
        stroke="currentColor"
        fill="none"
      />
      
      <line x1="32" y1="22" x2="26" y2="50" stroke="currentColor" />
      <line x1="48" y1="22" x2="54" y2="50" stroke="currentColor" />
      
      <line x1="26" y1="50" x2="28" y2="70" stroke="currentColor" />
      <line x1="54" y1="50" x2="52" y2="70" stroke="currentColor" />
    </svg>
  );
}
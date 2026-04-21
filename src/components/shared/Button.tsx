import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  fullWidth?: boolean;
  isLoading?: boolean;
}

export function Button({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  isLoading = false,
  disabled,
  ...props 
}: ButtonProps) {
  const base = "px-6 sm:px-10 py-3 sm:py-4 text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.3em] font-bold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px] flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-black text-white hover:bg-zinc-800 focus:ring-2 focus:ring-offset-2 focus:ring-black",
    outline: "border border-black text-black hover:bg-black hover:text-white focus:ring-2 focus:ring-offset-2 focus:ring-black",
    ghost: "text-zinc-500 hover:text-black focus:ring-2 focus:ring-offset-2 focus:ring-zinc-400"
  };

  return (
    <button 
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading && (
        <span className="loading-spinner w-4 h-4" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

export function Button({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}: ButtonProps) {
  const base = "px-10 py-4 text-[10px] uppercase tracking-[0.3em] font-bold transition-all duration-300 disabled:opacity-30";
  
  const variants = {
    primary: "bg-black text-white hover:bg-zinc-800",
    outline: "border border-black text-black hover:bg-black hover:text-white",
    ghost: "text-zinc-500 hover:text-black"
  };

  return (
    <button 
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
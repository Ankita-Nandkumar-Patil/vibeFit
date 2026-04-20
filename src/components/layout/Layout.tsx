import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#F9F9F9]">
      <Navbar />
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}
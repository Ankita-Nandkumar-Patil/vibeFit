'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isLandingPage = pathname === '/';

  return (
    <div className="min-h-screen bg-[#F9F9F9]">
      {!isLandingPage && <Navbar />}
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}
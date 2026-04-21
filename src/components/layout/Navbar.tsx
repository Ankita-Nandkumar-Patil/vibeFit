'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  LayoutGrid, 
  Shirt, 
  Sparkles, 
  User, 
  Menu, 
  X 
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/closet', label: 'My Closet', icon: Shirt },
  { href: '/style-engine', label: 'Style Engine', icon: Sparkles },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  
  // Hardcoded user for now - TODO: Replace with auth context
  const user = {
    id: '0a1c549e-e13a-492d-9297-238d7656242a',
    name: 'Fashion User',
    initials: 'FU'
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  // Handle click outside to close mobile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        mobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };

    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 bg-white border-b border-[#E5E5E5] z-50">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#1A1A1A] rounded-sm flex items-center justify-center">
                <span className="text-white font-light text-sm">A</span>
              </div>
              <span className="font-light text-xl tracking-tight">Almirah</span>
            </Link>

            {/* Navigation Items */}
            <div className="flex items-center gap-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 text-sm transition-colors ${
                      active 
                        ? 'text-[#1A1A1A] font-medium' 
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 hover:bg-[#F9F9F9] px-3 py-2 rounded-sm transition-colors">
                <div className="w-8 h-8 bg-[#E5E5E5] rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium">{user.initials}</span>
                </div>
                <span className="text-sm text-[#666666]">{user.name}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navbar */}
      <nav className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-[#E5E5E5] z-50">
        <div className="px-4">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#1A1A1A] rounded-sm flex items-center justify-center">
                <span className="text-white font-light text-xs">A</span>
              </div>
              <span className="font-light text-lg tracking-tight">Almirah</span>
            </Link>

            {/* Hamburger Menu */}
            <button
              ref={hamburgerRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-[#F9F9F9] rounded-sm transition-colors"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div 
            ref={mobileMenuRef}
            className="absolute top-14 left-0 right-0 bg-white border-b border-[#E5E5E5] shadow-lg animate-fade-in">
            <div className="py-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                      active 
                        ? 'bg-[#F9F9F9] text-[#1A1A1A] font-medium' 
                        : 'text-[#666666] hover:bg-[#F9F9F9] hover:text-[#1A1A1A]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              
              {/* User Profile in Mobile */}
              <div className="border-t border-[#E5E5E5] mt-2 pt-2">
                <div className="flex items-center gap-3 px-6 py-3">
                  <div className="w-8 h-8 bg-[#E5E5E5] rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-[#666666]" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{user.name}</div>
                    <div className="text-xs text-[#666666]">View Profile</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer to push content below navbar */}
      <div className="h-16 md:h-16" />
    </>
  );
}
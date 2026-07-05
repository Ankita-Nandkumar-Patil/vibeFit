'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  LayoutGrid, 
  Shirt, 
  Sparkles, 
  User, 
  Menu, 
  X,
  LogOut,
  Settings,
  ChevronDown
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useOutsideClick } from '@/hooks/useOutsideClick';
import type { User as SupabaseUser } from '@supabase/supabase-js';

const publicNavItems = [{ href: "/", label: "Home", icon: Home }];

const privateNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/closet", label: "My Closet", icon: Shirt },
  { href: "/style-engine", label: "Style Engine", icon: Sparkles },
];

const navItems = [...publicNavItems, ...privateNavItems];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const mobileMenuRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLElement>(null);

  // Handle click outside for profile dropdown
  useOutsideClick(
    profileRef as React.RefObject<HTMLElement>,
    () => setProfileDropdownOpen(false),
    profileDropdownOpen,
  );

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setProfileDropdownOpen(false);
    router.push('/');
    router.refresh();
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const userInitials = user?.email?.substring(0, 2).toUpperCase() || '??';

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 bg-white border-b border-[#E5E5E5] z-50">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#0A0A0A] rounded-sm flex items-center justify-center">
                <span className="text-white font-light text-sm">V</span>
              </div>
              <span className="font-light text-xl tracking-tight text-[#0A0A0A]">
                VibeFit
              </span>
            </Link>

            {/* Navigation Items */}
            <div className="flex items-center gap-8">
              {(user
                ? [...publicNavItems, ...privateNavItems]
                : publicNavItems
              ).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                      active
                        ? "text-[#0A0A0A] font-medium"
                        : "text-zinc-400 hover:text-[#0A0A0A]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Auth Section */}
            <div className="flex items-center gap-4">
              {!loading &&
                (user ? (
                  <div
                    className="relative"
                    ref={profileRef as React.RefObject<HTMLDivElement>}
                  >
                    <button
                      onClick={() =>
                        setProfileDropdownOpen(!profileDropdownOpen)
                      }
                      className="flex items-center gap-2 hover:bg-zinc-50 px-3 py-2 rounded-sm transition-colors group"
                    >
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-[#E5E5E5] group-hover:border-[#0A0A0A] transition-colors">
                        <span className="text-[10px] font-medium text-[#0A0A0A]">
                          {userInitials}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-3 h-3 text-zinc-400 transition-transform duration-200 ${profileDropdownOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {/* Profile Dropdown */}
                    {profileDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E5E5] rounded-sm shadow-xl py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="px-4 py-2 border-b border-[#E5E5E5] mb-2">
                          <p className="text-[9px] text-zinc-400 uppercase tracking-widest mb-1">
                            Signed in as
                          </p>
                          <p className="text-[11px] text-[#0A0A0A] truncate font-light">
                            {user.email}
                          </p>
                        </div>

                        {/* <Link
                          href="/settings"
                          className="flex items-center gap-3 px-4 py-2 text-[10px] text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-50 transition-colors uppercase tracking-widest"
                          onClick={() => setProfileDropdownOpen(false)}
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Settings
                        </Link> */}

                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-3 px-4 py-2 text-[10px] text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-50 transition-colors uppercase tracking-widest"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <Link
                      href="/login"
                      className="text-[10px] text-zinc-400 hover:text-[#0A0A0A] uppercase tracking-[0.2em] transition-colors"
                    >
                      Login
                    </Link>
                    <Link
                      href="/login"
                      className="bg-[#0A0A0A] text-white px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-zinc-800 transition-colors"
                    >
                      Sign Up
                    </Link>
                  </div>
                ))}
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
              <div className="w-7 h-7 bg-[#0A0A0A] rounded-sm flex items-center justify-center">
                <span className="text-white font-light text-xs">V</span>
              </div>
              <span className="font-light text-lg tracking-tight text-[#0A0A0A]">
                VibeFit
              </span>
            </Link>

            {/* Hamburger Menu */}
            <button
              ref={hamburgerRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-zinc-50 rounded-sm transition-colors text-[#0A0A0A]"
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
            ref={mobileMenuRef as React.RefObject<HTMLDivElement>}
            className="absolute top-14 left-0 right-0 bg-white border-b border-[#E5E5E5] shadow-lg animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="py-2">
              {(user
                ? [...publicNavItems, ...privateNavItems]
                : publicNavItems
              ).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-6 py-4 transition-colors text-[10px] uppercase tracking-[0.2em] ${
                      active
                        ? "bg-zinc-50 text-[#0A0A0A] font-medium"
                        : "text-zinc-400 hover:bg-zinc-50 hover:text-[#0A0A0A]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {/* User Profile in Mobile */}
              <div className="border-t border-[#E5E5E5] mt-2 pt-2 pb-4">
                {!loading &&
                  (user ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 px-6 py-4">
                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-[#E5E5E5]">
                          <User className="w-4 h-4 text-[#0A0A0A]" />
                        </div>
                        <div className="overflow-hidden">
                          <div className="text-[11px] text-[#0A0A0A] truncate font-light">
                            {user.email}
                          </div>
                          <div className="text-[9px] text-zinc-400 uppercase tracking-widest">
                            Active Session
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-6 py-4 text-[10px] text-zinc-400 hover:text-[#0A0A0A] hover:bg-zinc-50 transition-colors uppercase tracking-widest"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="px-6 py-4 space-y-4">
                      <Link
                        href="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block w-full text-center bg-[#0A0A0A] text-white py-3 text-[10px] uppercase tracking-[0.2em] font-medium"
                      >
                        Get Started
                      </Link>
                    </div>
                  ))}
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

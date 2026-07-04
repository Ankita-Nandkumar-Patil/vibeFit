'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };
    checkUser();
  }, [supabase]);

  const handleCTA = () => {
    if (user) {
      router.push("/closet");
    } else {
      router.push("/login");
    }
  };

  return (
    <main className="min-h-[90vh] bg-white flex flex-col items-center justify-center px-6">
      <div className="max-w-2xl w-full text-center space-y-12">
        {/* Branding & Headline */}
        <div className="space-y-6">
          <span className="text-[10px] uppercase tracking-[0.6em] text-zinc-400 font-medium">
            VibeFit Studio
          </span>
          <h1 className="text-4xl md:text-5xl font-light tracking-tighter leading-tight text-[#0A0A0A]">
            Your Wardrobe, <br />
            Orchestrated by Vision AI.
          </h1>
          <p className="max-w-md mx-auto text-zinc-500 text-sm font-light leading-relaxed tracking-wide">
            A minimalist engine for style management and intelligent outfit
            orchestration. Upload your pieces and let our engine compose your
            daily narrative.
          </p>
        </div>

        {/* Action */}
        <div className="pt-4">
          <button
            onClick={handleCTA}
            disabled={loading}
            className="bg-[#0A0A0A] text-white px-10 py-4 text-[10px] uppercase tracking-[0.3em] font-medium transition-all duration-200 ease-in-out hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "Initializing..." : "Enter the Studio"}
          </button>
        </div>
      </div>
    </main>
  );
}

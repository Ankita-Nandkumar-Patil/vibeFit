'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

type AuthMode = 'signin' | 'signup';

export default function AuthForm() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Capture errors from the URL (e.g., from the auth callback)
  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      setError(errorParam);
    }
  }, [searchParams]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        console.log("Attempting signup for:", email);

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) {
          console.error("Supabase Auth Error:", error.message);
          alert("VibeFit Auth Error: " + error.message);
          throw error;
        } else {
          alert("Check your email for the VibeFit confirmation link!");
          setError("Check your email to confirm your VibeFit account.");
          setLoading(false);
          return;
        }
      }

      router.push("/closet");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "signin" ? "signup" : "signin"));
    setError(null);
  };

  return (
    <div className="w-full transition-all duration-200 ease-in-out">
      <form onSubmit={handleAuth} className="space-y-6">
        <div className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="EMAIL"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-transparent border-b border-[#E5E5E5] py-3 text-[#0A0A0A] text-xs tracking-widest focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-zinc-300"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="PASSWORD"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-transparent border-b border-[#E5E5E5] py-3 text-[#0A0A0A] text-xs tracking-widest focus:outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-zinc-300"
            />
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-[10px] uppercase tracking-wider text-center">
            {error}
          </p>
        )}

        <div className="pt-4 space-y-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0A0A0A] text-white py-4 text-[10px] font-medium uppercase tracking-[0.3em] hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Processing..."
              : mode === "signin"
                ? "Sign In"
                : "Create Account"}
          </button>

          <button
            type="button"
            onClick={toggleMode}
            className="w-full text-zinc-400 py-2 text-[9px] uppercase tracking-[0.2em] hover:text-[#0A0A0A] transition-colors"
          >
            {mode === "signin"
              ? "Don't have an account? Create one"
              : "Already have an account? Sign In"}
          </button>
        </div>
      </form>
    </div>
  );
}

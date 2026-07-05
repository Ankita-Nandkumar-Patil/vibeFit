"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";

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
    user ? router.push("/closet") : router.push("/login");
  };

  return (
    <main className="min-h-screen bg-white flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-3xl w-full text-center space-y-10">
          <span className="text-[10px] uppercase tracking-[0.6em] text-zinc-400 font-medium">
            VibeFit Studio
          </span>
          <h1 className="text-5xl md:text-7xl font-light tracking-[-0.05em] leading-[0.9] text-[#0A0A0A]">
            Your wardrobe.
            <br />
            Styled intelligently.
          </h1>
          <p className="max-w-xl mx-auto text-lg text-zinc-500 font-light leading-relaxed">
            Upload every garment once. VibeFit understands your wardrobe and
            creates outfit recommendations using only the clothes you already
            own.
          </p>
          <button
            onClick={handleCTA}
            disabled={loading}
            className="bg-[#0A0A0A] text-white px-10 py-4 text-[10px] uppercase tracking-[0.35em] font-medium transition-all hover:bg-zinc-800 hover:scale-[1.02] disabled:opacity-50"
          >
            {loading
              ? "Loading..."
              : user
                ? "Open My Closet"
                : "Build My Wardrobe"}
          </button>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="border-y border-[#E5E5E5] py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-3xl md:text-4xl font-light tracking-tight text-[#0A0A0A] leading-snug">
            Designed for the clothes you own. Not the ones you wish you had.
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-20 text-center">
            <h2 className="text-4xl md:text-5xl font-light tracking-tight text-[#0A0A0A]">
              Four simple steps.
            </h2>
          </div>

          <div className="grid md:grid-cols-4 border-t border-l border-[#E5E5E5]">
            {[
              {
                step: "01",
                title: "Upload",
                desc: "Add one garment per image for the most accurate results.",
              },
              {
                step: "02",
                title: "Organize",
                desc: "Vision AI identifies colors, fabrics, occasions, and more.",
              },
              {
                step: "03",
                title: "Describe",
                desc: "Tell VibeFit where you're going or the vibe you want.",
              },
              {
                step: "04",
                title: "Style",
                desc: "Receive outfit recommendations built from your own wardrobe.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-10 border-r border-b border-[#E5E5E5] hover:bg-zinc-50 transition-colors"
              >
                <span className="text-5xl font-light text-zinc-200">
                  {item.step}
                </span>
                <h3 className="mt-8 text-xl font-light text-[#0A0A0A]">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-zinc-500">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Action */}
      <section className="pb-28 text-center">
        <button
          onClick={handleCTA}
          className="bg-[#0A0A0A] text-white px-12 py-5 text-[10px] uppercase tracking-[0.3em] font-medium hover:bg-zinc-800 transition-all"
        >
          Enter the Studio
        </button>
      </section>
    </main>
  );
}

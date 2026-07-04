import AuthForm from '@/features/auth/components/AuthForm';
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[400px] space-y-12">
        {/* Branding */}
        <div className="text-center space-y-2">
          <h1 className="text-[#0A0A0A] text-3xl font-extralight tracking-[0.2em] uppercase">
            VibeFit
          </h1>
          <p className="text-zinc-400 text-[10px] uppercase tracking-[0.3em]">
            Digital Wardrobe & Style Engine
          </p>
        </div>

        {/* Auth Component */}
        <Suspense fallback={<div>Loading...</div>}>
          <AuthForm />
        </Suspense>

        {/* Footer Note */}
        <div className="text-center">
          <p className="text-zinc-300 text-[10px] uppercase tracking-[0.1em]">
            Studio Minimalist Aesthetic &copy; 2024
          </p>
        </div>
      </div>
    </main>
  );
}

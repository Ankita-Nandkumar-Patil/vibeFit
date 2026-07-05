export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-12 px-6 border-t border-[#E5E5E5] bg-zinc-100">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          © {currentYear} VibeFit Studio. All rights reserved.
        </p>

        <div className="flex gap-8">
          {/* <a
            href="/privacy"
            className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 hover:text-black transition-colors"
          >
            Privacy
          </a>
          <a
            href="/terms"
            className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 hover:text-black transition-colors"
          >
            Terms
          </a> */}
          <a
            href="mailto:ankitanp31@gmail.com"
            className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 hover:text-black transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

// ─── Public Layout ──────────────────────────────────────────────────
// Clean layout for auth pages (login, register, forgot password).

import { Heart } from "lucide-react";
import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-warm-bg">
      <header className="flex h-16 items-center justify-center border-b border-soft-gray/10 bg-warm-white">
        <Link href="/" className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-accent" />
          <span className="font-playfair text-xl font-bold text-primary">Somos Familia</span>
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}

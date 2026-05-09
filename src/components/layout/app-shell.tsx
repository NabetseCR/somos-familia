// ─── AppShell Component ─────────────────────────────────────────────
// Root layout wrapper for authenticated pages.
// Sidebar (desktop) + Main content + Mobile bottom nav.

"use client";

import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { Sidebar } from "./sidebar";
import { MobileBottomNav } from "./mobile-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isSidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-warm-bg">
      <Sidebar />
      <main
        className={cn(
          "min-h-screen transition-all duration-300 pb-20 lg:pb-8",
          isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
        )}
      >
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 lg:px-8">
          {children}
        </div>
      </main>
      <MobileBottomNav />
    </div>
  );
}

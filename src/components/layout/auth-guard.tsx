// ─── AuthGuard Component ────────────────────────────────────────────
// Wraps protected routes. Redirects to /login if not authenticated.
// Shows loading skeleton while checking auth state.

"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const service = useFirebase();
  const { user, isAuthenticated, isLoading, setUser, setFamily, setLoading } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const current = await service.getCurrentUser();
        if (current) {
          setUser(current);
          const family = await service.getFamilyProfile();
          setFamily(family);
        } else {
          setUser(null);
          setFamily(null);
        }
      } catch {
        setUser(null);
        setFamily(null);
      } finally {
        setLoading(false);
        setChecking(false);
      }
    }
    checkAuth();
  }, [service, setUser, setFamily, setLoading]);

  useEffect(() => {
    if (!checking && !isLoading && !isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [checking, isLoading, isAuthenticated, router, pathname]);

  if (isLoading || checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-warm-bg">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}

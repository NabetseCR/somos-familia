// ─── Protected Layout ───────────────────────────────────────────────
// Wraps all authenticated routes with AuthGuard and AppShell.

import { AuthGuard } from "@/components/layout/auth-guard";
import { AppShell } from "@/components/layout/app-shell";
import { ToastProvider } from "@/components/shared/toast";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ToastProvider>
        <AppShell>{children}</AppShell>
      </ToastProvider>
    </AuthGuard>
  );
}

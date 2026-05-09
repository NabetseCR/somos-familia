// ─── Login Form Component ───────────────────────────────────────────

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Loader2, AlertCircle } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import es from "@/i18n/es.json";
import en from "@/i18n/en.json";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const service = useFirebase();
  const { setUser, setFamily, setLoading: setAuthLoading } = useAuthStore();
  const locale = useLocaleStore((s) => s.locale);
  const t = locale === "es" ? es.auth : en.auth;
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await service.signIn(data.email, data.password);
      setUser(user);
      const family = await service.getFamilyProfile();
      setFamily(family);
      router.push(redirect);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al iniciar sesión"
      );
    } finally {
      setIsSubmitting(false);
      setAuthLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="text-center">
        <h1 className="font-playfair text-3xl font-bold text-soft-black">
          {t.welcome}
        </h1>
        <p className="mt-2 text-sm text-soft-gray">
          {t.subtitle}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-soft-black mb-1.5">
            {t.email}
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
            <input
              type="email"
              {...register("email")}
              className={cn(
                "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                "placeholder:text-soft-gray-light",
                errors.email
                  ? "border-danger focus:ring-danger/20"
                  : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
              )}
              placeholder="tu@correo.com"
              autoComplete="email"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-soft-black mb-1.5">
            {t.password}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
            <input
              type="password"
              {...register("password")}
              className={cn(
                "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                "placeholder:text-soft-gray-light",
                errors.password
                  ? "border-danger focus:ring-danger/20"
                  : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
              )}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-xs text-primary hover:underline"
          >
            {t.forgotPassword}
          </Link>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full"
          size="lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {locale === "es" ? "Ingresando..." : "Signing in..."}
            </>
          ) : (
            t.signIn
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-soft-gray">
        {t.noAccount}{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          {locale === "es" ? "Crea una aquí" : "Create one here"}
        </Link>
      </p>
    </div>
  );
}

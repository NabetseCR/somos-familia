// ─── Register Form Component ────────────────────────────────────────

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, User, Users, Loader2, AlertCircle, Check } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validators/auth";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import es from "@/i18n/es.json";
import en from "@/i18n/en.json";

export function RegisterForm() {
  const router = useRouter();
  const service = useFirebase();
  const { setUser, setFamily, setLoading: setAuthLoading } = useAuthStore();
  const locale = useLocaleStore((s) => s.locale);
  const t = locale === "es" ? es.auth : en.auth;
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<"account" | "family">("account");

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: "",
      familyName: "",
    },
  });

  const email = watch("email");
  const password = watch("password");
  const displayName = watch("displayName");

  const handleNext = async () => {
    const valid = await trigger(["email", "password", "displayName"]);
    if (valid) setStep("family");
  };

  const onSubmit = async (data: RegisterInput) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await service.signUp(data.email, data.password, data.displayName);
      setUser(user);
      const family = await service.upsertFamilyProfile({ name: data.familyName });
      setFamily(family);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al crear la cuenta"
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
          {locale === "es" ? "Crear Familia" : "Create Family"}
        </h1>
        <p className="mt-2 text-sm text-soft-gray">
          {step === "account"
            ? (locale === "es" ? "Primero, crea tu cuenta personal" : "First, create your account")
            : (locale === "es" ? "Ahora, dale un nombre a tu familia" : "Now, give your family a name")}
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
          step === "account" ? "bg-primary text-white" : "bg-success/15 text-success"
        )}>
          {step === "family" ? <Check className="h-4 w-4" /> : "1"}
        </div>
        <div className="h-px w-8 bg-soft-gray/20" />
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
          step === "family" ? "bg-primary text-white" : "bg-soft-gray/10 text-soft-gray"
        )}>
          2
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {step === "account" && (
          <>
            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">{t.displayName}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
                <input
                  type="text"
                  {...register("displayName")}
                  className={cn(
                    "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                    "placeholder:text-soft-gray-light",
                    errors.displayName
                      ? "border-danger focus:ring-danger/20"
                      : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  )}
                  placeholder={locale === "es" ? "Tu nombre" : "Your name"}
                />
              </div>
              {errors.displayName && <p className="mt-1 text-xs text-danger">{errors.displayName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">{t.email}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
                <input
                  type="email"
                  {...register("email")}
                  className={cn(
                    "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                    "placeholder:text-soft-gray-light",
                    errors.email ? "border-danger focus:ring-danger/20" : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  )}
                  placeholder="tu@correo.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">{t.password}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
                <input
                  type="password"
                  {...register("password")}
                  className={cn(
                    "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                    "placeholder:text-soft-gray-light",
                    errors.password ? "border-danger focus:ring-danger/20" : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  )}
                  placeholder={locale === "es" ? "Mínimo 6 caracteres" : "Minimum 6 characters"}
                  autoComplete="new-password"
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-danger">{errors.password.message}</p>}
            </div>

            <Button type="button" onClick={handleNext} className="w-full" size="lg">
              {locale === "es" ? "Continuar" : "Continue"}
            </Button>
          </>
        )}

        {step === "family" && (
          <>
            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">{locale === "es" ? "Nombre de la familia" : "Family name"}</label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray-light" />
                <input
                  type="text"
                  {...register("familyName")}
                  className={cn(
                    "w-full rounded-lg border bg-warm-white py-2.5 pl-10 pr-3 text-sm outline-none transition-colors",
                    "placeholder:text-soft-gray-light",
                    errors.familyName ? "border-danger focus:ring-danger/20" : "border-soft-gray/20 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  )}
                  placeholder="ej. Familia Rodríguez"
                />
              </div>
              {errors.familyName && <p className="mt-1 text-xs text-danger">{errors.familyName.message}</p>}
            </div>

            <div className="flex gap-3">
                <Button type="button" variant="ghost" onClick={() => setStep("account")} className="flex-1">
                  {locale === "es" ? "Atrás" : "Back"}
                </Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1" size="lg">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {locale === "es" ? "Creando..." : "Creating..."}
                  </>
                ) : (
                  locale === "es" ? "Crear Familia" : "Create Family"
                )}
              </Button>
            </div>
          </>
        )}
      </form>

      <p className="text-center text-sm text-soft-gray">
        {t.hasAccount}{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t.signIn}
        </Link>
      </p>
    </div>
  );
}

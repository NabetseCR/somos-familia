// ─── Forgot Password Form ───────────────────────────────────────────

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Loader2, CheckCircle } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validators/auth";
import { useLocaleStore } from "@/stores/locale-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import es from "@/i18n/es.json";
import en from "@/i18n/en.json";

export function ForgotPasswordForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const locale = useLocaleStore((s) => s.locale);
  const t = locale === "es" ? es.auth : en.auth;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (_data: ForgotPasswordInput) => {
    setIsSubmitting(true);
    // Simulate API call — in real mode, Firebase handles this
    await new Promise((r) => setTimeout(r, 1000));
    setSent(true);
    setIsSubmitting(false);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle className="h-12 w-12 text-success" />
        <div>
          <h2 className="text-lg font-semibold text-soft-black">{locale === "es" ? "¡Correo enviado!" : "Email sent!"}</h2>
          <p className="mt-1 text-sm text-soft-gray">
            {t.checkEmail}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {locale === "es" ? "Enviando..." : "Sending..."}</> : t.sendReset}
      </Button>
    </form>
  );
}

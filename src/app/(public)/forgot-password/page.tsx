// ─── Forgot Password Page ───────────────────────────────────────────

import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Recuperar Contraseña",
};

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-md space-y-8">
      <div className="text-center">
        <h1 className="font-playfair text-3xl font-bold text-soft-black">
          Recuperar contraseña
        </h1>
        <p className="mt-2 text-sm text-soft-gray">
          Te enviaremos un enlace para restablecerla
        </p>
      </div>
      <ForgotPasswordForm />
      <p className="text-center text-sm text-soft-gray">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Volver al inicio de sesión
        </Link>
      </p>
    </div>
  );
}

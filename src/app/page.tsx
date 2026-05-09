// ─── Home Page ───────────────────────────────────────────────────────
// Somos Familia landing page — placeholder for the family dashboard.
// Will be replaced with the authenticated family hub in Phase 1.

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Somos Familia — La Red Social Privada para tu Familia",
  description:
    "Comunicación, crecimiento espiritual, educación, organización, finanzas, seguridad y unidad familiar en una plataforma privada.",
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="font-playfair text-5xl leading-tight text-primary md:text-7xl">
        Somos Familia
      </h1>
      <p className="mx-auto mt-6 max-w-lg text-lg text-soft-gray md:text-xl">
        La plataforma privada que une a tu familia. Comunicación, fe, educación,
        finanzas, organización y seguridad — todo en un solo lugar.
      </p>
      <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
        <Link href="/login">
          <Button size="lg">Iniciar Sesión</Button>
        </Link>
        <Link href="/register">
          <Button variant="secondary" size="lg">
            Crear Familia
          </Button>
        </Link>
      </div>
      <p className="mt-16 text-sm text-soft-gray-light">
        v0.1.0 — En desarrollo
      </p>
    </div>
  );
}

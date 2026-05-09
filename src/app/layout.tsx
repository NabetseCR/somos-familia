import type { Metadata } from "next";
import { Inter, Playfair_Display, Lora } from "next/font/google";
import { ServiceProvider } from "@/lib/services/context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Somos Familia — La Red Social Privada para tu Familia",
    template: "%s | Somos Familia",
  },
  description:
    "Comunicación, crecimiento espiritual, educación, organización, finanzas, seguridad y unidad familiar en una plataforma privada.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "es_CR",
    siteName: "Somos Familia",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CR" className={`${inter.variable} ${playfair.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-warm-bg text-soft-black font-sans">
        <ServiceProvider>
          <main className="min-h-screen">{children}</main>
        </ServiceProvider>
      </body>
    </html>
  );
}

// ─── Vitest Setup ────────────────────────────────────────────────────
import React from "react";
import { vi } from "vitest";
import "@testing-library/jest-dom/vitest";

// Mock Next.js Image component for tests
vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; sizes?: string }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} />;
  },
}));

// Mock Next.js Link component for tests
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Mock next/font/google
vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "--font-inter", subsets: [], display: "swap" }),
  Lora: () => ({ variable: "--font-lora", subsets: [], display: "swap" }),
  Playfair_Display: () => ({ variable: "--font-playfair", subsets: [], display: "swap" }),
}));

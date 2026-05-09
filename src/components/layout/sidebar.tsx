// ─── Sidebar Component (Desktop) ────────────────────────────────────

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  Heart,
  Wallet,
  Target,
  MapPin,
  ShieldAlert,
  Lock,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { useLocaleStore } from "@/stores/locale-store";
import { Avatar } from "@/components/ui/avatar";
import type { LucideIcon } from "lucide-react";

import es from "@/i18n/es.json";
import en from "@/i18n/en.json";

interface NavItem {
  href: string;
  tKey: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const navDefs: NavItem[] = [
  { href: "/dashboard", tKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/feed", tKey: "nav.feed", icon: MessageSquare },
  { href: "/calendar", tKey: "nav.calendar", icon: Calendar },
  { href: "/members", tKey: "nav.members", icon: Users },
  { href: "/finanzas", tKey: "nav.finances", icon: Wallet },
  { href: "/proyectos", tKey: "nav.projects", icon: Target },
  { href: "/viajes", tKey: "nav.trips", icon: MapPin },
  { href: "/emergencia", tKey: "nav.emergency", icon: ShieldAlert },
  { href: "/boveda", tKey: "nav.vault", icon: Lock },
  { href: "/settings", tKey: "nav.settings", icon: Settings, adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, family, logout } = useAuthStore();
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const { locale, toggleLocale } = useLocaleStore();

  const dict = locale === "es" ? es : en;

  const handleLogout = () => {
    logout();
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-full flex-col border-r border-soft-gray/10 bg-warm-white transition-all duration-300",
        isSidebarOpen ? "w-64" : "w-20"
      )}
    >
      {/* Logo / Collapse */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-soft-gray/10">
        {isSidebarOpen && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-accent" />
            <span className="font-playfair text-lg font-bold text-primary">
              Somos Familia
            </span>
          </Link>
        )}
        {!isSidebarOpen && (
          <Link href="/dashboard" className="mx-auto">
            <Heart className="h-6 w-6 text-accent" />
          </Link>
        )}
        <button
          onClick={toggleSidebar}
          className="hidden rounded-lg p-1.5 text-soft-gray-light hover:bg-soft-gray/10 hover:text-soft-black lg:block"
          aria-label={isSidebarOpen ? "Colapsar sidebar" : "Expandir sidebar"}
        >
          <ChevronLeft className={cn("h-5 w-5 transition-transform", !isSidebarOpen && "rotate-180")} />
        </button>
      </div>

      {/* Family Info */}
      {isSidebarOpen && family && (
        <div className="px-4 py-4 border-b border-soft-gray/10">
          <p className="text-xs font-medium uppercase tracking-wider text-soft-gray-light">
            {dict.nav.members.split(" ")[0]}
          </p>
          <p className="mt-1 text-sm font-semibold text-soft-black truncate">
            {family.name}
          </p>
          {family.motto && (
            <p className="text-xs text-soft-gray truncate italic">
              {family.motto}
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navDefs.map((item) => {
          if (item.adminOnly && user?.role !== "admin") return null;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          const label = item.tKey.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], dict) as string;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-soft-gray hover:bg-soft-gray/5 hover:text-soft-black",
                !isSidebarOpen && "justify-center px-2"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {isSidebarOpen && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Language Switcher */}
      <div className={cn("px-3 pb-2", !isSidebarOpen && "flex justify-center")}>
        <button
          onClick={toggleLocale}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-soft-gray hover:bg-soft-gray/5 hover:text-primary transition-colors",
            !isSidebarOpen && "justify-center px-2"
          )}
          title={locale === "es" ? "Switch to English" : "Cambiar a Español"}
        >
          <Globe className="h-5 w-5 shrink-0" />
          {isSidebarOpen && <span className="uppercase text-xs">{locale === "es" ? "English" : "Español"}</span>}
        </button>
      </div>

      {/* User Info */}
      <div className={cn(
        "border-t border-soft-gray/10 p-4",
        !isSidebarOpen && "flex justify-center"
      )}>
        {isSidebarOpen ? (
          <div className="flex items-center gap-3">
            <Avatar src={user?.photoURL} alt={user?.displayName ?? "User"} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-soft-black truncate">
                {user?.displayName}
              </p>
              <p className="text-xs text-soft-gray truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-soft-gray-light hover:bg-soft-gray/10 hover:text-danger"
              aria-label={dict.nav.logout}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-soft-gray-light hover:bg-soft-gray/10 hover:text-danger"
            aria-label={dict.nav.logout}
          >
            <LogOut className="h-5 w-5" />
          </button>
        )}
      </div>
    </aside>
  );
}

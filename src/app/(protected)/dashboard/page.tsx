// ─── Dashboard Page ─────────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  MessageSquare,
  Calendar,
  TrendingUp,
  Plus,
  Heart,
  ArrowRight,
} from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import type { DashboardStats } from "@/types/dashboard";
import type { Post } from "@/types/feed";
import type { CalendarEvent } from "@/types/calendar";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { PostCardSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import Link from "next/link";
import es from "@/i18n/es.json";
import en from "@/i18n/en.json";

export default function DashboardPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user, family } = useAuthStore();
  const locale = useLocaleStore((s) => s.locale);
  const t = locale === "es" ? es.dashboard : en.dashboard;
  const tn = locale === "es" ? es.nav : en.nav;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [latestPosts, setLatestPosts] = useState<Post[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const fid = user?.familyId || "mock-family-1";
        const [s, posts, events] = await Promise.all([
          service.getDashboardStats(fid),
          service.getFeedPosts(fid),
          service.getEvents(fid),
        ]);
        setStats(s);
        setLatestPosts(posts.slice(0, 3));
        const now = new Date();
        const nextWeek = new Date(now.getTime() + 7 * 86400000);
        setUpcomingEvents(
          events.filter((e) => {
            const d = new Date(e.startDate);
            return d >= now && d <= nextWeek;
          }).slice(0, 5)
        );
      } catch {
        // mock handles it
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [service, user?.familyId]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 className="font-playfair text-2xl font-bold text-soft-black md:text-3xl">
              {locale === "es" ? "¡Hola" : "Hello"}{user?.displayName ? `, ${user.displayName.split(" ")[0]}` : ""}!
            </h1>
          {family && (
            <p className="mt-1 text-soft-gray">
              <span className="font-medium text-primary">{family.name}</span>
              {family.motto && ` — "${family.motto}"`}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button onClick={() => router.push("/feed?new=true")} size="sm">
            <Plus className="mr-1 h-4 w-4" /> {locale === "es" ? "Publicar" : "Post"}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-soft-gray/10" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label={t.members}
            value={stats?.memberCount ?? 0}
            color="bg-info/10 text-info"
          />
          <StatCard
            icon={<MessageSquare className="h-5 w-5" />}
            label={t.posts}
            value={stats?.postCount ?? 0}
            color="bg-success/10 text-success"
          />
          <StatCard
            icon={<Calendar className="h-5 w-5" />}
            label={t.events}
            value={stats?.eventCount ?? 0}
            color="bg-accent/10 text-accent"
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label={locale === "es" ? "Próximos" : "Upcoming"}
            value={stats?.upcomingEvents ?? 0}
            color="bg-purple-500/10 text-purple-600"
          />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Feed Preview */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-playfair text-xl font-semibold text-soft-black">
              {locale === "es" ? "Últimas publicaciones" : "Latest posts"}
            </h2>
            <Link href="/feed" className="flex items-center gap-1 text-sm text-primary hover:underline">
              {locale === "es" ? "Ver todas" : "View all"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => <PostCardSkeleton key={i} />)}
            </div>
          ) : latestPosts.length === 0 ? (
            <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-8 text-center">
              <Heart className="mx-auto h-8 w-8 text-soft-gray-light" />
              <p className="mt-2 text-sm text-soft-gray">
                {locale === "es" ? "Aún no hay publicaciones. ¡Sé el primero en compartir algo!" : "No posts yet. Be the first to share!"}
              </p>
              <Button onClick={() => router.push("/feed?new=true")} className="mt-4" size="sm">
                {locale === "es" ? "Crear publicación" : "Create post"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {latestPosts.map((post) => <MiniPostCard key={post.id} post={post} locale={locale} />)}
            </div>
          )}
        </div>

        {/* Upcoming Events */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-playfair text-xl font-semibold text-soft-black">
              {locale === "es" ? "Próximos eventos" : "Upcoming events"}
            </h2>
            <Link href="/calendar" className="flex items-center gap-1 text-sm text-primary hover:underline">
              {tn.calendar} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-soft-gray/10" />)}
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6 text-center">
              <Calendar className="mx-auto h-8 w-8 text-soft-gray-light" />
              <p className="mt-2 text-sm text-soft-gray">{locale === "es" ? "Sin eventos próximos" : "No upcoming events"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => <MiniEventCard key={event.id} event={event} locale={locale} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-4">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", color)}>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-bold text-soft-black">{value}</p>
      <p className="text-xs text-soft-gray">{label}</p>
    </div>
  );
}

function MiniPostCard({ post, locale }: { post: Post; locale: "es" | "en" }) {
  return (
    <Link href="/feed" className="block rounded-xl border border-soft-gray/10 bg-warm-white p-4 hover:border-soft-gray/20 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar src={post.authorPhotoURL} alt={post.authorName} size="sm" />
        <div>
          <p className="text-sm font-medium text-soft-black">{post.authorName}</p>
          <p className="text-xs text-soft-gray-light">
            {new Date(post.createdAt).toLocaleDateString(locale === "es" ? "es-CR" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-soft-black line-clamp-2">{post.content}</p>
      {post.imageURLs.length > 0 && (
        <img
          src={post.imageURLs[0]}
          alt=""
          className="mt-3 h-32 w-full rounded-lg object-cover"
        />
      )}
      <div className="mt-3 flex items-center gap-4 text-xs text-soft-gray">
        <span>❤️ {post.likeCount}</span>
        <span>💬 {post.commentCount}</span>
      </div>
    </Link>
  );
}

function MiniEventCard({ event, locale }: { event: CalendarEvent; locale: "es" | "en" }) {
  const date = new Date(event.startDate);
  const isToday = new Date().toDateString() === date.toDateString();
  const isTomorrow = new Date(Date.now() + 86400000).toDateString() === date.toDateString();
  const label = isToday ? (locale === "es" ? "Hoy" : "Today") : isTomorrow ? (locale === "es" ? "Mañana" : "Tomorrow") : date.toLocaleDateString(locale === "es" ? "es-CR" : "en-US", { weekday: "short", day: "numeric", month: "short" });

  return (
    <Link
      href="/calendar"
      className="flex items-center gap-3 rounded-xl border border-soft-gray/10 bg-warm-white p-3 hover:border-soft-gray/20 transition-colors"
    >
      <div
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: event.color }}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-soft-black truncate">{event.title}</p>
        <p className="text-xs text-soft-gray">{label}</p>
      </div>
    </Link>
  );
}

// ─── Skeleton Component ─────────────────────────────────────────────

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-soft-gray/15",
        className
      )}
      aria-hidden="true"
    />
  );
}

export function PostCardSkeleton() {
  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6">
      <Skeleton className="h-8 w-48 mb-6" />
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}

export function MemberCardSkeleton() {
  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-4 flex items-center gap-4">
      <Skeleton className="h-14 w-14 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

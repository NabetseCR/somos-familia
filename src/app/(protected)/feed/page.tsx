// ─── Feed Page ──────────────────────────────────────────────────────

"use client";

import { Suspense, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { MessageSquare, Loader2 } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useFeedStore } from "@/stores/feed-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { PostCardSkeleton } from "@/components/ui/skeleton";
import { CreatePostForm } from "@/components/feed/create-post-form";
import { PostCard } from "@/components/feed/post-card";
import { fetchDailyVerse } from "@/lib/api/bible";
import { fetchWikiArticles } from "@/lib/api/wikipedia";
import type { Post } from "@/types/feed";

const DAILY_MARKER = "📖";
const ARTICLE_MARKER = "📰";
const createdToday = new Set<string>();

function FeedContent() {
  const searchParams = useSearchParams();
  const showNewPost = searchParams.get("new") === "true";
  const service = useFirebase();
  const { user } = useAuthStore();
  const { posts, isLoading, setPosts, setLoading, addPost, removePost } = useFeedStore();
  const { showToast } = useToast();

  const familyId = user?.familyId || "mock-family-1";
  const todayKey = `${familyId}-${new Date().toISOString().split("T")[0]}`;

  useEffect(() => {
    setLoading(true);
    const unsub = service.subscribeToFeed(familyId, (feedPosts) => {
      setPosts(feedPosts);
      if (!createdToday.has(todayKey)) {
        createdToday.add(todayKey);
        createDailyPosts(feedPosts);
      }
    });
    return () => { unsub(); };
  }, [service, familyId, setPosts, setLoading]);

  const createDailyPosts = async (existingPosts: Post[]) => {
    const today = new Date().toISOString().split("T")[0];
    const hasVerse = existingPosts.some((p) => p.content.includes(DAILY_MARKER) && p.createdAt.startsWith(today));
    const hasArticles = existingPosts.some((p) => p.content.includes(ARTICLE_MARKER) && p.createdAt.startsWith(today));

    if (!hasVerse) {
      const verse = await fetchDailyVerse();
      if (verse) {
        const content = `${DAILY_MARKER} **Versículo del día**\n\n*"${verse.text}"*\n\n— ${verse.reference}`;
        try {
          const post = await service.createPost(familyId, { familyId, type: "general", content, imageFiles: [], authorName: "Somos Familia", authorId: "sistema" });
          // realtime listener handles store update; avoid double-insert
        } catch { /* ignore */ }
      }
    }

    if (!hasArticles) {
      const articles = await fetchWikiArticles("science", 2);
      const more = await fetchWikiArticles("technology", 2);
      const more2 = await fetchWikiArticles("health", 2);
      const all = [...articles, ...more, ...more2].slice(0, 6);

      for (const article of all) {
        const content = `${ARTICLE_MARKER} **${article.title}**\n\n${article.content.slice(0, 300)}...\n\n🔗 ${article.url}`;
        try {
          const post = await service.createPost(familyId, { familyId, type: "general", content, imageFiles: [], authorName: "Somos Familia", authorId: "sistema" });
          // realtime listener handles store update; avoid double-insert
        } catch { /* ignore */ }
      }
    }
  };

  const handleCreatePost = useCallback(
    async (content: string, type: "general" | "photo" | "event" | "important", files: File[]) => {
      try {
        const post = await service.createPost(familyId, { familyId, type, content, imageFiles: files });
        addPost(post);
        showToast("success", "¡Publicación creada!");
      } catch { showToast("error", "Error al crear la publicación"); }
    },
    [service, familyId, addPost, showToast]
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      try { await service.deletePost(familyId, postId); removePost(postId); showToast("success", "Publicación eliminada"); }
      catch { showToast("error", "Error al eliminar"); }
    },
    [service, familyId, removePost, showToast]
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Feed Familiar" description="Compartí momentos con tu familia" />

      <CreatePostForm onSubmit={handleCreatePost} defaultOpen={showNewPost} />

      {isLoading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <PostCardSkeleton key={i} />)}</div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-8 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-soft-gray-light" />
          <p className="mt-2 text-sm text-soft-gray">No hay publicaciones aún. ¡Compartí el primer momento!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} familyId={familyId} currentUserId={user?.id ?? ""} onDelete={handleDeletePost} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-soft-gray/10" />)}</div>}>
      <FeedContent />
    </Suspense>
  );
}

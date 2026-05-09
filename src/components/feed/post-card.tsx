// ─── PostCard Component ─────────────────────────────────────────────

"use client";

import { useState, useEffect, useCallback } from "react";
import { Heart, MessageCircle, Trash2, Send, Loader2, ExternalLink } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/lib/services/context";
import { useFeedStore } from "@/stores/feed-store";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { cn } from "@/lib/utils";
import type { Post, Comment } from "@/types/feed";
import React from "react";

function renderContent(text: string): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  const matches: string[] = text.match(urlRegex) || [];
  return parts.map((part, i) => {
    if (matches.includes(part)) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-0.5">
          {part} <ExternalLink className="h-3 w-3" />
        </a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

const typeBadge: Record<string, { label: string; variant: "success" | "info" | "warning" | "danger" | "purple" | "default" }> = {
  general: { label: "General", variant: "default" },
  photo: { label: "Foto", variant: "info" },
  event: { label: "Evento", variant: "success" },
  important: { label: "Importante", variant: "danger" },
};

interface PostCardProps {
  post: Post;
  familyId: string;
  currentUserId: string;
  onDelete: (postId: string) => void;
}

export function PostCard({ post, familyId, currentUserId, onDelete }: PostCardProps) {
  const service = useFirebase();
  const { showToast } = useToast();
  const { user } = useAuthStore();
  const {
    comments,
    commentsLoading,
    optimisticToggleLike,
    rollbackLike,
    setComments,
    addComment,
    removeComment,
    setCommentsLoading,
  } = useFeedStore();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const isOwner = currentUserId === post.authorId;

  const handleLike = async () => {
    const wasLiked = post.hasLiked;
    optimisticToggleLike(post.id, currentUserId);
    try {
      await service.toggleLike(familyId, post.id, currentUserId);
    } catch {
      rollbackLike(post.id, wasLiked);
      showToast("error", "Error al reaccionar");
    }
  };

  const handleShowComments = async () => {
    const newState = !showComments;
    setShowComments(newState);
    if (newState && !comments[post.id]) {
      setCommentsLoading(post.id, true);
      try {
        const c = await service.getComments(familyId, post.id);
        setComments(post.id, c);
      } catch {
        showToast("error", "Error al cargar comentarios");
        setCommentsLoading(post.id, false);
      }
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setIsSubmittingComment(true);
    try {
      const comment = await service.addComment(familyId, post.id, {
        familyId,
        postId: post.id,
        content: commentText.trim(),
      });
      addComment(post.id, comment);
      setCommentText("");
    } catch {
      showToast("error", "Error al comentar");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await service.deleteComment(familyId, post.id, commentId);
      removeComment(post.id, commentId);
    } catch {
      showToast("error", "Error al eliminar comentario");
    }
  };

  const badge = typeBadge[post.type] ?? typeBadge.general;

  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <Avatar src={post.authorPhotoURL} alt={post.authorName} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-soft-black truncate">
              {post.authorName}
            </p>
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </div>
          <p className="text-xs text-soft-gray-light">
            {new Date(post.createdAt).toLocaleDateString("es-CR", {
              day: "numeric",
              month: "long",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        {isOwner && (
          <button
            onClick={() => onDelete(post.id)}
            className="rounded-lg p-1.5 text-soft-gray-light hover:bg-soft-gray/5 hover:text-danger"
            aria-label="Eliminar publicación"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-sm text-soft-black whitespace-pre-wrap">{renderContent(post.content)}</p>
      </div>

      {/* Images */}
      {post.imageURLs.length > 0 && (
        <div className={cn(
          "grid gap-1 px-4 pb-4",
          post.imageURLs.length === 1 ? "grid-cols-1" : "grid-cols-2"
        )}>
          {post.imageURLs.map((url, i) => (
            <img
              key={i}
              src={url}
              alt=""
              className="w-full rounded-lg object-cover max-h-96"
            />
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 border-t border-soft-gray/10 px-4 py-2">
        <button
          onClick={handleLike}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
            post.hasLiked
              ? "text-danger bg-danger/5"
              : "text-soft-gray hover:bg-soft-gray/5"
          )}
        >
          <Heart className={cn("h-4 w-4", post.hasLiked && "fill-current")} />
          <span>{post.likeCount || "Me gusta"}</span>
        </button>
        <button
          onClick={handleShowComments}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
            showComments ? "text-primary bg-primary/5" : "text-soft-gray hover:bg-soft-gray/5"
          )}
        >
          <MessageCircle className="h-4 w-4" />
          <span>{post.commentCount || "Comentar"}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="border-t border-soft-gray/10 bg-soft-gray/[0.02] px-4 py-3 space-y-3">
          {/* Comment Input */}
          <div className="flex items-center gap-2">
            <Avatar src={user?.photoURL} alt={user?.displayName ?? "User"} size="sm" />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escribí un comentario..."
              className="flex-1 rounded-lg border border-soft-gray/10 bg-warm-white px-3 py-1.5 text-sm outline-none focus:border-primary/50"
              onKeyDown={(e) => { if (e.key === "Enter") handleAddComment(); }}
            />
            <button
              onClick={handleAddComment}
              disabled={isSubmittingComment || !commentText.trim()}
              className="rounded-lg p-1.5 text-primary hover:bg-primary/5 disabled:opacity-30"
            >
              {isSubmittingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>

          {/* Comment List */}
          {commentsLoading[post.id] ? (
            <div className="flex items-center justify-center py-3">
              <Loader2 className="h-5 w-5 animate-spin text-soft-gray-light" />
            </div>
          ) : (comments[post.id] || []).length === 0 ? (
            <p className="text-center text-xs text-soft-gray-light py-2">
              Sin comentarios aún
            </p>
          ) : (
            <div className="space-y-2">
              {(comments[post.id] || []).map((comment) => (
                <div key={comment.id} className="flex items-start gap-2 group">
                  <Avatar src={comment.authorPhotoURL} alt={comment.authorName} size="sm" />
                  <div className="flex-1 min-w-0 rounded-lg bg-warm-white px-3 py-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-soft-black">{comment.authorName}</p>
                      {(comment.authorId === currentUserId || isOwner) && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="opacity-0 group-hover:opacity-100 text-soft-gray-light hover:text-danger transition-opacity"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-soft-black">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

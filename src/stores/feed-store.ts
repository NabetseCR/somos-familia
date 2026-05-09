// ─── Feed Store (Zustand, session-only) ─────────────────────────────
// Manages feed posts with optimistic updates and real-time subscription.

"use client";

import { create } from "zustand";
import type { Post, Comment } from "@/types/feed";

export interface FeedState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  comments: Record<string, Comment[]>;
  commentsLoading: Record<string, boolean>;

  setPosts: (posts: Post[]) => void;
  addPost: (post: Post) => void;
  removePost: (postId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  optimisticToggleLike: (postId: string, userId: string) => void;
  rollbackLike: (postId: string, wasLiked: boolean) => void;

  setComments: (postId: string, comments: Comment[]) => void;
  addComment: (postId: string, comment: Comment) => void;
  removeComment: (postId: string, commentId: string) => void;
  setCommentsLoading: (postId: string, loading: boolean) => void;
}

export const useFeedStore = create<FeedState>()((set) => ({
  posts: [],
  isLoading: true,
  error: null,
  comments: {},
  commentsLoading: {},

  setPosts: (posts) => set({ posts, isLoading: false, error: null }),

  addPost: (post) =>
    set((state) => ({ posts: [post, ...state.posts] })),

  removePost: (postId) =>
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== postId),
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),

  optimisticToggleLike: (postId, userId) =>
    set((state) => ({
      posts: state.posts.map((p) => {
        if (p.id !== postId) return p;
        const wasLiked = p.hasLiked;
        return {
          ...p,
          hasLiked: !wasLiked,
          likeCount: wasLiked ? p.likeCount - 1 : p.likeCount + 1,
        };
      }),
    })),

  rollbackLike: (postId, wasLiked) =>
    set((state) => ({
      posts: state.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          hasLiked: wasLiked,
          likeCount: wasLiked ? p.likeCount : p.likeCount - 1,
        };
      }),
    })),

  setComments: (postId, comments) =>
    set((state) => ({
      comments: { ...state.comments, [postId]: comments },
      commentsLoading: { ...state.commentsLoading, [postId]: false },
    })),

  addComment: (postId, comment) =>
    set((state) => ({
      comments: {
        ...state.comments,
        [postId]: [...(state.comments[postId] || []), comment],
      },
      posts: state.posts.map((p) =>
        p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
      ),
    })),

  removeComment: (postId, commentId) =>
    set((state) => ({
      comments: {
        ...state.comments,
        [postId]: (state.comments[postId] || []).filter((c) => c.id !== commentId),
      },
      posts: state.posts.map((p) =>
        p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p
      ),
    })),

  setCommentsLoading: (postId, loading) =>
    set((state) => ({
      commentsLoading: { ...state.commentsLoading, [postId]: loading },
    })),
}));

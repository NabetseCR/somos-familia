// ─── Feed Types ──────────────────────────────────────────────────────

export type PostType = "general" | "photo" | "event" | "important";

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  type: PostType;
  content: string;
  imageURLs: string[];
  likeCount: number;
  commentCount: number;
  hasLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  content: string;
  createdAt: string;
}

export interface CreatePostInput {
  familyId: string;
  type: PostType;
  content: string;
  imageFiles: File[];
  authorName?: string;
  authorId?: string;
}

export interface CreateCommentInput {
  familyId: string;
  postId: string;
  content: string;
}

// ─── CreatePostForm Component ───────────────────────────────────────

"use client";

import { useState, useCallback } from "react";
import {
  Image,
  Send,
  ChevronDown,
  Megaphone,
  Camera,
  CalendarDays,
  MessageSquare,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";
import { createPostSchema } from "@/lib/validators/feed";
import type { PostType } from "@/types/feed";

const typeOptions: { value: PostType; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "general", label: "General", icon: <MessageSquare className="h-4 w-4" />, color: "bg-soft-gray/10 text-soft-gray" },
  { value: "photo", label: "Foto", icon: <Camera className="h-4 w-4" />, color: "bg-info/10 text-info" },
  { value: "event", label: "Evento", icon: <CalendarDays className="h-4 w-4" />, color: "bg-success/10 text-success" },
  { value: "important", label: "Importante", icon: <Megaphone className="h-4 w-4" />, color: "bg-danger/10 text-danger" },
];

interface CreatePostFormProps {
  onSubmit: (content: string, type: PostType, files: File[]) => Promise<void>;
  defaultOpen?: boolean;
}

export function CreatePostForm({ onSubmit, defaultOpen = false }: CreatePostFormProps) {
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [content, setContent] = useState("");
  const [type, setType] = useState<PostType>("general");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  const selectedType = typeOptions.find((t) => t.value === type)!;

  const handleFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;
    const arr = Array.from(newFiles).slice(0, 4);
    setFiles(arr);
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  }, []);

  const handleRemoveFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    setError(null);
    const result = createPostSchema.safeParse({ content, type });
    if (!result.success) {
      setError(result.error.errors[0]?.message || "Error de validación");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(content, type, files);
      setContent("");
      setType("general");
      setFiles([]);
      setPreviews([]);
      setIsOpen(false);
    } catch {
      setError("Error al publicar");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        id="create-post-btn"
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-soft-gray/10 bg-warm-white p-4 text-left hover:border-soft-gray/20 transition-colors"
      >
        <Avatar src={user?.photoURL} alt={user?.displayName ?? "User"} size="md" />
        <span className="text-sm text-soft-gray">
          ¿Qué está pasando en la familia, {user?.displayName?.split(" ")[0]}?
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Image className="h-5 w-5 text-soft-gray-light" />
        </div>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-4 space-y-4">
      <div className="flex items-center gap-3">
        <Avatar src={user?.photoURL} alt={user?.displayName ?? "User"} size="md" />
        <div className="flex-1">
          <p className="text-sm font-medium text-soft-black">{user?.displayName}</p>
          <div className="relative inline-block">
            <button
              onClick={() => setShowTypeMenu(!showTypeMenu)}
              className={cn(
                "mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
                selectedType.color
              )}
            >
              {selectedType.icon}
              {selectedType.label}
              <ChevronDown className="h-3 w-3" />
            </button>
            {showTypeMenu && (
              <div className="absolute left-0 top-full z-10 mt-1 rounded-lg border border-soft-gray/10 bg-warm-white p-1 shadow-lg">
                {typeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setType(opt.value); setShowTypeMenu(false); }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium whitespace-nowrap hover:bg-soft-gray/5",
                      type === opt.value && opt.color
                    )}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-soft-gray-light hover:text-soft-black">
          <X className="h-5 w-5" />
        </button>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Compartí algo con tu familia..."
        className="w-full resize-none rounded-lg border-0 bg-transparent text-sm text-soft-black placeholder:text-soft-gray-light focus:outline-none min-h-[80px]"
        rows={3}
        autoFocus
      />

      {previews.length > 0 && (
        <div className="flex gap-2">
          {previews.map((url, i) => (
            <div key={i} className="relative">
              <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
              <button
                onClick={() => handleRemoveFile(i)}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-danger p-0.5 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-danger">{error}</p>}

      <div className="flex items-center justify-between border-t border-soft-gray/10 pt-3">
        <label className="cursor-pointer rounded-lg p-2 text-soft-gray-light hover:bg-soft-gray/5 hover:text-soft-gray transition-colors">
          <Image className="h-5 w-5" />
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
        <Button onClick={handleSubmit} disabled={isSubmitting || !content.trim()} size="sm">
          <Send className="mr-1.5 h-4 w-4" />
          Publicar
        </Button>
      </div>
    </div>
  );
}

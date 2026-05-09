// ─── ImageUpload Component ──────────────────────────────────────────

"use client";

import { useState, useCallback } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFirebase } from "@/lib/services/context";

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  className?: string;
  path?: string;
}

export function ImageUpload({ value, onChange, className, path = "uploads" }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value);
  const service = useFirebase();

  const handleFile = useCallback(
    async (file: File) => {
      setIsUploading(true);
      try {
        const url = await service.uploadFile(file, path);
        setPreview(url);
        onChange(url);
      } catch {
        // silently fail — parent handles error
      } finally {
        setIsUploading(false);
      }
    },
    [service, path, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    setPreview(null);
    onChange(null);
  };

  if (preview) {
    return (
      <div className={cn("relative inline-block", className)}>
        <img
          src={preview}
          alt="Uploaded"
          className="h-32 w-32 rounded-xl object-cover"
        />
        <button
          onClick={handleRemove}
          className="absolute -right-2 -top-2 rounded-full bg-danger p-1 text-white shadow"
          aria-label="Eliminar imagen"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <label
      className={cn(
        "flex h-32 w-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-soft-gray/30 bg-soft-gray/5 text-soft-gray-light transition-colors hover:border-primary/50 hover:text-primary",
        isUploading && "animate-pulse pointer-events-none",
        className
      )}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <Upload size={24} />
      <span className="text-xs font-medium">
        {isUploading ? "Subiendo..." : "Subir foto"}
      </span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        disabled={isUploading}
      />
    </label>
  );
}

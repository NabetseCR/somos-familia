// ─── CreateEventDialog Component ────────────────────────────────────

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { createEventSchema, type CreateEventFormInput } from "@/lib/validators/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types/calendar";

const typeOptions: { value: EventType; label: string; color: string }[] = [
  { value: "birthday", label: "Cumpleaños", color: "bg-pink-500" },
  { value: "meeting", label: "Reunión", color: "bg-blue-500" },
  { value: "school", label: "Escuela", color: "bg-yellow-500" },
  { value: "family", label: "Familia", color: "bg-green-500" },
  { value: "reminder", label: "Recordatorio", color: "bg-purple-500" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string; startDate: string; endDate: string; type: EventType }) => Promise<void>;
}

export function CreateEventDialog({ open, onClose, onSubmit }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<CreateEventFormInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      type: "family",
      description: "",
    },
  });

  const selectedType = watch("type");

  const handleFormSubmit = async (data: CreateEventFormInput) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data as { title: string; description: string; startDate: string; endDate: string; type: EventType });
      reset();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl bg-warm-white p-6 shadow-xl animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-playfair text-xl font-bold text-soft-black">Nuevo Evento</h2>
          <button onClick={onClose} className="text-soft-gray-light hover:text-soft-black">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Título</label>
            <input
              type="text"
              {...register("title")}
              className={cn(
                "w-full rounded-lg border bg-warm-white px-3 py-2.5 text-sm outline-none",
                errors.title ? "border-danger" : "border-soft-gray/20 focus:border-primary"
              )}
              placeholder="ej. Cena familiar"
            />
            {errors.title && <p className="mt-1 text-xs text-danger">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Descripción</label>
            <textarea
              {...register("description")}
              className="w-full rounded-lg border border-soft-gray/20 bg-warm-white px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
              rows={2}
              placeholder="Detalles del evento..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">Inicio</label>
              <input
                type="datetime-local"
                {...register("startDate")}
                className={cn(
                  "w-full rounded-lg border bg-warm-white px-3 py-2.5 text-sm outline-none",
                  errors.startDate ? "border-danger" : "border-soft-gray/20 focus:border-primary"
                )}
              />
              {errors.startDate && <p className="mt-1 text-xs text-danger">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-soft-black mb-1.5">Fin</label>
              <input
                type="datetime-local"
                {...register("endDate")}
                className={cn(
                  "w-full rounded-lg border bg-warm-white px-3 py-2.5 text-sm outline-none",
                  errors.endDate ? "border-danger" : "border-soft-gray/20 focus:border-primary"
                )}
              />
              {errors.endDate && <p className="mt-1 text-xs text-danger">{errors.endDate.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Tipo</label>
            <div className="flex flex-wrap gap-2">
              {typeOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("type", opt.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    selectedType === opt.value
                      ? "bg-primary text-white"
                      : "bg-soft-gray/10 text-soft-gray hover:bg-soft-gray/20"
                  )}
                >
                  <span className={cn("h-2 w-2 rounded-full", opt.color)} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Cancelar</Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Creando..." : "Crear Evento"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

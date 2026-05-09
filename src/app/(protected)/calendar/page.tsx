// ─── Calendar Page ──────────────────────────────────────────────────

"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, ChevronLeft, ChevronRight, Calendar as CalIcon } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useCalendarStore } from "@/stores/calendar-store";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { CalendarSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { CreateEventDialog } from "@/components/calendar/create-event-dialog";
import { cn } from "@/lib/utils";
import type { CalendarEvent, EventType } from "@/types/calendar";

const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export default function CalendarPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const { events, isLoading, setEvents, setLoading, setError, addEvent } = useCalendarStore();
  const { showToast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [viewDate, setViewDate] = useState(new Date());

  const familyId = user?.familyId || "mock-family-1";

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const evts = await service.getEvents(familyId);
        setEvents(evts);
      } catch {
        setError("Error al cargar eventos");
      }
    }
    load();
  }, [service, familyId, setEvents, setLoading, setError]);

  const handleCreateEvent = useCallback(
    async (data: { title: string; description: string; startDate: string; endDate: string; type: EventType }) => {
      try {
        const event = await service.createEvent(familyId, {
          familyId,
          ...data,
        });
        addEvent(event);
        showToast("success", "Evento creado");
      } catch {
        showToast("error", "Error al crear evento");
      }
    },
    [service, familyId, addEvent, showToast]
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toDateString();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const getEventsForDay = (day: number) =>
    events.filter((e) => {
      const d = new Date(e.startDate);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendario Familiar"
        description="Eventos, cumpleaños y recordatorios de la familia"
        actions={
          <Button onClick={() => setShowCreateDialog(true)} size="sm">
            <Plus className="mr-1.5 h-4 w-4" /> Nuevo Evento
          </Button>
        }
      />

      {isLoading ? (
        <CalendarSkeleton />
      ) : (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white overflow-hidden">
          {/* Month Navigation */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-soft-gray/10">
            <button onClick={prevMonth} className="rounded-lg p-1.5 hover:bg-soft-gray/5">
              <ChevronLeft className="h-5 w-5 text-soft-gray" />
            </button>
            <h2 className="font-playfair text-lg font-semibold text-soft-black">
              {MONTHS[month]} {year}
            </h2>
            <button onClick={nextMonth} className="rounded-lg p-1.5 hover:bg-soft-gray/5">
              <ChevronRight className="h-5 w-5 text-soft-gray" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-soft-gray/10">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2 text-center text-xs font-medium text-soft-gray">
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square border border-soft-gray/5" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = new Date(year, month, day).toDateString();
              const isToday = dateStr === today;
              const dayEvents = getEventsForDay(day);

              return (
                <div
                  key={day}
                  className="aspect-square border border-soft-gray/5 p-1 hover:bg-soft-gray/[0.02] cursor-pointer"
                  onClick={() => dayEvents.length > 0 && setSelectedEvent(dayEvents[0])}
                >
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                      isToday && "bg-primary text-white"
                    )}
                  >
                    {day}
                  </span>
                  <div className="mt-0.5 space-y-0.5">
                    {dayEvents.slice(0, 2).map((evt) => (
                      <div
                        key={evt.id}
                        className="rounded px-1 py-0.5 text-[10px] font-medium truncate text-white"
                        style={{ backgroundColor: evt.color }}
                        onClick={(e) => { e.stopPropagation(); setSelectedEvent(evt); }}
                      >
                        {evt.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <p className="text-[10px] text-soft-gray-light">+{dayEvents.length - 2} más</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Events List */}
      {!isLoading && events.length > 0 && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6">
          <h3 className="font-playfair text-lg font-semibold text-soft-black mb-4">Próximos eventos</h3>
          <div className="space-y-3">
            {events
              .filter((e) => new Date(e.startDate) >= new Date())
              .slice(0, 10)
              .map((event) => (
                <div
                  key={event.id}
                  className="flex items-center gap-3 rounded-lg p-3 hover:bg-soft-gray/[0.02] cursor-pointer"
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: event.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-soft-black truncate">{event.title}</p>
                    <p className="text-xs text-soft-gray">
                      {new Date(event.startDate).toLocaleDateString("es-CR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                      {event.description && ` — ${event.description}`}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {events.length === 0 && !isLoading && (
        <EmptyState
          icon={<CalIcon className="h-12 w-12" />}
          title="Sin eventos"
          description="Agregá cumpleaños, reuniones y recordatorios familiares"
          action={{ label: "Crear evento", onClick: () => setShowCreateDialog(true) }}
        />
      )}

      <CreateEventDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSubmit={handleCreateEvent}
      />

      {selectedEvent && (
        <EventDetailDialog
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

function EventDetailDialog({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const typeLabels: Record<string, string> = {
    birthday: "Cumpleaños",
    meeting: "Reunión",
    school: "Escuela",
    family: "Familia",
    reminder: "Recordatorio",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-2xl bg-warm-white p-6 shadow-xl animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="h-4 w-4 rounded-full" style={{ backgroundColor: event.color }} />
          <span className="text-xs font-medium text-soft-gray">{typeLabels[event.type] || event.type}</span>
        </div>
        <h2 className="font-playfair text-xl font-bold text-soft-black">{event.title}</h2>
        {event.description && (
          <p className="mt-2 text-sm text-soft-gray">{event.description}</p>
        )}
        <div className="mt-4 space-y-1 text-sm text-soft-gray">
          <p>Inicio: {new Date(event.startDate).toLocaleString("es-CR")}</p>
          <p>Fin: {new Date(event.endDate).toLocaleString("es-CR")}</p>
        </div>
        <Button className="mt-6 w-full" variant="ghost" onClick={onClose}>Cerrar</Button>
      </div>
    </div>
  );
}

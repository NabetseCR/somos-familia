// ─── Emergency Contacts Page ────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Phone, Plus, Trash2, Star } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { EmergencyContact } from "@/types/emergency";

export default function ContactosPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", relationship: "", isPriority: false, notes: "" });

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    service.getEmergencyContacts(familyId).then(setContacts).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.name || !form.phone || !form.relationship) return;
    try {
      const contact = await service.createEmergencyContact(familyId, form);
      setContacts((prev) => [...prev, contact]);
      setForm({ name: "", phone: "", relationship: "", isPriority: false, notes: "" });
      setShowForm(false);
      showToast("success", "Contacto agregado");
    } catch { showToast("error", "Error"); }
  };

  const handleDelete = async (id: string) => {
    try {
      await service.deleteEmergencyContact(familyId, id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      showToast("success", "Contacto eliminado");
    } catch { showToast("error", "Error"); }
  };

  const priority = contacts.filter((c) => c.isPriority);
  const others = contacts.filter((c) => !c.isPriority);

  if (isLoading) return <div className="text-center py-20"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Emergencia</button>

      <PageHeader title="Contactos de Emergencia" description="Personas y servicios a contactar en caso de emergencia" actions={<Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1.5 h-4 w-4" /> Nuevo contacto</Button>} />

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del contacto" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Teléfono" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
            <input type="text" value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} placeholder="Relación (ej: Médico)" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          </div>
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notas (opcional)" rows={2} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm resize-none" />
          <label className="flex items-center gap-2 text-sm text-soft-gray cursor-pointer">
            <input type="checkbox" checked={form.isPriority} onChange={(e) => setForm({ ...form, isPriority: e.target.checked })} className="rounded border-soft-gray/30" />
            Contacto prioritario
          </label>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Guardar contacto</Button></div>
        </div>
      )}

      {contacts.length === 0 ? (
        <div className="text-center py-16"><Phone className="mx-auto h-12 w-12 text-soft-gray-light" /><p className="mt-4 text-soft-gray">Sin contactos de emergencia. Agregá los más importantes para tu familia.</p></div>
      ) : (
        <div className="space-y-6">
          {priority.length > 0 && (
            <div>
              <h3 className="font-playfair text-sm font-semibold text-danger mb-2 flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-danger" /> Prioritarios</h3>
              <div className="space-y-2">
                {priority.map((c) => (
                  <div key={c.id} className={cn("flex items-center gap-4 rounded-xl border border-danger/10 bg-danger/[0.02] p-4 group")}>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-danger/10 text-danger"><Phone className="h-5 w-5" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><p className="text-sm font-semibold text-soft-black">{c.name}</p><Star className="h-3 w-3 fill-danger text-danger" /></div>
                      <p className="text-xs text-soft-gray">{c.phone} — {c.relationship}</p>
                      {c.notes && <p className="text-xs text-soft-gray-light mt-0.5">{c.notes}</p>}
                    </div>
                    <button onClick={() => handleDelete(c.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {others.length > 0 && (
            <div>
              <h3 className="font-playfair text-sm font-semibold text-soft-gray mb-2">Otros contactos</h3>
              <div className="space-y-2">
                {others.map((c) => (
                  <div key={c.id} className="flex items-center gap-4 rounded-xl border border-soft-gray/10 bg-warm-white p-4 group">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft-gray/5 text-soft-gray"><Phone className="h-5 w-5" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-soft-black">{c.name}</p>
                      <p className="text-xs text-soft-gray">{c.phone} — {c.relationship}</p>
                      {c.notes && <p className="text-xs text-soft-gray-light mt-0.5">{c.notes}</p>}
                    </div>
                    <button onClick={() => handleDelete(c.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

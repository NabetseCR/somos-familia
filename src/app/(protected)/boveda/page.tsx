// ─── Vault Page ─────────────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { Lock, Plus, Eye, EyeOff, Copy, Trash2, Globe, UserRound, ExternalLink, Check } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VaultEntry, VaultVisibility } from "@/types/vault";
import { VAULT_VISIBILITY_LABELS } from "@/types/vault";

export default function BovedaPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", username: "", password: "", url: "", notes: "", visibility: "shared" as VaultVisibility });
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    service.getVaultEntries(familyId).then(setEntries).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.title || !form.password) return;
    try {
      const entry = await service.createVaultEntry(familyId, form);
      setEntries((prev) => [...prev, entry]);
      setForm({ title: "", username: "", password: "", url: "", notes: "", visibility: "shared" });
      setShowForm(false);
      showToast("success", "Entrada agregada a la bóveda");
    } catch { showToast("error", "Error"); }
  };

  const handleDelete = async (id: string) => {
    try {
      await service.deleteVaultEntry(familyId, id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      showToast("success", "Entrada eliminada");
    } catch { showToast("error", "Error"); }
  };

  const togglePassword = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch { /* clipboard not available */ }
  };

  const shared = entries.filter((e) => e.visibility === "shared");
  const privates = entries.filter((e) => e.visibility === "private");

  if (isLoading) return <div className="text-center py-20"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader
        title="Bóveda de Contraseñas"
        description="Almacená y compartí contraseñas de forma segura con la familia"
        actions={<Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1.5 h-4 w-4" /> Nueva entrada</Button>}
      />

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título (ej: Netflix, WiFi, Banco...)" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Usuario / email" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
            <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Contraseña" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          </div>
          <input type="text" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="URL (opcional)" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notas (opcional)" rows={2} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm resize-none" />
          <div className="flex gap-2">
            {(["shared", "private"] as VaultVisibility[]).map((v) => (
              <button key={v} type="button" onClick={() => setForm({ ...form, visibility: v })} className={cn("flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors", form.visibility === v ? (v === "shared" ? "bg-success/15 text-success" : "bg-accent/15 text-accent-dark") : "bg-soft-gray/5 text-soft-gray")}>
                {v === "shared" ? <Globe className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}
                {VAULT_VISIBILITY_LABELS[v]}
              </button>
            ))}
          </div>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Guardar</Button></div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="text-center py-16"><Lock className="mx-auto h-12 w-12 text-soft-gray-light" /><p className="mt-4 text-soft-gray">La bóveda está vacía. Agregá la primera contraseña familiar.</p></div>
      ) : (
        <div className="space-y-8">
          {shared.length > 0 && (
            <div>
              <h3 className="font-playfair text-sm font-semibold text-soft-gray mb-3 flex items-center gap-2"><Globe className="h-3.5 w-3.5" /> Compartido ({shared.length})</h3>
              <div className="space-y-2">{shared.map((e) => <VaultCard key={e.id} entry={e} visible={!!visiblePasswords[e.id]} onToggle={() => togglePassword(e.id)} onCopy={handleCopy} copied={copied} onDelete={handleDelete} />)}</div>
            </div>
          )}
          {privates.length > 0 && (
            <div>
              <h3 className="font-playfair text-sm font-semibold text-soft-gray mb-3 flex items-center gap-2"><UserRound className="h-3.5 w-3.5" /> Privado ({privates.length})</h3>
              <div className="space-y-2">{privates.map((e) => <VaultCard key={e.id} entry={e} visible={!!visiblePasswords[e.id]} onToggle={() => togglePassword(e.id)} onCopy={handleCopy} copied={copied} onDelete={handleDelete} />)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function VaultCard({ entry, visible, onToggle, onCopy, copied, onDelete }: {
  entry: VaultEntry;
  visible: boolean;
  onToggle: () => void;
  onCopy: (text: string, id: string) => void;
  copied: string | null;
  onDelete: (id: string) => void;
}) {
  const isPrivate = entry.visibility === "private";

  return (
    <div className={cn("rounded-xl border p-4 group", isPrivate ? "border-accent/15 bg-accent/[0.02]" : "border-soft-gray/10 bg-warm-white")}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-soft-black text-sm">{entry.title}</h4>
            <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", isPrivate ? "bg-accent/10 text-accent-dark" : "bg-success/10 text-success")}>
              {isPrivate ? "Privado" : "Compartido"}
            </span>
          </div>

          {entry.username && (
            <div className="flex items-center gap-2 text-xs text-soft-gray mt-1">
              <span className="text-soft-gray-light">Usuario:</span>
              <span className="font-mono text-soft-black">{entry.username}</span>
              <button onClick={() => onCopy(entry.username, `user-${entry.id}`)} className="text-soft-gray-light hover:text-primary" title="Copiar usuario">
                {copied === `user-${entry.id}` ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-soft-gray mt-1">
            <span className="text-soft-gray-light">Contraseña:</span>
            <span className="font-mono text-soft-black">{visible ? entry.password : "••••••••••••"}</span>
            <button onClick={onToggle} className="text-soft-gray-light hover:text-primary" title={visible ? "Ocultar" : "Mostrar"}>
              {visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            </button>
            <button onClick={() => onCopy(entry.password, `pass-${entry.id}`)} className="text-soft-gray-light hover:text-primary" title="Copiar contraseña">
              {copied === `pass-${entry.id}` ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>

          {(entry.url || entry.notes) && (
            <div className="mt-2 space-y-0.5">
              {entry.url && (
                <div className="flex items-center gap-1.5 text-xs">
                  <ExternalLink className="h-3 w-3 text-soft-gray-light" />
                  <a href={entry.url.startsWith("http") ? entry.url : `https://${entry.url}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate" onClick={(e) => e.stopPropagation()}>{entry.url}</a>
                </div>
              )}
              {entry.notes && <p className="text-xs text-soft-gray-light pl-4">{entry.notes}</p>}
            </div>
          )}

          <p className="mt-2 text-[10px] text-soft-gray-light">
            Creado por {entry.createdByName}
          </p>
        </div>

        <button onClick={() => onDelete(entry.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

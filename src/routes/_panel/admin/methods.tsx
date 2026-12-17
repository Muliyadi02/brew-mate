import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { linesToList, newId, updateDb, useDb } from "@/lib/store";
import type { BrewMethod } from "@/lib/types";

export const Route = createFileRoute("/_panel/admin/methods")({
  head: () => pageHead("Kelola Metode Seduh", "Tambah, ubah, dan hapus metode penyeduhan kopi."),
  component: AdminMethods,
});

type Form = { id: string | null; name: string; description: string; equipment: string };

function AdminMethods() {
  const db = useDb();
  const [form, setForm] = useState<Form | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BrewMethod | null>(null);
  const countFor = (id: string) => db.recipes.filter((r) => r.methodId === id).length;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const equipment = linesToList(form.equipment);
    if (!form.name.trim()) return void toast.error("Nama metode wajib diisi.");
    if (equipment.length === 0) return void toast.error("Tulis minimal satu peralatan.");
    const method: BrewMethod = {
      id: form.id ?? newId("m"),
      name: form.name.trim(),
      description: form.description.trim(),
      equipment,
    };
    updateDb((d) => ({
      ...d,
      methods: form.id ? d.methods.map((m) => (m.id === form.id ? method : m)) : [...d.methods, method],
    }));
    toast.success(form.id ? "Metode berhasil diperbarui." : "Metode baru berhasil ditambahkan.");
    setForm(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Kelola Metode Seduh"
        description="Atur metode penyeduhan beserta deskripsi dan peralatannya."
        actions={
          <Button onClick={() => setForm({ id: null, name: "", description: "", equipment: "" })}>
            <Plus className="h-4 w-4" aria-hidden /> Tambah metode
          </Button>
        }
      />

      {db.methods.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Belum ada metode seduh.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {db.methods.map((m) => (
          <Card key={m.id} className="animate-fade-up">
            <CardContent className="p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-semibold">{m.name}</h2>
                  <p className="text-xs text-muted-foreground">{countFor(m.id)} resep</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${m.name}`}
                    onClick={() =>
                      setForm({ id: m.id, name: m.name, description: m.description, equipment: m.equipment.join("\n") })
                    }
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Hapus ${m.name}`} onClick={() => setDeleteTarget(m)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{m.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {m.equipment.map((e) => (
                  <li key={e}>
                    <Badge variant="secondary">{e}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit metode" : "Tambah metode"}</DialogTitle>
            <DialogDescription>Metode akan muncul di Brewing Guide dan kalkulator.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="m-name">Nama metode</Label>
                <Input id="m-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-desc">Deskripsi</Label>
                <Textarea
                  id="m-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-equip">Peralatan (satu per baris)</Label>
                <Textarea
                  id="m-equip"
                  rows={5}
                  value={form.equipment}
                  onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>
                  Batal
                </Button>
                <Button type="submit">{form.id ? "Simpan perubahan" : "Simpan metode"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus metode "${deleteTarget?.name ?? ""}"?`}
        description={`${deleteTarget ? countFor(deleteTarget.id) : 0} resep dengan metode ini juga akan ikut terhapus.`}
        onConfirm={() => {
          const id = deleteTarget?.id;
          updateDb((d) => {
            const removed = new Set(d.recipes.filter((r) => r.methodId === id).map((r) => r.id));
            return {
              ...d,
              methods: d.methods.filter((m) => m.id !== id),
              recipes: d.recipes.filter((r) => r.methodId !== id),
              favorites: d.favorites.filter((f) => !removed.has(f.recipeId)),
            };
          });
          setDeleteTarget(null);
          toast.success("Metode dihapus.");
        }}
      />
    </div>
  );
}

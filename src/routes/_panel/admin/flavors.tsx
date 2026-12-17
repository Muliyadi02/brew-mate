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
import type { FlavorCategory } from "@/lib/types";

export const Route = createFileRoute("/_panel/admin/flavors")({
  head: () => pageHead("Kelola Flavor Wheel", "Tambah, ubah, dan hapus kategori Coffee Flavor Wheel."),
  component: AdminFlavors,
});

type Form = { id: string | null; name: string; color: string; description: string; examples: string };

function AdminFlavors() {
  const db = useDb();
  const [form, setForm] = useState<Form | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FlavorCategory | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const examples = linesToList(form.examples);
    if (!form.name.trim()) return void toast.error("Nama kategori wajib diisi.");
    if (!form.description.trim()) return void toast.error("Deskripsi wajib diisi.");
    if (examples.length === 0) return void toast.error("Tulis minimal satu contoh karakter rasa.");
    const flavor: FlavorCategory = {
      id: form.id ?? newId("f"),
      name: form.name.trim(),
      color: form.color,
      description: form.description.trim(),
      examples,
    };
    updateDb((d) => ({
      ...d,
      flavors: form.id ? d.flavors.map((f) => (f.id === form.id ? flavor : f)) : [...d.flavors, flavor],
    }));
    toast.success(form.id ? "Kategori berhasil diperbarui." : "Kategori baru berhasil ditambahkan.");
    setForm(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Kelola Kategori Flavor Wheel"
        description="Atur kategori rasa, warna, deskripsi, dan contoh karakter yang tampil di roda rasa."
        actions={
          <Button onClick={() => setForm({ id: null, name: "", color: "#8a5a3c", description: "", examples: "" })}>
            <Plus className="h-4 w-4" aria-hidden /> Tambah kategori
          </Button>
        }
      />

      {db.flavors.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Belum ada kategori rasa.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {db.flavors.map((f) => (
          <Card key={f.id} className="animate-fade-up overflow-hidden">
            <div className="h-2" style={{ backgroundColor: f.color }} />
            <CardContent className="p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <h2 className="truncate font-display text-xl font-semibold">{f.name}</h2>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${f.name}`}
                    onClick={() =>
                      setForm({
                        id: f.id,
                        name: f.name,
                        color: f.color,
                        description: f.description,
                        examples: f.examples.join("\n"),
                      })
                    }
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Hapus ${f.name}`} onClick={() => setDeleteTarget(f)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {f.examples.map((e) => (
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
            <DialogTitle>{form?.id ? "Edit kategori" : "Tambah kategori"}</DialogTitle>
            <DialogDescription>Kategori akan langsung tampil di Coffee Flavor Wheel.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="f-name">Nama kategori</Label>
                  <Input id="f-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="f-color">Warna</Label>
                  <Input
                    id="f-color"
                    type="color"
                    className="w-16 p-1"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="f-desc">Deskripsi</Label>
                <Textarea
                  id="f-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="f-examples">Contoh karakter rasa (satu per baris)</Label>
                <Textarea
                  id="f-examples"
                  rows={4}
                  value={form.examples}
                  onChange={(e) => setForm({ ...form, examples: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>
                  Batal
                </Button>
                <Button type="submit">{form.id ? "Simpan perubahan" : "Simpan kategori"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus kategori "${deleteTarget?.name ?? ""}"?`}
        description="Kategori akan hilang dari Coffee Flavor Wheel."
        onConfirm={() => {
          const id = deleteTarget?.id;
          updateDb((d) => ({ ...d, flavors: d.flavors.filter((f) => f.id !== id) }));
          setDeleteTarget(null);
          toast.success("Kategori dihapus.");
        }}
      />
    </div>
  );
}

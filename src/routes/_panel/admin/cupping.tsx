import { createFileRoute } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { updateDb, useDb } from "@/lib/store";
import type { CuppingAttribute } from "@/lib/types";

export const Route = createFileRoute("/_panel/admin/cupping")({
  head: () => pageHead("Kelola Materi Cupping", "Ubah penjelasan 10 atribut cupping."),
  component: AdminCupping,
});

function AdminCupping() {
  const db = useDb();
  const [form, setForm] = useState<CuppingAttribute | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim()) return void toast.error("Nama atribut wajib diisi.");
    if (!form.description.trim()) return void toast.error("Penjelasan wajib diisi.");
    const next = { ...form, name: form.name.trim(), description: form.description.trim(), tips: form.tips.trim() };
    updateDb((d) => ({ ...d, cupping: d.cupping.map((c) => (c.id === next.id ? next : c)) }));
    toast.success("Materi cupping berhasil diperbarui.");
    setForm(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Kelola Materi Cupping"
        description="Perbarui nama, penjelasan, dan tips untuk 10 atribut cupping. Jumlah atribut tetap sepuluh agar total nilai tetap 100."
      />

      <div className="space-y-3">
        {db.cupping.map((c, i) => (
          <Card key={c.id} className="animate-fade-up">
            <CardContent className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 sm:p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">
                    <span className="mr-2 text-caramel">{String(i + 1).padStart(2, "0")}</span>
                    {c.name}
                  </h2>
                  <Badge variant="secondary">{c.scale === "cups" ? "Skala 5 cangkir" : "Skala 6–10"}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Tips:</span> {c.tips || "-"}
                </p>
              </div>
              <Button variant="outline" size="sm" aria-label={`Edit ${c.name}`} onClick={() => setForm(c)}>
                <Pencil className="h-4 w-4" aria-hidden /> Edit
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit materi cupping</DialogTitle>
            <DialogDescription>Perubahan langsung tampil di Cupping Guide milik Client.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-name">Nama atribut</Label>
                <Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-desc">Penjelasan</Label>
                <Textarea
                  id="c-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-tips">Tips</Label>
                <Textarea
                  id="c-tips"
                  rows={2}
                  value={form.tips}
                  onChange={(e) => setForm({ ...form, tips: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>
                  Batal
                </Button>
                <Button type="submit">Simpan perubahan</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

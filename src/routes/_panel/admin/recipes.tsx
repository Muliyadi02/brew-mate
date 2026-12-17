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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ratioLabel } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { linesToList, newId, updateDb, useDb } from "@/lib/store";
import type { Recipe } from "@/lib/types";

export const Route = createFileRoute("/_panel/admin/recipes")({
  head: () => pageHead("Kelola Resep", "Tambah, ubah, dan hapus resep kopi BrewMate."),
  component: AdminRecipes,
});

type Form = {
  id: string | null;
  name: string;
  methodId: string;
  description: string;
  coffeeGram: string;
  waterMl: string;
  temperature: string;
  grindSize: string;
  brewTime: string;
  steps: string;
};

const emptyForm = (methodId: string): Form => ({
  id: null,
  name: "",
  methodId,
  description: "",
  coffeeGram: "15",
  waterMl: "225",
  temperature: "92°C",
  grindSize: "",
  brewTime: "",
  steps: "",
});

function AdminRecipes() {
  const db = useDb();
  const [form, setForm] = useState<Form | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null);
  const [filter, setFilter] = useState("all");

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => (f ? { ...f, [key]: value } : f));
  const recipes = db.recipes.filter((r) => filter === "all" || r.methodId === filter);

  const openEdit = (r: Recipe) =>
    setForm({
      id: r.id,
      name: r.name,
      methodId: r.methodId,
      description: r.description,
      coffeeGram: String(r.coffeeGram),
      waterMl: String(r.waterMl),
      temperature: r.temperature,
      grindSize: r.grindSize,
      brewTime: r.brewTime,
      steps: r.steps.join("\n"),
    });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const coffeeGram = Number(form.coffeeGram);
    const waterMl = Number(form.waterMl);
    const steps = linesToList(form.steps);
    if (!form.name.trim()) return void toast.error("Nama resep wajib diisi.");
    if (!form.methodId) return void toast.error("Pilih metode seduh.");
    if (!(coffeeGram > 0) || !(waterMl > 0)) return void toast.error("Berat kopi dan jumlah air harus lebih dari 0.");
    if (steps.length === 0) return void toast.error("Tulis minimal satu langkah penyeduhan.");

    const recipe: Recipe = {
      id: form.id ?? newId("r"),
      methodId: form.methodId,
      name: form.name.trim(),
      description: form.description.trim(),
      coffeeGram,
      waterMl,
      temperature: form.temperature.trim() || "-",
      grindSize: form.grindSize.trim() || "-",
      brewTime: form.brewTime.trim() || "-",
      steps,
    };
    updateDb((d) => ({
      ...d,
      recipes: form.id ? d.recipes.map((r) => (r.id === form.id ? recipe : r)) : [...d.recipes, recipe],
    }));
    toast.success(form.id ? "Resep berhasil diperbarui." : "Resep baru berhasil ditambahkan.");
    setForm(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Kelola Resep"
        description="Tambah, ubah, atau hapus resep kopi yang tampil di Brewing Guide milik Client."
        actions={
          <Button
            disabled={db.methods.length === 0}
            onClick={() => setForm(emptyForm(filter !== "all" ? filter : (db.methods[0]?.id ?? "")))}
          >
            <Plus className="h-4 w-4" aria-hidden /> Tambah resep
          </Button>
        }
      />

      <div className="mb-4 max-w-xs space-y-1.5">
        <Label htmlFor="recipe-filter">Tampilkan metode</Label>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger id="recipe-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua metode</SelectItem>
            {db.methods.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="animate-fade-up">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama resep</TableHead>
                <TableHead>Metode</TableHead>
                <TableHead className="hidden sm:table-cell">Kopi</TableHead>
                <TableHead className="hidden sm:table-cell">Air</TableHead>
                <TableHead className="hidden md:table-cell">Rasio</TableHead>
                <TableHead className="hidden md:table-cell">Suhu</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recipes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                    Belum ada resep.
                  </TableCell>
                </TableRow>
              )}
              {recipes.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{db.methods.find((m) => m.id === r.methodId)?.name ?? "-"}</Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{r.coffeeGram} g</TableCell>
                  <TableCell className="hidden sm:table-cell">{r.waterMl} ml</TableCell>
                  <TableCell className="hidden md:table-cell">{ratioLabel(r.coffeeGram, r.waterMl)}</TableCell>
                  <TableCell className="hidden md:table-cell">{r.temperature}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${r.name}`} onClick={() => openEdit(r)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${r.name}`}
                        onClick={() => setDeleteTarget(r)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit resep" : "Tambah resep"}</DialogTitle>
            <DialogDescription>Rasio dihitung otomatis dari berat kopi dan jumlah air.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="r-name">Nama resep</Label>
                <Input id="r-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-method">Metode seduh</Label>
                <Select value={form.methodId} onValueChange={(v) => set("methodId", v)}>
                  <SelectTrigger id="r-method">
                    <SelectValue placeholder="Pilih metode" />
                  </SelectTrigger>
                  <SelectContent>
                    {db.methods.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="r-desc">Deskripsi singkat</Label>
                <Input id="r-desc" value={form.description} onChange={(e) => set("description", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-coffee">Berat kopi (gram)</Label>
                <Input
                  id="r-coffee"
                  type="number"
                  min={1}
                  step="0.5"
                  value={form.coffeeGram}
                  onChange={(e) => set("coffeeGram", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-water">Jumlah air (ml)</Label>
                <Input
                  id="r-water"
                  type="number"
                  min={1}
                  step="1"
                  value={form.waterMl}
                  onChange={(e) => set("waterMl", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Rasio: {ratioLabel(Number(form.coffeeGram), Number(form.waterMl))}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-temp">Suhu air</Label>
                <Input id="r-temp" value={form.temperature} onChange={(e) => set("temperature", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-grind">Ukuran gilingan</Label>
                <Input id="r-grind" value={form.grindSize} onChange={(e) => set("grindSize", e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="r-time">Waktu penyeduhan</Label>
                <Input
                  id="r-time"
                  placeholder="Contoh: 2:30 menit"
                  value={form.brewTime}
                  onChange={(e) => set("brewTime", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="r-steps">Langkah-langkah (satu langkah per baris)</Label>
                <Textarea id="r-steps" rows={6} value={form.steps} onChange={(e) => set("steps", e.target.value)} />
              </div>
              <DialogFooter className="sm:col-span-2">
                <Button type="button" variant="outline" onClick={() => setForm(null)}>
                  Batal
                </Button>
                <Button type="submit">{form.id ? "Simpan perubahan" : "Simpan resep"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus resep "${deleteTarget?.name ?? ""}"?`}
        description="Resep akan hilang dari Brewing Guide dan daftar favorit pengguna."
        onConfirm={() => {
          const id = deleteTarget?.id;
          updateDb((d) => ({
            ...d,
            recipes: d.recipes.filter((r) => r.id !== id),
            favorites: d.favorites.filter((f) => f.recipeId !== id),
          }));
          setDeleteTarget(null);
          toast.success("Resep dihapus.");
        }}
      />
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/page-header";
import { StarRating } from "@/components/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { formatDate, newId, updateDb, useCurrentUser, useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/tasting-notes")({
  head: () => pageHead("Tasting Notes", "Catat kopi yang Anda cicipi beserta karakter rasa dan rating."),
  component: TastingNotes,
});

function TastingNotes() {
  const db = useDb();
  const user = useCurrentUser();
  const [coffeeName, setCoffeeName] = useState("");
  const [methodName, setMethodName] = useState("");
  const [flavors, setFlavors] = useState<string[]>([]);
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  if (!user) return null;

  const myNotes = db.notes
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!coffeeName.trim()) return toast.error("Nama kopi wajib diisi.");
    if (!methodName) return toast.error("Pilih metode seduh terlebih dahulu.");
    if (rating < 1) return toast.error("Beri rating minimal 1 bintang.");
    updateDb((d) => ({
      ...d,
      notes: [
        ...d.notes,
        {
          id: newId("n"),
          userId: user.id,
          userName: user.name,
          coffeeName: coffeeName.trim(),
          methodName,
          flavors,
          rating,
          note: note.trim(),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    setCoffeeName("");
    setMethodName("");
    setFlavors([]);
    setRating(0);
    setNote("");
    toast.success("Catatan tasting tersimpan.");
    return undefined;
  };

  return (
    <div>
      <PageHeader
        eyebrow="Tasting Notes"
        title="Catatan Tasting Saya"
        description="Simpan pengalaman setiap kali mencicipi kopi agar mudah mengingat kopi dan rasa yang Anda sukai."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <Card className="animate-fade-up lg:self-start">
          <CardHeader>
            <CardTitle className="font-display text-xl">Tambah catatan</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="note-coffee">Nama kopi</Label>
                <Input
                  id="note-coffee"
                  placeholder="Contoh: Gayo Aceh Natural"
                  value={coffeeName}
                  onChange={(e) => setCoffeeName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="note-method">Metode seduh</Label>
                <Select value={methodName} onValueChange={setMethodName}>
                  <SelectTrigger id="note-method">
                    <SelectValue placeholder="Pilih metode" />
                  </SelectTrigger>
                  <SelectContent>
                    {db.methods.map((m) => (
                      <SelectItem key={m.id} value={m.name}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium" id="note-flavors">
                  Karakter rasa
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="note-flavors">
                  {db.flavors.map((f) => {
                    const on = flavors.includes(f.name);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setFlavors((cur) => (on ? cur.filter((x) => x !== f.name) : [...cur, f.name]))
                        }
                        className={cn(
                          "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
                          on ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
                        )}
                      >
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Rating pribadi</p>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="note-text">Catatan pengalaman</Label>
                <Textarea
                  id="note-text"
                  rows={4}
                  placeholder="Bagaimana rasa, aroma, dan kesan Anda?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Simpan catatan
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Catatan tersimpan ({myNotes.length})</h2>
          {myNotes.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Belum ada catatan. Isi formulir untuk menyimpan catatan pertama Anda.
            </p>
          ) : (
            myNotes.map((n) => (
              <Card key={n.id} className="animate-fade-up">
                <CardContent className="p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-semibold">{n.coffeeName}</h3>
                      <p className="text-xs text-muted-foreground">
                        {n.methodName} · {formatDate(n.createdAt)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Hapus catatan ${n.coffeeName}`}
                      onClick={() => setDeleteId(n.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="mt-2">
                    <StarRating value={n.rating} size="sm" />
                  </div>
                  {n.flavors.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {n.flavors.map((f) => (
                        <li key={f}>
                          <Badge variant="secondary">{f}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                  {n.note && <p className="mt-3 text-sm text-muted-foreground">{n.note}</p>}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <ConfirmDelete
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Hapus catatan ini?"
        description="Catatan yang dihapus tidak dapat dikembalikan."
        onConfirm={() => {
          updateDb((d) => ({ ...d, notes: d.notes.filter((x) => x.id !== deleteId) }));
          setDeleteId(null);
          toast.success("Catatan dihapus.");
        }}
      />
    </div>
  );
}

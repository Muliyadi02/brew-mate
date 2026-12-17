import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { StarRating } from "@/components/star-rating";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { formatDate, useDb } from "@/lib/store";

export const Route = createFileRoute("/_panel/admin/notes")({
  head: () => pageHead("Catatan Tasting Pengguna", "Lihat catatan tasting yang ditulis pengguna BrewMate."),
  component: AdminNotes,
});

function AdminNotes() {
  const db = useDb();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const notes = [...db.notes]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((n) => !q || `${n.coffeeName} ${n.userName} ${n.methodName}`.toLowerCase().includes(q));

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Catatan Tasting Pengguna"
        description="Semua catatan tasting yang disimpan oleh Client. Halaman ini hanya untuk melihat."
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          aria-label="Cari catatan"
          placeholder="Cari nama kopi, pengguna, atau metode"
          className="pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <p className="mb-3 text-sm text-muted-foreground">{notes.length} catatan ditemukan</p>

      {notes.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Tidak ada catatan yang cocok.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((n) => (
            <Card key={n.id} className="animate-fade-up">
              <CardContent className="p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-semibold">{n.coffeeName}</h2>
                    <p className="truncate text-xs text-muted-foreground">
                      oleh {n.userName} · {n.methodName} · {formatDate(n.createdAt)}
                    </p>
                  </div>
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
          ))}
        </div>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { FlavorWheel } from "@/components/flavor-wheel";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { pageHead } from "@/lib/head";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/flavor-wheel")({
  head: () => pageHead("Coffee Flavor Wheel", "Roda rasa kopi interaktif untuk mengenal karakter rasa kopi."),
  component: FlavorWheelPage,
});

function FlavorWheelPage() {
  const { flavors } = useDb();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = flavors.find((f) => f.id === selectedId) ?? null;
  const select = (id: string) => setSelectedId((cur) => (cur === id ? null : id));

  return (
    <div>
      <PageHeader
        eyebrow="Coffee Flavor Wheel"
        title="Roda Rasa Kopi"
        description="Lingkaran dalam menunjukkan kelompok rasa, lingkaran luar berisi contoh karakternya. Pilih salah satu untuk melihat penjelasan."
      />

      {flavors.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Belum ada kategori rasa.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <Card className="animate-fade-up">
            <CardContent className="p-4 sm:p-6">
              <FlavorWheel flavors={flavors} selectedId={selectedId} onSelect={select} />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Daftar kategori rasa">
              {flavors.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={selectedId === f.id}
                  onClick={() => select(f.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                    selectedId === f.id ? "border-primary bg-secondary" : "bg-card hover:bg-accent",
                  )}
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: f.color }} />
                  {f.name}
                </button>
              ))}
            </div>

            <Card key={selected?.id ?? "none"} className="animate-fade-up overflow-hidden" aria-live="polite">
              {selected ? (
                <>
                  <div className="h-2" style={{ backgroundColor: selected.color }} />
                  <CardContent className="p-6">
                    <h2 className="font-display text-3xl font-semibold">{selected.name}</h2>
                    <p className="mt-3 text-muted-foreground">{selected.description}</p>
                    <p className="mt-5 text-sm font-semibold">Contoh karakter rasa</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {selected.examples.map((e) => (
                        <li key={e}>
                          <Badge variant="secondary" className="text-sm">
                            {e}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </>
              ) : (
                <CardContent className="p-6">
                  <h2 className="font-display text-2xl font-semibold">Pilih kategori rasa</h2>
                  <p className="mt-2 text-muted-foreground">
                    Ketuk bagian roda atau tombol kategori di atas untuk melihat deskripsi dan contoh rasanya.
                  </p>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Tips: saat mencicipi kopi, mulai dari kelompok besar di tengah roda, lalu persempit ke contoh
                    rasa di bagian luar.
                  </p>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Droplets, Heart, Scale, Thermometer, Timer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ratioLabel } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { toggleFavorite, useCurrentUser, useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/brewing/")({
  head: () =>
    pageHead("Brewing Guide", "Panduan seduh V60, French Press, Aeropress, Vietnam Drip, dan Tubruk."),
  component: BrewingGuide,
});

function BrewingGuide() {
  const db = useDb();
  const user = useCurrentUser();
  const [filter, setFilter] = useState<string>("all");
  if (!user) return null;

  const favIds = new Set(db.favorites.filter((f) => f.userId === user.id).map((f) => f.recipeId));
  const method = db.methods.find((m) => m.id === filter) ?? null;
  const recipes = db.recipes.filter((r) =>
    filter === "all" ? true : filter === "fav" ? favIds.has(r.id) : r.methodId === filter,
  );
  const chips = [
    { id: "all", label: "Semua" },
    ...db.methods.map((m) => ({ id: m.id, label: m.name })),
    { id: "fav", label: "Favorit saya" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Brewing Guide"
        title="Panduan Penyeduhan Kopi"
        description="Pilih metode seduh untuk melihat peralatan dan resepnya. Buka resep untuk mengikuti langkah demi langkah."
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter metode seduh">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              filter === c.id
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {method && (
        <Card className="animate-fade-up mt-5 bg-muted/60">
          <CardContent className="grid gap-5 p-5 md:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="font-display text-2xl font-semibold">{method.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{method.description}</p>
            </div>
            <div>
              <p className="text-sm font-semibold">Peralatan</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {method.equipment.map((e) => (
                  <li key={e}>
                    <Badge variant="secondary">{e}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {recipes.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {filter === "fav"
            ? "Belum ada resep favorit. Tekan ikon hati pada resep untuk menyimpannya."
            : "Belum ada resep untuk metode ini."}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => {
            const m = db.methods.find((x) => x.id === r.methodId);
            const fav = favIds.has(r.id);
            return (
              <Card key={r.id} className="card-hover animate-fade-up flex flex-col">
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="secondary">{m?.name ?? "Metode"}</Badge>
                    <button
                      type="button"
                      aria-label={fav ? `Hapus ${r.name} dari favorit` : `Simpan ${r.name} ke favorit`}
                      aria-pressed={fav}
                      onClick={() => {
                        const now = toggleFavorite(user.id, r.id);
                        toast.success(now ? "Resep disimpan ke favorit." : "Resep dihapus dari favorit.");
                      }}
                      className="rounded-full p-1.5 transition-colors hover:bg-accent"
                    >
                      <Heart
                        className={cn("h-5 w-5", fav ? "fill-destructive text-destructive" : "text-muted-foreground")}
                      />
                    </button>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold">{r.name}</h3>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">{r.description}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4 text-caramel" aria-hidden />
                      <dt className="sr-only">Berat kopi</dt>
                      <dd>{r.coffeeGram} g kopi</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-caramel" aria-hidden />
                      <dt className="sr-only">Jumlah air</dt>
                      <dd>
                        {r.waterMl} ml · {ratioLabel(r.coffeeGram, r.waterMl)}
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-caramel" aria-hidden />
                      <dt className="sr-only">Suhu air</dt>
                      <dd>{r.temperature}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Timer className="h-4 w-4 text-caramel" aria-hidden />
                      <dt className="sr-only">Waktu seduh</dt>
                      <dd className="truncate">{r.brewTime}</dd>
                    </div>
                  </dl>
                  <Button asChild className="mt-5 w-full">
                    <Link to="/brewing/$recipeId" params={{ recipeId: r.id }}>
                      Lihat resep
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

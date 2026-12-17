import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Calculator, Check, Droplets, Heart, Layers, Scale, Thermometer, Timer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ratioLabel } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { toggleFavorite, useCurrentUser, useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/brewing/$recipeId")({
  head: () => pageHead("Detail Resep Kopi", "Takaran, suhu, gilingan, dan langkah seduh resep kopi."),
  component: RecipeDetail,
});

function RecipeDetail() {
  const { recipeId } = Route.useParams();
  const db = useDb();
  const user = useCurrentUser();
  const [done, setDone] = useState<number[]>([]);
  const recipe = db.recipes.find((r) => r.id === recipeId);
  if (!user) return null;

  if (!recipe) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <h1 className="font-display text-2xl font-semibold">Resep tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted-foreground">Resep ini mungkin sudah dihapus oleh Admin.</p>
        <Button asChild className="mt-5">
          <Link to="/brewing">Kembali ke Brewing Guide</Link>
        </Button>
      </div>
    );
  }

  const method = db.methods.find((m) => m.id === recipe.methodId);
  const fav = db.favorites.some((f) => f.userId === user.id && f.recipeId === recipe.id);
  const info = [
    { label: "Berat kopi", value: `${recipe.coffeeGram} gram`, icon: Scale },
    { label: "Jumlah air", value: `${recipe.waterMl} ml`, icon: Droplets },
    { label: "Rasio kopi : air", value: ratioLabel(recipe.coffeeGram, recipe.waterMl), icon: Calculator },
    { label: "Suhu air", value: recipe.temperature, icon: Thermometer },
    { label: "Ukuran gilingan", value: recipe.grindSize, icon: Layers },
    { label: "Waktu penyeduhan", value: recipe.brewTime, icon: Timer },
  ];
  const toggleStep = (i: number) =>
    setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));

  return (
    <div className="animate-fade-up">
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
        <Link to="/brewing">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke Brewing Guide
        </Link>
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Badge variant="secondary">Metode {method?.name ?? "-"}</Badge>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{recipe.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{recipe.description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            variant={fav ? "default" : "outline"}
            aria-pressed={fav}
            onClick={() => {
              const now = toggleFavorite(user.id, recipe.id);
              toast.success(now ? "Resep disimpan ke favorit." : "Resep dihapus dari favorit.");
            }}
          >
            <Heart className={cn("h-4 w-4", fav && "fill-current")} aria-hidden />
            {fav ? "Tersimpan di favorit" : "Simpan ke favorit"}
          </Button>
          <Button asChild variant="outline">
            <Link to="/calculator" search={{ kopi: recipe.coffeeGram, metode: recipe.methodId }}>
              <Calculator className="h-4 w-4" aria-hidden /> Hitung di kalkulator
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {info.map((i) => (
          <Card key={i.label}>
            <CardContent className="flex items-start gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <i.icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{i.label}</p>
                <p className="font-semibold">{i.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Peralatan</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {(method?.equipment ?? []).map((e) => (
                <li key={e} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-caramel" />
                  {e}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Langkah-langkah penyeduhan</CardTitle>
            <p className="text-sm text-muted-foreground">
              Ketuk langkah yang sudah selesai ({done.length}/{recipe.steps.length}).
            </p>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {recipe.steps.map((s, i) => {
                const checked = done.includes(i);
                return (
                  <li key={i}>
                    <button
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleStep(i)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors",
                        checked ? "border-primary/30 bg-secondary" : "hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          checked ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {checked ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
                      </span>
                      <span className={cn("pt-1", checked && "text-muted-foreground line-through")}>{s}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

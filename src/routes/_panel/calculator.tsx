import { createFileRoute } from "@tanstack/react-router";
import { Droplets, RotateCcw } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calcWater, RATIO_OPTIONS, ratioLabel } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/calculator")({
  validateSearch: (search: Record<string, unknown>): { kopi?: number; metode?: string } => {
    const kopi = Number(search["kopi"]);
    const metode = search["metode"];
    return {
      ...(Number.isFinite(kopi) && kopi > 0 ? { kopi } : {}),
      ...(typeof metode === "string" && metode ? { metode } : {}),
    };
  },
  head: () => pageHead("Ratio Calculator", "Hitung kebutuhan air dari berat kopi dan rasio seduh."),
  component: RatioCalculator,
});

const fmt = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });

function RatioCalculator() {
  const search = Route.useSearch();
  const db = useDb();
  const [coffee, setCoffee] = useState(String(search.kopi ?? 15));
  const [ratio, setRatio] = useState<number>(15);
  const [methodId, setMethodId] = useState(search.metode ?? db.methods[0]?.id ?? "");

  const coffeeNum = Number(coffee.replace(",", "."));
  const valid = Number.isFinite(coffeeNum) && coffeeNum > 0;
  const water = calcWater(coffeeNum, ratio);
  const method = db.methods.find((m) => m.id === methodId);
  const sample = db.recipes.find((r) => r.methodId === methodId);

  return (
    <div>
      <PageHeader
        eyebrow="Ratio Calculator"
        title="Kalkulator Rasio Kopi dan Air"
        description="Masukkan berat kopi, pilih rasio dan metode seduh. Jumlah air dihitung otomatis."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="animate-fade-up">
          <CardHeader>
            <CardTitle className="font-display text-xl">Takaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="coffee-gram">Berat kopi (gram)</Label>
              <Input
                id="coffee-gram"
                type="number"
                inputMode="decimal"
                min={1}
                step="0.5"
                value={coffee}
                onChange={(e) => setCoffee(e.target.value)}
              />
              {!valid && (
                <p role="alert" className="text-sm text-destructive">
                  Masukkan berat kopi lebih dari 0 gram.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-medium" id="ratio-label">
                Rasio kopi : air
              </p>
              <div className="grid grid-cols-4 gap-2" role="group" aria-labelledby="ratio-label">
                {RATIO_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={ratio === r}
                    onClick={() => setRatio(r)}
                    className={cn(
                      "rounded-lg border py-2.5 text-sm font-semibold transition-colors",
                      ratio === r ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
                    )}
                  >
                    1:{r}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Angka lebih kecil menghasilkan kopi lebih pekat, angka lebih besar lebih ringan.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="method-select">Metode penyeduhan</Label>
              <Select value={methodId} onValueChange={setMethodId}>
                <SelectTrigger id="method-select">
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

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCoffee("15");
                setRatio(15);
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> Atur ulang
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-coffee-gradient animate-fade-up border-0 text-primary-foreground">
            <CardContent className="p-6 sm:p-8">
              <p className="flex items-center gap-2 text-sm text-primary-foreground/80">
                <Droplets className="h-4 w-4" aria-hidden /> Jumlah air yang dibutuhkan
              </p>
              <p className="mt-2 font-display text-6xl font-semibold" data-testid="water-result">
                {valid ? fmt(water) : "0"} <span className="text-3xl">ml</span>
              </p>
              <p className="mt-3 text-sm text-primary-foreground/85" data-testid="water-formula">
                {valid
                  ? `${fmt(coffeeNum)} gram kopi × ${ratio} = ${fmt(water)} ml air`
                  : "Jumlah air = berat kopi × angka rasio"}
              </p>
            </CardContent>
          </Card>

          {method && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">Saran untuk {method.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                {sample ? (
                  <dl className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-xs text-muted-foreground">Rasio resep contoh</dt>
                      <dd className="font-semibold">{ratioLabel(sample.coffeeGram, sample.waterMl)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Suhu air</dt>
                      <dd className="font-semibold">{sample.temperature}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Ukuran gilingan</dt>
                      <dd className="font-semibold">{sample.grindSize}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Waktu seduh</dt>
                      <dd className="font-semibold">{sample.brewTime}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-muted-foreground">Belum ada resep contoh untuk metode ini.</p>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-xl">Perbandingan semua rasio</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RATIO_OPTIONS.map((r) => (
                  <li
                    key={r}
                    className={cn("rounded-lg border p-3 text-center", ratio === r && "border-primary bg-secondary")}
                  >
                    <p className="text-xs text-muted-foreground">1:{r}</p>
                    <p className="font-semibold">{valid ? fmt(calcWater(coffeeNum, r)) : 0} ml</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

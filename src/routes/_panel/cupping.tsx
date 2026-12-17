import { createFileRoute } from "@tanstack/react-router";
import { Info, Minus, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { cuppingGrade, cuppingTotal, FAULT_PENALTY, TAINT_PENALTY } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { useDb } from "@/lib/store";
import type { CuppingAttribute } from "@/lib/types";

export const Route = createFileRoute("/_panel/cupping")({
  head: () => pageHead("Cupping Guide", "Pelajari 10 atribut cupping dan coba simulasi penilaiannya."),
  component: CuppingGuide,
});

const defaultScore = (a: CuppingAttribute) => (a.scale === "cups" ? 10 : 7.5);
const fmt = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Counter({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Kurangi ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - 1))}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-6 text-center font-semibold" aria-live="polite">
          {value}
        </span>
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Tambah ${label}`}
          disabled={value >= 5}
          onClick={() => onChange(Math.min(5, value + 1))}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function CuppingGuide() {
  const { cupping } = useDb();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [taint, setTaint] = useState(0);
  const [fault, setFault] = useState(0);

  const scoreOf = (a: CuppingAttribute) => scores[a.id] ?? defaultScore(a);
  const result = cuppingTotal(cupping.map(scoreOf), taint, fault);
  const maxTotal = cupping.length * 10;

  return (
    <div>
      <PageHeader
        eyebrow="Cupping Guide"
        title="Panduan dan Simulasi Cupping"
        description="Cupping adalah cara mencicipi kopi secara terstruktur. Pelajari 10 atribut klasiknya, lalu coba beri skor sendiri."
      />

      <Alert className="mb-5 bg-muted/60">
        <Info className="h-4 w-4" />
        <AlertTitle>Simulasi edukasi</AlertTitle>
        <AlertDescription>
          Fitur ini hanya latihan untuk belajar. Hasilnya bukan sertifikasi dan bukan penilaian resmi SCA
          (Specialty Coffee Association).
        </AlertDescription>
      </Alert>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          {cupping.map((a, i) => {
            const value = scoreOf(a);
            const isCups = a.scale === "cups";
            return (
              <Card key={a.id} className="animate-fade-up" style={{ animationDelay: `${i * 30}ms` }}>
                <CardContent className="p-4 sm:p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <h2 className="font-semibold">
                        <span className="mr-2 text-caramel">{String(i + 1).padStart(2, "0")}</span>
                        {a.name}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">Tips:</span> {a.tips}
                      </p>
                    </div>
                    <p
                      className="shrink-0 rounded-lg bg-secondary px-3 py-1.5 font-display text-xl font-semibold"
                      data-testid={`score-${a.id}`}
                    >
                      {fmt(value)}
                    </p>
                  </div>
                  <div className="mt-4">
                    <Slider
                      aria-label={`Skor ${a.name}`}
                      min={isCups ? 0 : 6}
                      max={10}
                      step={isCups ? 2 : 0.25}
                      value={[value]}
                      onValueChange={(v) => setScores((s) => ({ ...s, [a.id]: v[0] ?? value }))}
                    />
                    <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
                      <span>{isCups ? "0 (tidak ada cangkir)" : "6 (cukup)"}</span>
                      <span>{isCups ? "10 (5 cangkir)" : "10 (luar biasa)"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card className="bg-coffee-gradient border-0 text-primary-foreground">
            <CardContent className="p-6">
              <p className="text-sm text-primary-foreground/80">Total nilai akhir</p>
              <p className="mt-1 font-display text-6xl font-semibold" data-testid="cupping-final">
                {fmt(result.final)}
              </p>
              <p className="mt-1 text-sm text-primary-foreground/80">dari {maxTotal} poin</p>
              <p className="mt-4 rounded-lg bg-primary-foreground/12 px-3 py-2 text-sm font-medium">
                {cuppingGrade(result.final)}
              </p>
              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt>Jumlah skor atribut</dt>
                  <dd className="font-semibold" data-testid="cupping-sum">
                    {fmt(result.sum)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Pengurangan defects</dt>
                  <dd className="font-semibold" data-testid="cupping-defects">
                    −{fmt(result.defects)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-xl">Defects (dicatat terpisah)</CardTitle>
              <p className="text-sm text-muted-foreground">
                Cacat rasa tidak termasuk 10 atribut. Nilainya dikurangkan dari jumlah skor.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <Counter
                label="Taint"
                hint={`Cacat ringan · ${TAINT_PENALTY} poin per cangkir`}
                value={taint}
                onChange={setTaint}
              />
              <Counter
                label="Fault"
                hint={`Cacat berat · ${FAULT_PENALTY} poin per cangkir`}
                value={fault}
                onChange={setFault}
              />
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setScores({});
                  setTaint(0);
                  setFault(0);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden /> Ulangi penilaian
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

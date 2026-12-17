import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/roast-level")({
  head: () => pageHead("Roast Level", "Kenali tingkat sangrai kopi dari light hingga dark roast."),
  component: RoastLevelPage,
});

const roasts = [
  {
    id: "light",
    name: "Light Roast",
    colorVar: "var(--roast-light)",
    beanColor: "Cokelat muda, permukaan kering tanpa minyak",
    character:
      "Disangrai singkat hingga sekitar first crack. Karakter asli biji kopi paling terasa dan keasamannya cerah.",
    taste: "Segar, asam buah, floral, body ringan",
    notes: ["Fruity", "Floral", "Teh"],
    levels: { Keasaman: 5, Body: 2, Kemanisan: 3, Pahit: 1 },
  },
  {
    id: "medium",
    name: "Medium Roast",
    colorVar: "var(--roast-medium)",
    beanColor: "Cokelat sedang, permukaan masih kering",
    character:
      "Disangrai hingga setelah first crack selesai. Keasaman, manis, dan body terasa seimbang sehingga paling mudah dinikmati.",
    taste: "Seimbang, manis karamel, kacang, cokelat susu",
    notes: ["Karamel", "Nutty", "Cokelat susu"],
    levels: { Keasaman: 3, Body: 3, Kemanisan: 5, Pahit: 2 },
  },
  {
    id: "medium-dark",
    name: "Medium-Dark Roast",
    colorVar: "var(--roast-medium-dark)",
    beanColor: "Cokelat tua, mulai tampak sedikit minyak",
    character:
      "Disangrai mendekati awal second crack. Body lebih tebal, keasaman menurun, dan rasa sangrai mulai muncul.",
    taste: "Tebal, cokelat hitam, rempah, sedikit pahit manis",
    notes: ["Cokelat hitam", "Rempah", "Gula aren"],
    levels: { Keasaman: 2, Body: 4, Kemanisan: 3, Pahit: 3 },
  },
  {
    id: "dark",
    name: "Dark Roast",
    colorVar: "var(--roast-dark)",
    beanColor: "Cokelat kehitaman, permukaan mengilap berminyak",
    character:
      "Disangrai hingga second crack atau lebih. Rasa sangrai mendominasi dan karakter asal biji hampir tidak terasa.",
    taste: "Pahit kuat, smoky, body tebal, keasaman rendah",
    notes: ["Smoky", "Tembakau", "Cokelat pahit"],
    levels: { Keasaman: 1, Body: 5, Kemanisan: 2, Pahit: 5 },
  },
] as const;

function RoastLevelPage() {
  const [activeId, setActiveId] = useState<string>("light");
  const active = roasts.find((r) => r.id === activeId) ?? roasts[0];

  return (
    <div>
      <PageHeader
        eyebrow="Roast Level"
        title="Tingkat Roasting Kopi"
        description="Semakin lama biji kopi disangrai, warnanya semakin gelap dan rasanya berubah. Pilih tingkat roasting untuk melihat karakternya."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label="Pilih tingkat roasting">
        {roasts.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={activeId === r.id}
            onClick={() => setActiveId(r.id)}
            className={cn(
              "card-hover rounded-xl border bg-card p-4 text-left",
              activeId === r.id && "border-primary ring-2 ring-primary/25",
            )}
          >
            <span className="flex gap-1.5" aria-hidden>
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  className="h-9 w-6 rounded-[50%] shadow-sm"
                  style={{ backgroundColor: r.colorVar, transform: `rotate(${n * 14 - 14}deg)` }}
                />
              ))}
            </span>
            <span className="mt-3 block font-semibold">{r.name}</span>
          </button>
        ))}
      </div>

      <div
        className="mt-4 h-3 rounded-full"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--roast-light), var(--roast-medium), var(--roast-medium-dark), var(--roast-dark))",
        }}
        aria-hidden
      />
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>Sangrai singkat</span>
        <span>Sangrai lama</span>
      </div>

      <Card key={active.id} className="animate-fade-up mt-5 overflow-hidden">
        <div className="h-2" style={{ backgroundColor: active.colorVar }} />
        <CardContent className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold">{active.name}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold">Karakteristik</dt>
                <dd className="mt-1 text-muted-foreground">{active.character}</dd>
              </div>
              <div>
                <dt className="font-semibold">Warna biji</dt>
                <dd className="mt-1 text-muted-foreground">{active.beanColor}</dd>
              </div>
              <div>
                <dt className="font-semibold">Gambaran cita rasa</dt>
                <dd className="mt-1 text-muted-foreground">{active.taste}</dd>
              </div>
            </dl>
            <ul className="mt-4 flex flex-wrap gap-2">
              {active.notes.map((n) => (
                <li key={n}>
                  <Badge variant="secondary">{n}</Badge>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-semibold">Profil rasa</p>
            {Object.entries(active.levels).map(([label, level]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{label}</span>
                  <span className="text-muted-foreground">{level}/5</span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${level * 20}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

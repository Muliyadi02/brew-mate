import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Coffee,
  Flame,
  Heart,
  NotebookPen,
  PieChart,
  Star,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ratioLabel } from "@/lib/calc";
import { pageHead } from "@/lib/head";
import { formatDate, useCurrentUser, useDb } from "@/lib/store";

export const Route = createFileRoute("/_panel/dashboard")({
  head: () => pageHead("Dashboard", "Ringkasan belajar kopi Anda di BrewMate."),
  component: ClientDashboard,
});

const shortcuts = [
  { to: "/brewing", title: "Brewing Guide", desc: "Resep dan langkah seduh lima metode.", icon: Coffee },
  { to: "/calculator", title: "Ratio Calculator", desc: "Hitung kebutuhan air secara otomatis.", icon: Calculator },
  { to: "/flavor-wheel", title: "Coffee Flavor Wheel", desc: "Kenali tujuh kelompok rasa kopi.", icon: PieChart },
  { to: "/cupping", title: "Cupping Guide", desc: "Simulasi penilaian 10 atribut.", icon: ClipboardCheck },
  { to: "/roast-level", title: "Roast Level", desc: "Dari light hingga dark roast.", icon: Flame },
  { to: "/tasting-notes", title: "Tasting Notes", desc: "Catat pengalaman minum kopi Anda.", icon: NotebookPen },
] as const;

function ClientDashboard() {
  const db = useDb();
  const user = useCurrentUser();
  if (!user) return null;

  const myNotes = db.notes
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const favIds = db.favorites.filter((f) => f.userId === user.id).map((f) => f.recipeId);
  const favRecipes = db.recipes.filter((r) => favIds.includes(r.id));
  const avg = myNotes.length
    ? (myNotes.reduce((a, n) => a + n.rating, 0) / myNotes.length).toFixed(1)
    : "–";

  const stats = [
    { label: "Resep tersedia", value: db.recipes.length, icon: BookOpen },
    { label: "Resep favorit", value: favRecipes.length, icon: Heart },
    { label: "Catatan tasting", value: myNotes.length, icon: NotebookPen },
    { label: "Rata-rata rating", value: avg, icon: Star },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard Client"
        title={`Halo, ${user.name.split(" ")[0] ?? user.name}`}
        description="Lanjutkan perjalanan belajar kopi Anda. Pilih materi di bawah atau buka resep favorit."
        actions={
          <Button asChild>
            <Link to="/brewing">
              Mulai menyeduh <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Card key={s.label} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <CardContent className="flex items-center gap-3 p-4 sm:p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <s.icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-display text-2xl font-semibold leading-none">{s.value}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-semibold">Materi belajar</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((s) => (
          <Link key={s.to} to={s.to} className="group rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
            <Card className="card-hover h-full">
              <CardContent className="flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{s.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{s.desc}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Resep favorit</CardTitle>
          </CardHeader>
          <CardContent>
            {favRecipes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada resep favorit. Tekan ikon hati pada resep di Brewing Guide untuk menyimpannya.
              </p>
            ) : (
              <ul className="divide-y">
                {favRecipes.map((r) => (
                  <li key={r.id}>
                    <Link
                      to="/brewing/$recipeId"
                      params={{ recipeId: r.id }}
                      className="flex items-center justify-between gap-3 py-3 hover:text-primary"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{r.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {r.coffeeGram} g · {r.waterMl} ml · {ratioLabel(r.coffeeGram, r.waterMl)}
                        </span>
                      </span>
                      <Heart className="h-4 w-4 shrink-0 fill-destructive text-destructive" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Catatan tasting terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {myNotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada catatan. Yuk tulis catatan pertama Anda.</p>
            ) : (
              <ul className="divide-y">
                {myNotes.slice(0, 3).map((n) => (
                  <li key={n.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{n.coffeeName}</span>
                      <span className="block text-xs text-muted-foreground">
                        {n.methodName} · {formatDate(n.createdAt)}
                      </span>
                    </span>
                    <StarRating value={n.rating} size="sm" />
                  </li>
                ))}
              </ul>
            )}
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/tasting-notes">Buka Tasting Notes</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

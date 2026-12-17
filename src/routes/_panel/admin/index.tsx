import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ClipboardCheck, Coffee, NotebookPen, PieChart, Users } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageHead } from "@/lib/head";
import { formatDate, useDb } from "@/lib/store";

export const Route = createFileRoute("/_panel/admin/")({
  head: () => pageHead("Dashboard Admin", "Statistik dan pengelolaan konten BrewMate."),
  component: AdminDashboard,
});

function AdminDashboard() {
  const db = useDb();
  const clients = db.users.filter((u) => u.role === "client").length;
  const stats = [
    { label: "Resep kopi", value: db.recipes.length, icon: BookOpen, to: "/admin/recipes" },
    { label: "Metode seduh", value: db.methods.length, icon: Coffee, to: "/admin/methods" },
    { label: "Kategori rasa", value: db.flavors.length, icon: PieChart, to: "/admin/flavors" },
    { label: "Atribut cupping", value: db.cupping.length, icon: ClipboardCheck, to: "/admin/cupping" },
    { label: "Catatan tasting", value: db.notes.length, icon: NotebookPen, to: "/admin/notes" },
    { label: "Pengguna Client", value: clients, icon: Users, to: "/admin/notes" },
  ] as const;
  const maxCount = Math.max(1, ...db.methods.map((m) => db.recipes.filter((r) => r.methodId === m.id).length));
  const latest = [...db.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  return (
    <div>
      <PageHeader
        eyebrow="Panel Admin"
        title="Dashboard Admin"
        description="Pantau isi aplikasi dan kelola resep, metode seduh, kategori rasa, serta materi cupping."
        actions={
          <Button asChild>
            <Link to="/admin/recipes">Kelola resep</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s, i) => (
          <Link key={s.label} to={s.to} className="rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
            <Card className="card-hover animate-fade-up h-full" style={{ animationDelay: `${i * 50}ms` }}>
              <CardContent className="flex items-center gap-3 p-4 sm:p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-espresso text-cream">
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-3xl font-semibold leading-none">{s.value}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Jumlah resep per metode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {db.methods.length === 0 && <p className="text-sm text-muted-foreground">Belum ada metode seduh.</p>}
            {db.methods.map((m) => {
              const count = db.recipes.filter((r) => r.methodId === m.id).length;
              return (
                <div key={m.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{m.name}</span>
                    <span className="text-muted-foreground">{count} resep</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-secondary">
                    <div
                      className="h-2.5 rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Catatan tasting terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {latest.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada catatan dari pengguna.</p>
            ) : (
              <ul className="divide-y">
                {latest.map((n) => (
                  <li key={n.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{n.coffeeName}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {n.userName} · {n.methodName} · {formatDate(n.createdAt)}
                      </span>
                    </span>
                    <StarRating value={n.rating} size="sm" />
                  </li>
                ))}
              </ul>
            )}
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/admin/notes">Lihat semua catatan</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

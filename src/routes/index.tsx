import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { Calculator, ClipboardCheck, Coffee, PieChart, ShieldCheck, User as UserIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEMO_ACCOUNTS } from "@/lib/seed";
import { login, register, useCurrentUser } from "@/lib/store";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BrewMate — Aplikasi Edukasi Kopi Berbasis Web" },
      {
        name: "description",
        content:
          "Masuk ke BrewMate untuk belajar teknik seduh, menghitung rasio kopi dan air, mengenal Coffee Flavor Wheel, dan memahami Cupping.",
      },
      { property: "og:title", content: "BrewMate — Aplikasi Edukasi Kopi Berbasis Web" },
      {
        property: "og:description",
        content: "Belajar menyeduh kopi, menghitung rasio, mengenal rasa, dan memahami cupping.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const highlights = [
  { icon: Coffee, text: "Panduan seduh V60, French Press, Aeropress, Vietnam Drip, dan Tubruk" },
  { icon: Calculator, text: "Kalkulator rasio kopi dan air yang otomatis" },
  { icon: PieChart, text: "Coffee Flavor Wheel interaktif untuk mengenal rasa" },
  { icon: ClipboardCheck, text: "Simulasi penilaian 10 atribut Cupping" },
];

function AuthPage() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [error, setError] = useState("");

  const role = user?.role ?? null;
  useEffect(() => {
    if (hydrated && role) void navigate({ to: role === "admin" ? "/admin" : "/dashboard", replace: true });
  }, [hydrated, role, navigate]);

  const doLogin = (em: string, pw: string) => {
    const result = login(em, pw);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    toast.success(`Selamat datang, ${result.user.name}!`);
  };

  const onLogin = (e: FormEvent) => {
    e.preventDefault();
    doLogin(email, password);
  };

  const onRegister = (e: FormEvent) => {
    e.preventDefault();
    const result = register(regName, regEmail, regPassword);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    toast.success("Akun berhasil dibuat. Selamat belajar kopi!");
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <section className="bg-coffee-gradient relative hidden overflow-hidden p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-primary-foreground/15" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-primary-foreground/15" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-primary-foreground/5" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-foreground/15">
            <Coffee className="h-6 w-6" aria-hidden />
          </span>
          <span className="font-display text-2xl font-semibold">BrewMate</span>
        </div>
        <div className="relative animate-fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/70">
            Aplikasi Edukasi Kopi Berbasis Web
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.1]">
            Dari biji kopi hingga cangkir yang sempurna.
          </h1>
          <ul className="mt-10 space-y-4">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-start gap-3 text-sm text-primary-foreground/90">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/12">
                  <h.icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="pt-1.5">{h.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/60">
          Proyek edukasi — data demo tersimpan di browser Anda.
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="animate-fade-up w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Coffee className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-display text-xl font-semibold leading-tight">BrewMate</p>
              <p className="text-xs text-muted-foreground">Aplikasi Edukasi Kopi</p>
            </div>
          </div>

          <h2 className="font-display text-3xl font-semibold">Selamat datang</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Masuk atau buat akun untuk mulai belajar tentang kopi.
          </p>

          <Tabs defaultValue="masuk" className="mt-6" onValueChange={() => setError("")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="masuk">Masuk</TabsTrigger>
              <TabsTrigger value="daftar">Daftar</TabsTrigger>
            </TabsList>

            <TabsContent value="masuk">
              <form onSubmit={onLogin} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Kata sandi</Label>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm font-medium text-destructive">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full" size="lg">
                  Masuk
                </Button>
              </form>

              <div className="mt-6 rounded-xl border bg-muted/60 p-4">
                <p className="text-sm font-semibold">Akun demo</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Klik salah satu untuk langsung masuk tanpa mengetik.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => doLogin(DEMO_ACCOUNTS.admin.email, DEMO_ACCOUNTS.admin.password)}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden />
                    Masuk sebagai Admin
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => doLogin(DEMO_ACCOUNTS.client.email, DEMO_ACCOUNTS.client.password)}
                  >
                    <UserIcon className="h-4 w-4" aria-hidden />
                    Masuk sebagai Client
                  </Button>
                </div>
                <dl className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <div>
                    <dt className="inline font-semibold">Admin: </dt>
                    <dd className="inline">
                      {DEMO_ACCOUNTS.admin.email} / {DEMO_ACCOUNTS.admin.password}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Client: </dt>
                    <dd className="inline">
                      {DEMO_ACCOUNTS.client.email} / {DEMO_ACCOUNTS.client.password}
                    </dd>
                  </div>
                </dl>
              </div>
            </TabsContent>

            <TabsContent value="daftar">
              <form onSubmit={onRegister} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Nama lengkap</Label>
                  <Input
                    id="reg-name"
                    required
                    autoComplete="name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@email.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-password">Kata sandi (minimal 6 karakter)</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm font-medium text-destructive">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full" size="lg">
                  Buat akun Client
                </Button>
                <p className="text-xs text-muted-foreground">
                  Akun baru otomatis terdaftar sebagai Client. Akun Admin hanya tersedia lewat akun demo.
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}

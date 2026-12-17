import { createFileRoute, Outlet, useHydrated, useNavigate, useRouterState } from "@tanstack/react-router";
import { Coffee } from "lucide-react";
import { useEffect } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useCurrentUser } from "@/lib/store";

export const Route = createFileRoute("/_panel")({
  component: PanelLayout,
});

function PanelLayout() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  const onAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const role = user?.role ?? null;
  const allowed = role !== null && (role === "admin") === onAdminPath;

  useEffect(() => {
    if (!hydrated) return;
    if (role === null) void navigate({ to: "/", replace: true });
    else if (role === "admin" && !onAdminPath) void navigate({ to: "/admin", replace: true });
    else if (role === "client" && onAdminPath) void navigate({ to: "/dashboard", replace: true });
  }, [hydrated, role, onAdminPath, navigate]);

  useEffect(() => {
    if (!role) return;
    document.documentElement.dataset["role"] = role;
    return () => {
      delete document.documentElement.dataset["role"];
    };
  }, [role]);

  if (!hydrated || !user || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Coffee className="mr-2 h-5 w-5 animate-pulse" aria-hidden />
        <span className="text-sm">Menyiapkan BrewMate…</span>
      </div>
    );
  }

  const isAdmin = user.role === "admin";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar user={user} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 grid h-14 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b bg-background/90 px-3 backdrop-blur-sm sm:px-5">
            <SidebarTrigger aria-label="Buka atau tutup menu" />
            <div className="flex min-w-0 items-center justify-end gap-3">
              <Badge variant={isAdmin ? "default" : "secondary"} className="shrink-0">
                {isAdmin ? "Admin" : "Client"}
              </Badge>
              <div className="min-w-0 text-right">
                <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
            <div className="mx-auto w-full max-w-6xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

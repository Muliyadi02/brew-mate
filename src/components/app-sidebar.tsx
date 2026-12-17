import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Calculator,
  ClipboardCheck,
  Coffee,
  Flame,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  PieChart,
  Users,
} from "lucide-react";

import { BrandMark } from "@/components/brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { logout } from "@/lib/store";
import type { User } from "@/lib/types";

const clientItems = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Brewing Guide", to: "/brewing", icon: Coffee },
  { title: "Ratio Calculator", to: "/calculator", icon: Calculator },
  { title: "Coffee Flavor Wheel", to: "/flavor-wheel", icon: PieChart },
  { title: "Cupping Guide", to: "/cupping", icon: ClipboardCheck },
  { title: "Roast Level", to: "/roast-level", icon: Flame },
  { title: "Tasting Notes", to: "/tasting-notes", icon: NotebookPen },
] as const;

const adminItems = [
  { title: "Dashboard Admin", to: "/admin", icon: LayoutDashboard },
  { title: "Kelola Resep", to: "/admin/recipes", icon: BookOpen },
  { title: "Metode Seduh", to: "/admin/methods", icon: Coffee },
  { title: "Kategori Flavor Wheel", to: "/admin/flavors", icon: PieChart },
  { title: "Materi Cupping", to: "/admin/cupping", icon: ClipboardCheck },
  { title: "Catatan Pengguna", to: "/admin/notes", icon: Users },
] as const;

export function AppSidebar({ user }: { user: User }) {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";
  const items = isAdmin ? adminItems : clientItems;

  const isActive = (to: string) =>
    to === "/admin" || to === "/dashboard" ? pathname === to : pathname.startsWith(to);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-2">
          <BrandMark />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold leading-tight">BrewMate</p>
              <p className="truncate text-xs opacity-70">
                {isAdmin ? "Panel Admin" : "Edukasi Kopi"}
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{isAdmin ? "Pengelolaan" : "Belajar Kopi"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={isActive(item.to)} tooltip={item.title}>
                    <Link to={item.to} onClick={() => setOpenMobile(false)}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Keluar"
              onClick={() => {
                logout();
                setOpenMobile(false);
                void navigate({ to: "/" });
              }}
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

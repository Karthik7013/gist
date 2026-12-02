"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, BarChart3, Settings, LayoutDashboard, User } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/drafts", label: "Drafts", icon: BookOpen },
  { href: "/admin/usage", label: "Usage", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="w-64 flex flex-col h-full">
        <SidebarHeader className="flex items-center gap-2 p-2">
          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-secondary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-sidebar-foreground truncate">Gist</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">Admin</p>
          </div>
        </SidebarHeader>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarMenu>
            {items.map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton asChild>
                  <Link
                    href={href}
                    className={cn(pathname === href && "bg-sidebar-accent text-sidebar-accent-foreground")}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {label}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="mt-2" />

        <SidebarFooter className="mt-auto pt-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2">
            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
              <User className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">Admin</p>
            </div>
          </div>
          <p className="text-[10px] text-sidebar-foreground/60 px-2">
            Admin panel
          </p>
        </SidebarFooter>
      </SidebarContent>
    </Sidebar>
  );
}

import AdminNav from "@/components/admin-nav";
import { SidebarProvider, SidebarTrigger, SidebarRail } from "@/components/ui/sidebar";

// Admin pages read live data with the service role key, so never prerender them at build time.
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <SidebarTrigger asChild>
        <button className="ml-2" />
      </SidebarTrigger>
      <AdminNav />
      <SidebarRail />
      <main className="flex-1 min-w-0 p-6">{children}</main>
    </SidebarProvider>
  );
}

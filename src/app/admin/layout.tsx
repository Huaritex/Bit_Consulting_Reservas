import AdminRoute from "@/components/AdminRoute";
import AdminSidebar from "@/components/AdminSidebar";
import AdminMobileNav from "@/components/AdminMobileNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminRoute>
      <div className="flex min-h-screen bg-background text-foreground p-4 sm:p-6 gap-6">
        <AdminSidebar />
        <main className="flex-1 w-full min-w-0 pb-28 md:pb-20">
          <div className="max-w-6xl mx-auto h-full w-full">
            {children}
          </div>
        </main>
      </div>
      <AdminMobileNav />
    </AdminRoute>
  );
}

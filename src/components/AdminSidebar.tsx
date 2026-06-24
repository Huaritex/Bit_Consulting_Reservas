"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CalendarDays, Users, LayoutDashboard, LogOut, BookOpenCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { name: "Reservas", href: "/admin/reservas", icon: CalendarDays },
  { name: "Aulas", href: "/admin/aulas", icon: LayoutDashboard },
  { name: "Usuarios", href: "/admin/usuarios", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout, userData } = useAuth();

  return (
    <aside className="w-64 glass-panel rounded-3xl h-[calc(100vh-3rem)] sticky top-6 hidden md:flex flex-col overflow-hidden shadow-2xl border border-white/10 relative z-10">
      {/* Decorative Glow */}
      <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 blur-3xl rounded-t-3xl -z-10 pointer-events-none"></div>

      <div className="p-6 pb-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
          <BookOpenCheck className="text-white w-5 h-5" />
        </div>
        <div>
          <h1 className="font-bold tracking-tight text-foreground">Admin Panel</h1>
          <p className="text-[10px] uppercase font-bold text-primary tracking-widest">Workspace</p>
        </div>
      </div>

      <div className="p-4 flex-1 mt-4">
        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className="relative block"
              >
                {isActive && (
                  <motion.div 
                    layoutId="admin-sidebar-active"
                    className="absolute inset-0 bg-primary rounded-xl shadow-lg shadow-primary/20"
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  />
                )}
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm relative z-10",
                  isActive 
                    ? "text-white" 
                    : "text-foreground/60 hover:text-foreground hover:bg-foreground/5"
                )}>
                  <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 mt-auto">
        <div className="glass-panel bg-background/40 p-4 rounded-2xl mb-2">
          <p className="text-[10px] text-foreground/50 uppercase font-bold tracking-widest mb-1">Sesión Activa</p>
          <p className="text-xs font-bold text-foreground truncate">{userData?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl transition-colors font-bold text-sm text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20"
        >
          <LogOut size={16} strokeWidth={2.5} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}

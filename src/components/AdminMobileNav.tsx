"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Users, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { name: "Reservas", href: "/admin/reservas", icon: CalendarDays },
  { name: "Aulas", href: "/admin/aulas", icon: LayoutDashboard },
  { name: "Usuarios", href: "/admin/usuarios", icon: Users },
];

export default function AdminMobileNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-[100]">
      <div className="glass-panel rounded-2xl flex items-center justify-around p-2 shadow-2xl border border-white/10 bg-background/80 backdrop-blur-xl">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className="relative flex flex-col items-center justify-center p-2.5 rounded-xl flex-1"
            >
              {isActive && (
                <motion.div 
                  layoutId="mobile-admin-nav"
                  className="absolute inset-0 bg-primary/10 rounded-xl shadow-inner border border-primary/20"
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                />
              )}
              <item.icon 
                size={22} 
                strokeWidth={isActive ? 2.5 : 2} 
                className={cn("relative z-10", isActive ? "text-primary" : "text-foreground/50")} 
              />
              <span className={cn(
                "text-[10px] font-bold mt-1 relative z-10",
                isActive ? "text-primary" : "text-foreground/50"
              )}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

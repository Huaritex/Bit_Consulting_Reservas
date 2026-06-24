"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Loader2, ShieldAlert, ShieldCheck, Mail, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: any;
}

export default function AdminUsuariosPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as UserData));
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Gestión de Usuarios</h1>
          <p className="text-foreground/70">Verifica y administra todos los usuarios registrados en la plataforma.</p>
        </div>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl font-bold border border-primary/20">
          Total: {users.length}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-32">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {users.map((user) => (
              <motion.div
                key={user.uid}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="glass-panel glass-panel-hover p-5 sm:p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-foreground/5 to-foreground/10 rounded-2xl flex items-center justify-center font-bold text-lg border border-border-light shadow-sm shrink-0 uppercase text-foreground">
                    {user.displayName ? user.displayName.charAt(0) : user.email.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold truncate mb-1">{user.displayName || "Sin nombre"}</h3>
                    <div className="flex items-center gap-2 text-foreground/60 text-sm">
                      <Mail size={14} />
                      <span className="truncate">{user.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-8 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border-light">
                  <div className="flex flex-col sm:items-end w-full sm:w-auto">
                    <span className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider mb-1">Rol de Acceso</span>
                    <span className={cn(
                      "px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 w-max border shadow-sm",
                      user.role === "admin" 
                        ? "bg-amber-500/10 text-amber-500 border-amber-500/20" 
                        : "bg-foreground/5 text-foreground/70 border-border-light"
                    )}>
                      {user.role === "admin" ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                      {user.role}
                    </span>
                  </div>

                  <div className="flex flex-col sm:items-end w-full sm:w-auto">
                    <span className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider mb-1">Fecha de Registro</span>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <CalendarDays size={14} className="text-primary" />
                      {user.createdAt ? format(user.createdAt.toDate(), "dd MMM, yyyy", { locale: es }) : "N/A"}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {users.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <ShieldAlert size={40} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-bold mb-2">Sin usuarios</h3>
              <p className="text-foreground/50">No hay usuarios registrados en la base de datos.</p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

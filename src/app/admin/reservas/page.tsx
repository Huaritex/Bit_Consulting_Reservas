"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, doc, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format, isToday, isThisWeek, isThisMonth } from "date-fns";
import { es } from "date-fns/locale";
import { Loader2, Calendar as CalendarIcon, CheckCircle2, Clock, XCircle, AlertTriangle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ReservaAdmin {
  id: string;
  aulaName: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  date: Timestamp;
  timeSlot: string;
  duration: number;
  status: "Activa" | "Cancelada" | "Completada" | "Finalizado por tiempo expirado";
  createdAt: Timestamp;
}

type FilterType = "hoy" | "semana" | "mes" | "todas";

export default function AdminReservasPage() {
  const [reservas, setReservas] = useState<ReservaAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("todas");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchReservas = async () => {
    try {
      const q = query(collection(db, "reservas"), orderBy("date", "desc"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReservaAdmin));

      const now = new Date();
      let updatedData = [...data];

      for (let i = 0; i < updatedData.length; i++) {
        const r = updatedData[i];
        if (r.status === "Activa") {
          const [hours, minutes] = r.timeSlot.split(':').map(Number);
          const exactStart = new Date(r.date.toDate());
          exactStart.setHours(hours, minutes, 0, 0);
          
          const exactEnd = new Date(exactStart.getTime() + r.duration * 60000);
          const expirationTime = new Date(exactEnd.getTime() + 12 * 60 * 60000); 
          
          if (now > expirationTime) {
            await updateDoc(doc(db, "reservas", r.id), { status: "Finalizado por tiempo expirado" });
            updatedData[i].status = "Finalizado por tiempo expirado";
          }
        }
      }

      setReservas(updatedData);
    } catch (err) {
      console.error("Error fetching reservas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservas();
  }, []);

  const handleFinalizar = async (id: string) => {
    setProcessingId(id);
    try {
      await updateDoc(doc(db, "reservas", id), { status: "Completada" });
      setReservas(prev => prev.map(r => r.id === id ? { ...r, status: "Completada" } : r));
    } catch (err) {
      console.error(err);
      alert("Error al finalizar examen.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredReservas = reservas.filter(r => {
    const d = r.date.toDate();
    if (filter === "hoy") return isToday(d);
    if (filter === "semana") return isThisWeek(d, { weekStartsOn: 1 });
    if (filter === "mes") return isThisMonth(d);
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard de Reservas</h1>
          <p className="text-foreground/70">Monitorea y gestiona todos los exámenes en curso de manera fluida.</p>
        </div>
        
        <div className="flex bg-background/50 p-1.5 rounded-2xl border border-border-light shadow-sm w-full sm:w-auto overflow-x-auto whitespace-nowrap" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {(["hoy", "semana", "mes", "todas"] as FilterType[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-5 py-2.5 rounded-xl text-sm font-bold capitalize transition-all relative shrink-0",
                filter === f 
                  ? "text-white" 
                  : "text-foreground/60 hover:text-foreground"
              )}
            >
              {filter === f && (
                <motion.div
                  layoutId="filter-indicator"
                  className="absolute inset-0 bg-primary rounded-xl shadow-lg shadow-primary/20"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{f}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-32">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filteredReservas.map((reserva) => {
              const dateObj = reserva.date.toDate();
              
              return (
                <motion.div
                  key={reserva.id}
                  layout="position"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="glass-panel glass-panel-hover p-5 sm:p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden"
                >
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    {/* Status Icon Indicator */}
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border",
                      reserva.status === 'Activa' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                      reserva.status === 'Cancelada' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                      reserva.status === 'Completada' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                      'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    )}>
                      {reserva.status === 'Activa' && <Clock size={24} />}
                      {reserva.status === 'Cancelada' && <XCircle size={24} />}
                      {reserva.status === 'Completada' && <CheckCircle2 size={24} />}
                      {reserva.status === 'Finalizado por tiempo expirado' && <AlertTriangle size={24} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold truncate">{reserva.aulaName}</h3>
                        <span className="text-foreground/40 text-sm">•</span>
                        <div className="flex items-center gap-1.5 text-foreground/70 text-sm bg-background/50 px-2 py-0.5 rounded-md border border-border-light">
                          <CalendarIcon size={14} className="text-primary" />
                          <span className="capitalize">{format(dateObj, "dd MMM", { locale: es })}</span>
                          <span className="font-bold text-foreground">{reserva.timeSlot}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 text-sm">
                        <div className="flex items-center gap-1.5 text-foreground/80">
                          <User size={14} className="text-primary" />
                          <span className="font-semibold">{reserva.userName || "Usuario"}</span>
                        </div>
                        <span className="text-foreground/40 text-xs hidden sm:inline-block">({reserva.userEmail || reserva.userId.slice(0,8)})</span>
                        <span className="text-foreground/40">•</span>
                        <span className="text-foreground/70 font-medium">{reserva.duration} min</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border-light">
                    <span className={cn(
                      "px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-center w-full sm:w-auto border",
                      reserva.status === 'Activa' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 
                      reserva.status === 'Cancelada' ? 'bg-red-500/5 text-red-500 border-red-500/20' : 
                      reserva.status === 'Completada' ? 'bg-blue-500/5 text-blue-500 border-blue-500/20' :
                      'bg-amber-500/5 text-amber-500 border-amber-500/20'
                    )}>
                      {reserva.status}
                    </span>

                    {reserva.status === "Activa" && (
                      <button
                        onClick={() => handleFinalizar(reserva.id)}
                        disabled={processingId === reserva.id}
                        className="w-full sm:w-auto bg-primary text-white hover:bg-secondary px-6 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                      >
                        {processingId === reserva.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                        Finalizar Examen
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {filteredReservas.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <CalendarIcon size={40} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-bold mb-2">Sin reservas</h3>
              <p className="text-foreground/50">No se encontraron reservas para el filtro seleccionado.</p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, updateDoc, doc, Timestamp, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { CalendarX2, CheckCircle2, Clock, X, Loader2, Edit2, Save, ChevronDown, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Reserva {
  id: string;
  aulaName: string;
  date: Timestamp;
  timeSlot: string;
  duration: number;
  status: "Activa" | "Cancelada" | "Completada";
}

const TIME_SLOTS = Array.from({ length: 25 }, (_, i) => {
  const hour = Math.floor(i / 2) + 8;
  const minute = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, "0")}:${minute}`;
});

export default function MisReservasPage() {
  const { user } = useAuth();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para cancelar con Modal
  const [cancelModalId, setCancelModalId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  
  // Estados para modificar
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTime, setNewTime] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchReservas = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, "reservas"),
          where("userId", "==", user.uid),
          orderBy("date", "desc")
        );
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Reserva[];
        
        const now = new Date();
        const updated = fetched.map(r => {
          const [hours, minutes] = r.timeSlot.split(':').map(Number);
          const exactStart = new Date(r.date.toDate());
          exactStart.setHours(hours, minutes, 0, 0);
          
          if (r.status === "Activa" && exactStart < now) {
            return { ...r, status: "Completada" as const };
          }
          return r;
        });

        setReservas(updated);
      } catch (err) {
        console.error("Error fetching reservas:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReservas();
  }, [user]);

  const confirmCancel = async () => {
    if (!cancelModalId) return;
    
    setIsCancelling(true);
    try {
      await updateDoc(doc(db, "reservas", cancelModalId), {
        status: "Cancelada"
      });
      setReservas(prev => prev.map(r => r.id === cancelModalId ? { ...r, status: "Cancelada" } : r));
      setCancelModalId(null);
    } catch (err) {
      console.error("Error cancelling:", err);
      alert("Hubo un error al cancelar. Intenta de nuevo.");
    } finally {
      setIsCancelling(false);
    }
  };

  const startEditing = (reserva: Reserva) => {
    setEditingId(reserva.id);
    setNewTime(reserva.timeSlot);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setNewTime("");
  };

  const handleSaveTime = async (id: string) => {
    if (!newTime) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "reservas", id), {
        timeSlot: newTime
      });
      setReservas(prev => prev.map(r => r.id === id ? { ...r, timeSlot: newTime } : r));
      setEditingId(null);
    } catch (err) {
      console.error("Error updating time:", err);
      alert("Hubo un error al modificar la hora. Intenta de nuevo.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col relative">
        <Navbar />
        <main className="flex-1 px-4 pb-20 w-full max-w-4xl mx-auto">
          <div className="mb-8 text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">Mis Reservas</h1>
            <p className="text-foreground/70">Gestiona tu historial y próximas reservas de aulas.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-32">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : reservas.length === 0 ? (
            <div className="glass-panel p-12 rounded-3xl text-center flex flex-col items-center shadow-sm">
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <CalendarX2 size={40} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-bold mb-3">Aún no tienes reservas</h3>
              <p className="text-foreground/60 max-w-md mx-auto mb-8">Explora las aulas disponibles y realiza tu primera reserva para tu examen de forma rápida y sencilla.</p>
              <a href="/dashboard" className="bg-primary text-white px-8 py-3.5 rounded-xl font-medium hover:bg-secondary transition-colors shadow-lg shadow-primary/20">
                Ver Aulas Disponibles
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {reservas.map((reserva) => {
                  const dateObj = reserva.date.toDate();
                  const [hours, minutes] = reserva.timeSlot.split(':').map(Number);
                  const exactStart = new Date(dateObj);
                  exactStart.setHours(hours, minutes, 0, 0);
                  
                  const now = new Date();
                  const diffMs = exactStart.getTime() - now.getTime();
                  const hoursUntilStart = diffMs / (1000 * 60 * 60);

                  const canCancel = reserva.status === "Activa" && hoursUntilStart >= 12;
                  const canModify = reserva.status === "Activa" && hoursUntilStart > 0;
                  const isEditing = editingId === reserva.id;

                  return (
                    <motion.div
                      key={reserva.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="glass-panel glass-panel-hover rounded-3xl overflow-hidden"
                    >
                      {/* Main Card Content */}
                      <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div className="flex-1 w-full">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-xl font-bold tracking-tight">{reserva.aulaName}</h3>
                            <span className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border",
                              reserva.status === 'Activa' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                              reserva.status === 'Cancelada' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                              'bg-foreground/5 text-foreground/50 border-border-light'
                            )}>
                              {reserva.status === 'Activa' && <Clock size={14} />}
                              {reserva.status === 'Cancelada' && <X size={14} />}
                              {reserva.status === 'Completada' && <CheckCircle2 size={14} />}
                              {reserva.status}
                            </span>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-foreground/80 mb-4">
                            <div className="flex items-center gap-2">
                              <CalendarX2 size={16} className="text-primary" />
                              <span className="font-medium capitalize">{format(dateObj, "EEEE d 'de' MMMM, yyyy", { locale: es })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock size={16} className="text-primary" />
                              <span className="font-medium">Inicio: <span className="text-foreground font-bold">{reserva.timeSlot}</span></span>
                            </div>
                          </div>

                          <div className="inline-flex items-center gap-2 bg-background/50 border border-border-light px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/70">
                            Duración del examen: {reserva.duration} minutos
                          </div>
                          
                          {reserva.status === "Activa" && !canCancel && canModify && !isEditing && (
                            <p className="text-xs text-amber-500 mt-4 font-medium flex items-center gap-1.5 bg-amber-500/10 inline-flex px-3 py-1.5 rounded-lg border border-amber-500/20">
                              <Clock size={14} /> Faltan menos de 12h. Solo es posible modificar la hora.
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-3 w-full sm:w-auto">
                          {!isEditing && canModify && (
                            <button
                              onClick={() => startEditing(reserva)}
                              className="text-primary hover:text-white hover:bg-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border border-primary/20 flex items-center justify-center gap-2"
                            >
                              <Edit2 size={16} /> Modificar Hora
                            </button>
                          )}

                          {canCancel && !isEditing && (
                            <button
                              onClick={() => setCancelModalId(reserva.id)}
                              className="text-red-500 hover:text-white hover:bg-red-500 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border border-red-500/20 flex items-center justify-center gap-2"
                            >
                              <X size={16} /> Cancelar Reserva
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expandable Editing Panel */}
                      <AnimatePresence>
                        {isEditing && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-border-light bg-background/30 overflow-hidden"
                          >
                            <div className="p-6 sm:p-8">
                              <div className="flex items-center gap-2 mb-6">
                                <ChevronDown className="text-primary" size={20} />
                                <h4 className="text-lg font-bold">Selecciona un nuevo horario</h4>
                              </div>
                              
                              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 mb-8">
                                {TIME_SLOTS.map(t => {
                                  const isSelected = newTime === t;
                                  return (
                                    <button
                                      key={t}
                                      onClick={() => setNewTime(t)}
                                      className={cn(
                                        "py-2.5 rounded-xl text-sm font-semibold transition-all border",
                                        isSelected 
                                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20 scale-105" 
                                          : "bg-background/80 text-foreground/70 border-border-light hover:border-primary/50 hover:text-primary"
                                      )}
                                    >
                                      {t}
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-border-light/50">
                                <button 
                                  onClick={cancelEditing}
                                  className="px-6 py-2.5 rounded-xl font-medium text-foreground/70 hover:bg-foreground/5 hover:text-foreground transition-colors"
                                >
                                  Descartar
                                </button>
                                <button 
                                  onClick={() => handleSaveTime(reserva.id)}
                                  disabled={isSaving || newTime === reserva.timeSlot}
                                  className="bg-primary text-white px-8 py-2.5 rounded-xl font-semibold hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                                >
                                  {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                  Guardar Cambios
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </main>
        
        {/* Modal de Cancelación Animado */}
        <AnimatePresence>
          {cancelModalId && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-background border border-border-light rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
              >
                {/* Decorative background glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-red-500/20 rounded-full blur-3xl"></div>
                
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-6">
                    <AlertTriangle size={32} />
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-3">¿Cancelar Reserva?</h3>
                  <p className="text-foreground/70 mb-8">
                    Esta acción no se puede deshacer. Liberarás este horario en el Aula-1 para que otras personas puedan tomar su examen.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <button
                      onClick={() => setCancelModalId(null)}
                      disabled={isCancelling}
                      className="flex-1 px-6 py-3 rounded-xl font-semibold text-foreground bg-foreground/5 hover:bg-foreground/10 transition-colors disabled:opacity-50"
                    >
                      Mantenerla
                    </button>
                    <button
                      onClick={confirmCancel}
                      disabled={isCancelling}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
                    >
                      {isCancelling ? <Loader2 size={18} className="animate-spin" /> : <X size={18} />}
                      Sí, cancelar
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ProtectedRoute>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, collection, addDoc, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Classroom } from "@/lib/data";
import { useAuth } from "@/context/AuthContext";
import CalendarSelector from "@/components/CalendarSelector";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { Users, ArrowLeft, Loader2, Info, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { format, startOfToday } from "date-fns";
import { es } from "date-fns/locale";

export default function AulaDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { user, userData } = useAuth();
  
  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookings, setBookings] = useState<{timeSlot: string; duration: number}[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        const docRef = doc(db, "aulas", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setClassroom({ id: docSnap.id, ...docSnap.data() } as Classroom);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchClassroom();
  }, [id]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!classroom) return;
      
      const startOfDay = new Date(selectedDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(selectedDate);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, "reservas"),
        where("aulaId", "==", id),
        where("date", ">=", Timestamp.fromDate(startOfDay)),
        where("date", "<=", Timestamp.fromDate(endOfDay)),
        where("status", "==", "Activa")
      );

      try {
        const querySnapshot = await getDocs(q);
        const fetchedBookings = querySnapshot.docs.map(doc => ({
          timeSlot: doc.data().timeSlot,
          duration: doc.data().duration
        }));
        setBookings(fetchedBookings);
        
        // Deseleccionar si el slot actual ahora está lleno (simplificado)
        if (selectedTimeSlot) {
          // Lógica de deselección opcional...
        }
      } catch (err) {
        console.error("Error fetching bookings", err);
      }
    };
    fetchBookings();
  }, [id, selectedDate, classroom]);

  const handleReserve = async () => {
    if (!selectedTimeSlot || !duration || duration <= 0 || !user) {
      setError("Por favor completa la hora y el tiempo del examen válido.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await addDoc(collection(db, "reservas"), {
        aulaId: id,
        aulaName: classroom?.name,
        userId: user.uid,
        userName: userData?.displayName || user.displayName || "Usuario",
        userEmail: userData?.email || user.email || "",
        date: Timestamp.fromDate(selectedDate),
        timeSlot: selectedTimeSlot,
        duration: Number(duration),
        status: "Activa",
        createdAt: Timestamp.now()
      });

      router.push("/mis-reservas");
    } catch (err) {
      setError("Error al realizar la reserva. Inténtalo de nuevo.");
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    </ProtectedRoute>
  );

  if (!classroom) return (
    <ProtectedRoute>
      <Navbar />
      <div className="text-center py-20">Aula no encontrada</div>
    </ProtectedRoute>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 px-4 pb-20 w-full max-w-6xl mx-auto">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-6 font-medium">
            <ArrowLeft size={16} /> Volver al Dashboard
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="relative h-60 w-full">
                  <Image src={classroom.imageUrl} alt={classroom.name} fill className="object-cover" />
                </div>
                <div className="p-6">
                  <h1 className="text-2xl font-bold mb-4">{classroom.name}</h1>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-foreground/80">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-foreground/50 font-semibold uppercase">Capacidad</p>
                        <p className="font-medium">Máximo {classroom.capacity} personas</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <CalendarSelector 
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                selectedTimeSlot={selectedTimeSlot}
                onSelectTimeSlot={setSelectedTimeSlot}
                bookings={bookings}
                maxCapacity={classroom.capacity}
              />

              <div className="glass-panel p-6 rounded-2xl">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Info size={20} className="text-primary" />
                  Detalles del Examen
                </h3>
                
                {error && (
                  <div className="bg-red-500/10 text-red-500 p-3 rounded-lg text-sm mb-4 border border-red-500/20">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Fecha y Hora de Inicio</label>
                    <div className="p-3 bg-background/50 border border-border-light rounded-lg text-sm">
                      <span className="font-semibold text-primary">{format(selectedDate, "dd 'de' MMMM, yyyy", { locale: es })}</span>
                      {selectedTimeSlot ? ` a las ${selectedTimeSlot}` : " — Selecciona un horario arriba"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5 flex items-center gap-2">
                      <Clock size={16} className="text-primary" />
                      Tiempo del examen (minutos)
                    </label>
                    <input 
                      type="number"
                      min="1"
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      placeholder="Ej. 90"
                      className="w-full bg-background border border-border-light rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>

                  <button
                    onClick={handleReserve}
                    disabled={!selectedTimeSlot || !duration || isSubmitting}
                    className="w-full bg-primary hover:bg-secondary text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20 flex justify-center items-center gap-2"
                  >
                    {isSubmitting && <Loader2 size={18} className="animate-spin" />}
                    Confirmar Reserva
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

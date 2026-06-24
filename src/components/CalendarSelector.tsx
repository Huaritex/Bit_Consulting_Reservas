"use client";

import { useState } from "react";
import { format, addDays, startOfToday, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookingInfo {
  timeSlot: string; // e.g. "09:00"
  duration: number; // in minutes
}

interface CalendarSelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  selectedTimeSlot: string | null;
  onSelectTimeSlot: (slot: string) => void;
  bookings: BookingInfo[];
  maxCapacity: number;
}

export default function CalendarSelector({ 
  selectedDate, 
  onSelectDate, 
  selectedTimeSlot, 
  onSelectTimeSlot,
  bookings,
  maxCapacity
}: CalendarSelectorProps) {
  const today = startOfToday();
  const [weekOffset, setWeekOffset] = useState(0);

  const days = Array.from({ length: 7 }).map((_, i) => addDays(today, i + weekOffset * 7));

  // Generar horarios de 08:00 a 20:00 cada 30 min
  const timeSlots = Array.from({ length: 25 }).map((_, i) => {
    const hour = Math.floor(i / 2) + 8;
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  });

  // Función para convertir "HH:MM" a minutos desde la medianoche
  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  return (
    <div className="glass-panel p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <CalendarIcon size={20} className="text-primary" />
          Seleccionar Fecha y Hora
        </h3>
      </div>

      {/* Date Selector */}
      <div className="flex items-center justify-between gap-2 mb-8">
        <button 
          onClick={() => setWeekOffset(prev => Math.max(0, prev - 1))}
          disabled={weekOffset === 0}
          className="p-2 rounded-lg hover:bg-background/50 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-2 px-1 flex-1 justify-between">
          {days.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            return (
              <button
                key={date.toISOString()}
                onClick={() => { onSelectDate(date); onSelectTimeSlot(""); }}
                className={cn(
                  "flex flex-col items-center justify-center p-3 sm:px-4 sm:py-3 rounded-xl min-w-[3.5rem] transition-all",
                  isSelected 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "bg-background/50 hover:bg-background border border-border-light hover:border-primary/30"
                )}
              >
                <span className="text-xs font-medium uppercase mb-1 opacity-80">
                  {format(date, 'EEE', { locale: es })}
                </span>
                <span className="text-lg font-bold">
                  {format(date, 'd')}
                </span>
              </button>
            );
          })}
        </div>

        <button 
          onClick={() => setWeekOffset(prev => prev + 1)}
          className="p-2 rounded-lg hover:bg-background/50 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Time Slots Grid */}
      <h4 className="text-sm font-semibold mb-4 text-foreground/80">Horarios Disponibles</h4>
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
        {timeSlots.map((slot) => {
          const slotMins = timeToMinutes(slot);
          
          const now = new Date();
          const currentMins = now.getHours() * 60 + now.getMinutes();
          // Está en el pasado si la fecha seleccionada es hoy y la hora del slot ya pasó
          const isPast = isSameDay(selectedDate, today) && slotMins <= currentMins;
          
          // Calcular cuántas reservas se superponen con este slot exacto
          const activeBookingsCount = bookings.filter(b => {
            const startMins = timeToMinutes(b.timeSlot);
            const endMins = startMins + b.duration;
            return startMins <= slotMins && slotMins < endMins;
          }).length;

          const isBooked = activeBookingsCount >= maxCapacity;
          const isSelected = selectedTimeSlot === slot;
          const isDisabled = isBooked || isPast;

          return (
            <motion.button
              key={slot}
              whileTap={!isDisabled ? { scale: 0.95 } : {}}
              onClick={() => !isDisabled && onSelectTimeSlot(slot)}
              disabled={isDisabled}
              className={cn(
                "py-2.5 rounded-lg text-xs font-medium transition-all border relative overflow-hidden",
                isPast 
                  ? "bg-foreground/5 border-transparent text-foreground/30 cursor-not-allowed opacity-50"
                  : isBooked 
                    ? "bg-foreground/10 border-transparent text-foreground/40 cursor-not-allowed" 
                    : isSelected 
                      ? "bg-primary border-primary text-white shadow-md shadow-primary/20"
                      : "bg-background/50 border-border-light hover:border-primary/50 text-foreground/80"
              )}
            >
              {slot}
              {/* Indicador de ocupación solo si no es pasado y no está lleno */}
              {!isDisabled && activeBookingsCount > 0 && (
                <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500"></div>
              )}
            </motion.button>
          );
        })}
      </div>
      
      <div className="flex flex-wrap items-center gap-4 mt-6 text-xs text-foreground/60">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-background border border-border-light"></div>
          <span>Disponible</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span>Parcialmente Ocupado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary shadow-sm shadow-primary/20"></div>
          <span className="text-primary font-medium">Seleccionado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-foreground/10 border border-transparent"></div>
          <span>Lleno ({maxCapacity} pax)</span>
        </div>
      </div>
    </div>
  );
}

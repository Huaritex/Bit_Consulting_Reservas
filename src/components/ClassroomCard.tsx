"use client";

import { motion } from "framer-motion";
import { Classroom } from "@/lib/data";
import { Users, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const statusConfig = {
  "Disponible": { color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  "Ocupada": { color: "bg-amber-500/10 text-amber-500 border-amber-500/20", icon: Clock },
  "Mantenimiento": { color: "bg-red-500/10 text-red-500 border-red-500/20", icon: AlertCircle },
};

export default function ClassroomCard({ classroom, index }: { classroom: Classroom; index: number }) {
  const StatusIcon = statusConfig[classroom.status].icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="glass-panel glass-panel-hover rounded-2xl overflow-hidden group flex flex-col max-w-sm"
    >
      <div className="relative h-48 overflow-hidden">
        <Image 
          src={classroom.imageUrl} 
          alt={classroom.name} 
          fill 
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <h3 className="text-xl font-bold text-white leading-tight">{classroom.name}</h3>
          <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border backdrop-blur-md", statusConfig[classroom.status].color)}>
            <StatusIcon size={12} />
            {classroom.status}
          </div>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-foreground/70 mb-6 text-sm font-medium">
          <Users size={16} className="text-primary" />
          <span>Capacidad: máximo {classroom.capacity} personas</span>
        </div>
        
        <Link 
          href={`/aulas/${classroom.id}`}
          className="w-full mt-auto inline-flex items-center justify-center py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-white font-semibold rounded-xl transition-colors"
        >
          Ver Detalles y Reservar
        </Link>
      </div>
    </motion.div>
  );
}

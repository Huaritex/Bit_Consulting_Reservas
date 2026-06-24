"use client";

import ClassroomCard from "./ClassroomCard";
import { Classroom } from "@/lib/data";
import { motion, AnimatePresence } from "framer-motion";

export default function BentoGrid({ classrooms }: { classrooms: Classroom[] }) {
  return (
    <div className="space-y-8">
      {/* Grid */}
      <AnimatePresence mode="popLayout">
        {classrooms.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {classrooms.map((classroom, index) => (
              <ClassroomCard key={classroom.id} classroom={classroom} index={index} />
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-20 text-center text-foreground/50"
          >
            No se encontraron aulas.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

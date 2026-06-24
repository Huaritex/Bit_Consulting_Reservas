"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, setDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import BentoGrid from "@/components/BentoGrid";
import { Classroom, INITIAL_CLASSROOMS } from "@/lib/data";

export default function DashboardPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "aulas"));
        if (querySnapshot.empty) {
          // Si no hay datos, inicializamos con los datos semilla
          const seededClassrooms: Classroom[] = [];
          for (let i = 0; i < INITIAL_CLASSROOMS.length; i++) {
            const id = `aula-${i + 1}`;
            const classroomData = { ...INITIAL_CLASSROOMS[i], id };
            await setDoc(doc(db, "aulas", id), classroomData);
            seededClassrooms.push(classroomData);
          }
          setClassrooms(seededClassrooms);
        } else {
          const fetchedData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Classroom[];
          setClassrooms(fetchedData);
        }
      } catch (error) {
        console.error("Error al cargar aulas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClassrooms();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard de Aulas</h1>
        <p className="text-foreground/70 mt-2">Explora y reserva nuestros espacios profesionales premium.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <BentoGrid classrooms={classrooms} />
      )}
    </div>
  );
}

export interface Classroom {
  id: string;
  name: string;
  capacity: number;
  imageUrl: string;
  status: "Disponible" | "Ocupada" | "Mantenimiento";
}

export const INITIAL_CLASSROOMS: Omit<Classroom, "id">[] = [
  {
    name: "Aula-1",
    capacity: 3,
    imageUrl: "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80",
    status: "Disponible"
  }
];

"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, doc, deleteDoc, addDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Loader2, Plus, Edit2, Trash2, X, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Classroom {
  id: string;
  name: string;
  capacity: number;
  imageUrl: string;
}

export default function AdminAulasPage() {
  const [aulas, setAulas] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", capacity: 1, imageUrl: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAulas = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "aulas"));
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Classroom));
      setAulas(data);
    } catch (err) {
      console.error("Error fetching aulas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAulas();
  }, []);

  const handleOpenModal = (aula?: Classroom) => {
    if (aula) {
      setEditingId(aula.id);
      setFormData({ name: aula.name, capacity: aula.capacity, imageUrl: aula.imageUrl || "" });
    } else {
      setEditingId(null);
      setFormData({ name: "", capacity: 1, imageUrl: "" });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "aulas", editingId), formData);
      } else {
        await addDoc(collection(db, "aulas"), formData);
      }
      await fetchAulas();
      handleCloseModal();
    } catch (err) {
      console.error("Error saving aula:", err);
      alert("Hubo un error al guardar el aula.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta aula? Esta acción no se puede deshacer.")) return;
    try {
      await deleteDoc(doc(db, "aulas", id));
      await fetchAulas();
    } catch (err) {
      console.error("Error deleting aula:", err);
      alert("Hubo un error al eliminar el aula.");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Gestión de Aulas</h1>
          <p className="text-foreground/70">Crea, edita o elimina las aulas disponibles para reservas.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-secondary transition-colors shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Nueva Aula
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {aulas.map((aula) => (
            <div key={aula.id} className="glass-panel p-6 rounded-2xl flex flex-col">
              {aula.imageUrl && (
                <div className="h-40 rounded-xl mb-4 bg-foreground/5 bg-cover bg-center" style={{ backgroundImage: `url(${aula.imageUrl})` }}></div>
              )}
              <h3 className="text-xl font-bold mb-1">{aula.name}</h3>
              <p className="text-foreground/70 text-sm mb-4">Capacidad máxima: {aula.capacity} personas</p>
              
              <div className="mt-auto flex gap-2 pt-4 border-t border-border-light">
                <button
                  onClick={() => handleOpenModal(aula)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-foreground/5 hover:bg-primary/10 hover:text-primary transition-colors text-sm font-medium"
                >
                  <Edit2 size={16} /> Editar
                </button>
                <button
                  onClick={() => handleDelete(aula.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-foreground/5 hover:bg-red-500/10 hover:text-red-500 transition-colors text-sm font-medium"
                >
                  <Trash2 size={16} /> Eliminar
                </button>
              </div>
            </div>
          ))}
          {aulas.length === 0 && (
            <div className="col-span-full py-12 text-center text-foreground/50 glass-panel rounded-2xl">
              No hay aulas creadas. Haz clic en "Nueva Aula" para comenzar.
            </div>
          )}
        </div>
      )}

      {/* Modal CRUD */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-background border border-border-light rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingId ? "Editar Aula" : "Nueva Aula"}</h3>
                <button onClick={handleCloseModal} className="p-2 rounded-full hover:bg-foreground/5">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre del Aula</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border-light focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="Ej. Aula-1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Capacidad Máxima (personas)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border-light focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">URL de la Imagen (Opcional)</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border-light focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="https://..."
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-4 py-3 rounded-xl font-medium text-foreground bg-foreground/5 hover:bg-foreground/10 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-primary text-white px-4 py-3 rounded-xl font-semibold hover:bg-secondary transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    {editingId ? "Actualizar" : "Crear Aula"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

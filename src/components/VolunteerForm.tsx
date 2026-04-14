import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Briefcase, Clock, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface VolunteerFormProps {
  isOpen: boolean;
  onClose: () => void;
  refugioId: string;
  refugioName: string;
}

export default function VolunteerForm({ isOpen, onClose, refugioId, refugioName }: VolunteerFormProps) {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    habilidades: '',
    disponibilidad: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Debes iniciar sesión para postularte");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'voluntariado'), {
        refugio_id: refugioId,
        usuario_id: user.uid,
        nombre: formData.nombre,
        habilidades: formData.habilidades,
        disponibilidad: formData.disponibilidad,
        fecha: serverTimestamp()
      });
      toast.success("¡Postulación enviada! Gracias por querer ayudar.");
      onClose();
    } catch (error) {
      toast.error("Error al enviar la postulación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-gray-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 md:p-10">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-2xl">
                    <Users className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight dark:text-white">Ser Voluntario en {refugioName}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Tu tiempo puede salvar vidas</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                  <X size={24} className="dark:text-white" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                    placeholder="Tu nombre"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Briefcase size={16} className="text-blue-500" />
                    Habilidades / ¿Cómo puedes ayudar?
                  </label>
                  <textarea
                    required
                    value={formData.habilidades}
                    onChange={(e) => setFormData({...formData, habilidades: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 dark:text-white resize-none"
                    rows={3}
                    placeholder="Ej. Pasear perros, limpieza, redes sociales, transporte..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Clock size={16} className="text-blue-500" />
                    Disponibilidad
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.disponibilidad}
                    onChange={(e) => setFormData({...formData, disponibilidad: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                    placeholder="Ej. Fines de semana, tardes de lunes a viernes..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                  Enviar Postulación
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

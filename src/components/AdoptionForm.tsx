import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Phone, User, MessageSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AdoptionFormProps {
  isOpen: boolean;
  onClose: () => void;
  petId: string;
  petName: string;
}

export default function AdoptionForm({ isOpen, onClose, petId, petName }: AdoptionFormProps) {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    mensaje: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Debes iniciar sesión para enviar una solicitud");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'solicitudes_adopcion'), {
        adopcion_id: petId,
        usuario_id: user.uid,
        nombre_interesado: formData.nombre,
        telefono: formData.telefono,
        mensaje: formData.mensaje,
        estatus: 'Pendiente',
        fecha: serverTimestamp()
      });
      toast.success("¡Solicitud enviada! El refugio se pondrá en contacto contigo pronto.");
      onClose();
    } catch (error) {
      toast.error("Error al enviar la solicitud");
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
                  <div className="bg-red-50 dark:bg-red-900/30 p-3 rounded-2xl">
                    <Heart className="text-red-600" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight dark:text-white">Adoptar a {petName}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Inicia tu proceso de adopción responsable</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                  <X size={24} className="dark:text-white" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <User size={16} className="text-red-500" />
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                    placeholder="Tu nombre"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Phone size={16} className="text-red-500" />
                    Teléfono de Contacto
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.telefono}
                    onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                    placeholder="867-XXX-XXXX"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <MessageSquare size={16} className="text-red-500" />
                    ¿Por qué quieres adoptar?
                  </label>
                  <textarea
                    required
                    value={formData.mensaje}
                    onChange={(e) => setFormData({...formData, mensaje: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white resize-none"
                    rows={4}
                    placeholder="Cuéntanos un poco sobre tu hogar y experiencia con mascotas..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 text-white font-black py-4 rounded-2xl hover:bg-red-700 transition-all shadow-xl shadow-red-100 dark:shadow-none flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Heart size={20} />}
                  Enviar Solicitud de Adopción
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

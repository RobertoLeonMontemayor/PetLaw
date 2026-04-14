import React, { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { MapPin, Camera, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { toast } from 'sonner';

export default function ReportForm() {
  const [formData, setFormData] = useState({
    tipo_incidente: 'Maltrato',
    calle: '',
    colonia: '',
    estado_animal: '',
    latitud: null as number | null,
    longitud: null as number | null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    obtenerUbicacion();
  }, []);

  const obtenerUbicacion = () => {
    if (navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData(prev => ({
            ...prev,
            latitud: pos.coords.latitude,
            longitud: pos.coords.longitude
          }));
          setIsLocating(false);
          toast.success("Ubicación capturada automáticamente");
        },
        (err) => {
          console.error("Error geolocalización:", err);
          setIsLocating(false);
          toast.error("No se pudo obtener la ubicación exacta. Por favor ingresa la dirección manualmente.");
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'reportes'), {
        ...formData,
        latitud: formData.latitud || 27.476295,
        longitud: formData.longitud || -99.513218,
        usuario_id: auth.currentUser?.uid || 'anonimo',
        estatus: 'Pendiente',
        fecha_reporte: serverTimestamp(),
      });

      toast.success("Reporte enviado con éxito. ¡Gracias por ayudar!");
      setFormData({
        tipo_incidente: 'Maltrato',
        calle: '',
        colonia: '',
        estado_animal: '',
        latitud: formData.latitud,
        longitud: formData.longitud,
      });
    } catch (error) {
      console.error("Error al guardar reporte:", error);
      toast.error("Hubo un error al enviar el reporte. Intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
    >
      <div className="bg-red-600 p-8 text-white">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <AlertCircle size={32} />
          Realizar Reporte Ciudadano
        </h2>
        <p className="opacity-90">Tu reporte ayuda a salvar vidas. Proporciona la mayor información posible.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Tipo de Incidente</label>
            <select
              value={formData.tipo_incidente}
              onChange={(e) => setFormData({ ...formData, tipo_incidente: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all"
              required
            >
              <option value="Maltrato">Maltrato Físico</option>
              <option value="Herido/Muerto">Animal Herido o Fallecido</option>
              <option value="Perdido/Abandonado">Abandono en Vía Pública</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Ubicación GPS</label>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <MapPin size={18} className={cn(isLocating ? "text-red-500 animate-pulse" : "text-gray-400")} />
              <span className="text-sm text-gray-600 truncate">
                {formData.latitud ? `${formData.latitud.toFixed(4)}, ${formData.longitud?.toFixed(4)}` : "Obteniendo ubicación..."}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Calle y Número</label>
          <input
            type="text"
            value={formData.calle}
            onChange={(e) => setFormData({ ...formData, calle: e.target.value })}
            placeholder="Ej. Av. Reforma 123"
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Colonia</label>
          <input
            type="text"
            value={formData.colonia}
            onChange={(e) => setFormData({ ...formData, colonia: e.target.value })}
            placeholder="Ej. Col. Centro"
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Descripción del Estado del Animal</label>
          <textarea
            value={formData.estado_animal}
            onChange={(e) => setFormData({ ...formData, estado_animal: e.target.value })}
            placeholder="Describe lo que observas (raza, color, heridas, comportamiento...)"
            rows={4}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all resize-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200 disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Enviando...
            </span>
          ) : (
            <>
              <Send size={20} />
              Enviar Reporte a PetLaw
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}

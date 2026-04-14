import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Calendar, Plus, X, Camera, Search, PawPrint, Edit2, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/src/lib/utils';

interface MascotaPerdida {
  id: string;
  tipo: 'Perdido' | 'Encontrado';
  nombre?: string;
  especie: 'Perro' | 'Gato' | 'Otro';
  descripcion: string;
  ubicacion: string;
  contacto: string;
  foto: string;
  fecha: any;
  usuario_id: string;
}

export default function Perdidos() {
  const [user] = useAuthState(auth);
  const [items, setItems] = useState<MascotaPerdida[]>([]);
  const [comentarios, setComentarios] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'Todos' | 'Perdido' | 'Encontrado'>('Todos');
  
  const [formData, setFormData] = useState({
    tipo: 'Perdido' as 'Perdido' | 'Encontrado',
    nombre: '',
    especie: 'Perro' as 'Perro' | 'Gato' | 'Otro',
    descripcion: '',
    ubicacion: '',
    contacto: '',
    foto: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'perdidos'), orderBy('fecha', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MascotaPerdida)));
    });

    const qComentarios = query(collection(db, 'comentarios'), orderBy('fecha', 'asc'));
    const unsubComentarios = onSnapshot(qComentarios, (snap) => {
      setComentarios(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsub();
      unsubComentarios();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Debes iniciar sesión para publicar");
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'perdidos', editingId), {
          ...formData,
          fecha_edicion: serverTimestamp()
        });
        toast.success("Publicación actualizada");
      } else {
        await addDoc(collection(db, 'perdidos'), {
          ...formData,
          latitud: 27.476295 + (Math.random() - 0.5) * 0.02,
          longitud: -99.513218 + (Math.random() - 0.5) * 0.02,
          usuario_id: user.uid,
          fecha: serverTimestamp()
        });
        toast.success("Publicación creada correctamente");
      }
      
      closeForm();
    } catch (error) {
      toast.error("Error al procesar la solicitud");
    }
  };

  const handleEdit = (item: MascotaPerdida) => {
    setEditingId(item.id);
    setFormData({
      tipo: item.tipo,
      nombre: item.nombre || '',
      especie: item.especie,
      descripcion: item.descripcion,
      ubicacion: item.ubicacion,
      contacto: item.contacto,
      foto: item.foto
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      tipo: 'Perdido',
      nombre: '',
      especie: 'Perro',
      descripcion: '',
      ubicacion: '',
      contacto: '',
      foto: ''
    });
  };

  const filteredItems = items.filter(item => filter === 'Todos' || item.tipo === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex gap-2 bg-white dark:bg-gray-900 p-1 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          {['Todos', 'Perdido', 'Encontrado'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                filter === f ? "bg-red-600 text-white shadow-lg shadow-red-100 dark:shadow-none" : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="bg-gray-900 dark:bg-red-600 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-xl"
        >
          <Plus size={20} />
          Publicar SOS
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode='popLayout'>
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800 group relative"
            >
              {user && user.uid === item.usuario_id && (
                <button 
                  onClick={() => handleEdit(item)}
                  className="absolute top-4 right-4 z-10 p-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-full text-gray-600 dark:text-gray-300 hover:text-red-600 transition-colors shadow-lg"
                >
                  <Edit2 size={18} />
                </button>
              )}

              <div className="relative h-64">
                <img 
                  src={item.foto || 'https://picsum.photos/seed/lostpet/400/400'} 
                  alt="Mascota"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className={cn(
                  "absolute top-4 left-4 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-lg",
                  item.tipo === 'Perdido' ? "bg-red-600 text-white" : "bg-green-600 text-white"
                )}>
                  {item.tipo}
                </div>
              </div>

              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                    {item.nombre || (item.tipo === 'Perdido' ? 'Se busca' : 'Encontrado')} - {item.ubicacion}
                  </h3>
                  <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-xl">
                    <PawPrint size={18} className="text-red-600" />
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 text-sm">
                    <MapPin size={16} className="text-red-500" />
                    {item.ubicacion}
                  </div>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 text-sm">
                    <Calendar size={16} className="text-red-500" />
                    {item.fecha?.toDate().toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-3 text-gray-900 dark:text-white font-bold text-sm">
                    <Phone size={16} className="text-red-500" />
                    {item.contacto}
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 italic">
                  "{item.descripcion}"
                </p>

                {/* Comments Section */}
                {comentarios.filter(c => c.reporte_id === item.id).length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <MessageSquare size={12} />
                      Actualizaciones Oficiales
                    </h4>
                    <div className="space-y-3">
                      {comentarios.filter(c => c.reporte_id === item.id).map(comentario => (
                        <div key={comentario.id} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black text-red-600 uppercase">{comentario.nombre_admin}</span>
                            <span className="text-[8px] text-gray-400 font-bold">
                              {comentario.fecha?.toDate().toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                            {comentario.texto}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal Form */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeForm}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="p-8 md:p-12">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-black tracking-tight dark:text-white">
                    {editingId ? 'Editar Reporte SOS' : 'Publicar Reporte SOS'}
                  </h2>
                  <button onClick={closeForm} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                    <X size={24} className="dark:text-white" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Tipo de Reporte</label>
                      <select
                        value={formData.tipo}
                        onChange={(e) => setFormData({...formData, tipo: e.target.value as any})}
                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      >
                        <option value="Perdido">Perdido</option>
                        <option value="Encontrado">Encontrado</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Especie</label>
                      <select
                        value={formData.especie}
                        onChange={(e) => setFormData({...formData, especie: e.target.value as any})}
                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      >
                        <option value="Perro">Perro</option>
                        <option value="Gato">Gato</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Nombre (si lo tiene)</label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="Ej. Firulais"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Ubicación (Colonia/Calle)</label>
                    <input
                      type="text"
                      value={formData.ubicacion}
                      onChange={(e) => setFormData({...formData, ubicacion: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="Ej. Col. Viveros, Calle 20 de Noviembre"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Contacto (Teléfono/WhatsApp)</label>
                    <input
                      type="text"
                      value={formData.contacto}
                      onChange={(e) => setFormData({...formData, contacto: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="867-XXX-XXXX"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">URL de la Foto</label>
                    <input
                      type="url"
                      value={formData.foto}
                      onChange={(e) => setFormData({...formData, foto: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Descripción / Señas Particulares</label>
                    <textarea
                      value={formData.descripcion}
                      onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white resize-none"
                      rows={3}
                      placeholder="Ej. Trae collar rojo, es muy miedoso..."
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-red-600 text-white font-black py-4 rounded-2xl hover:bg-red-700 transition-all shadow-xl shadow-red-100 dark:shadow-none"
                  >
                    {editingId ? 'Actualizar Reporte' : 'Publicar Reporte'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

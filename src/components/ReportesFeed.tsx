import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Clock, Edit2, Trash2, AlertCircle, CheckCircle2, Filter, MessageSquare } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { toast } from 'sonner';

interface Reporte {
  id: string;
  tipo_incidente: string;
  calle: string;
  colonia: string;
  estado_animal: string;
  estatus: 'Pendiente' | 'En Revisión' | 'Atendido';
  fecha_reporte: any;
  usuario_id: string;
}

interface Comentario {
  id: string;
  reporte_id: string;
  nombre_admin: string;
  texto: string;
  fecha: any;
}

export default function ReportesFeed() {
  const [user] = useAuthState(auth);
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [filter, setFilter] = useState<'Todos' | 'Mis Reportes'>('Todos');
  const [editingReport, setEditingReport] = useState<Reporte | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'reportes'), orderBy('fecha_reporte', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setReportes(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reporte)));
    });

    const qComentarios = query(collection(db, 'comentarios'), orderBy('fecha', 'asc'));
    const unsubComentarios = onSnapshot(qComentarios, (snap) => {
      setComentarios(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comentario)));
    });

    return () => {
      unsub();
      unsubComentarios();
    };
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;

    try {
      await updateDoc(doc(db, 'reportes', editingReport.id), {
        tipo_incidente: editingReport.tipo_incidente,
        calle: editingReport.calle,
        colonia: editingReport.colonia,
        estado_animal: editingReport.estado_animal,
        fecha_edicion: new Date()
      });
      toast.success("Reporte actualizado correctamente");
      setEditingReport(null);
    } catch (error) {
      toast.error("Error al actualizar el reporte");
    }
  };

  const filteredReportes = reportes.filter(r => {
    if (filter === 'Mis Reportes') return r.usuario_id === user?.uid;
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex gap-2 bg-white dark:bg-gray-900 p-1 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          {['Todos', 'Mis Reportes'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                filter === f ? "bg-red-600 text-white shadow-lg" : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6">
        <AnimatePresence mode='popLayout'>
          {filteredReportes.map((report) => (
            <motion.div
              key={report.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    report.estatus === 'Pendiente' ? "bg-yellow-100 text-yellow-700" :
                    report.estatus === 'En Revisión' ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                  )}>
                    {report.estatus}
                  </span>
                  <span className="text-xs text-gray-400 font-bold">
                    {report.fecha_reporte?.toDate().toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-xl text-gray-900 dark:text-white tracking-tight">
                    {report.tipo_incidente} - {report.colonia}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <MapPin size={14} className="text-red-500" />
                    {report.calle}, {report.colonia}
                  </p>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{report.estado_animal}"</p>
              </div>

              {user && user.uid === report.usuario_id && (
                <button
                  onClick={() => setEditingReport(report)}
                  className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-2xl transition-all"
                >
                  <Edit2 size={20} />
                </button>
              )}

              {/* Comments Section */}
              {comentarios.filter(c => c.reporte_id === report.id).length > 0 && (
                <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <MessageSquare size={14} />
                    Actualizaciones Oficiales
                  </h4>
                  <div className="space-y-3">
                    {comentarios.filter(c => c.reporte_id === report.id).map(comentario => (
                      <div key={comentario.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-black text-red-600 uppercase">{comentario.nombre_admin}</span>
                          <span className="text-[10px] text-gray-400 font-bold">
                            {comentario.fecha?.toDate().toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                          {comentario.texto}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingReport && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingReport(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white dark:bg-gray-900 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black tracking-tight dark:text-white">Editar Reporte</h2>
                <button onClick={() => setEditingReport(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                  <X size={24} className="dark:text-white" />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Tipo de Incidente</label>
                  <select
                    value={editingReport.tipo_incidente}
                    onChange={(e) => setEditingReport({...editingReport, tipo_incidente: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                  >
                    <option value="Maltrato">Maltrato Físico</option>
                    <option value="Herido/Muerto">Animal Herido o Fallecido</option>
                    <option value="Perdido/Abandonado">Abandono en Vía Pública</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Calle y Número</label>
                  <input
                    type="text"
                    value={editingReport.calle}
                    onChange={(e) => setEditingReport({...editingReport, calle: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Colonia</label>
                  <input
                    type="text"
                    value={editingReport.colonia}
                    onChange={(e) => setEditingReport({...editingReport, colonia: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Descripción del Estado</label>
                  <textarea
                    value={editingReport.estado_animal}
                    onChange={(e) => setEditingReport({...editingReport, estado_animal: e.target.value})}
                    rows={4}
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-red-600 text-white font-black py-4 rounded-2xl hover:bg-red-700 transition-all shadow-xl shadow-red-100 dark:shadow-none"
                >
                  Guardar Cambios
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function X({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

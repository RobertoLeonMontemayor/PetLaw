import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, updateDoc, doc, deleteDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, CheckCircle, Clock, Trash2, AlertCircle, ExternalLink, PawPrint, AlertTriangle, MessageSquare, Send } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { toast } from 'sonner';
import { addDoc, serverTimestamp } from 'firebase/firestore';

interface BaseReport {
  id: string;
  fecha: any;
  estatus?: string;
  tipo_reporte: 'Maltrato' | 'SOS';
}

interface ReporteMaltrato extends BaseReport {
  tipo_incidente: string;
  calle: string;
  colonia: string;
  estado_animal: string;
  estatus: 'Pendiente' | 'En Revisión' | 'Atendido';
}

interface ReporteSOS extends BaseReport {
  tipo: 'Perdido' | 'Encontrado';
  nombre?: string;
  especie: string;
  ubicacion: string;
  contacto: string;
}

interface Refugio {
  id: string;
  nombre: string;
  direccion: string;
  telefono?: string;
}

export default function AdminDashboard() {
  const [user] = useAuthState(auth);
  const [reports, setReports] = useState<(ReporteMaltrato | ReporteSOS)[]>([]);
  const [refugios, setRefugios] = useState<Refugio[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'Todos' | 'Maltrato' | 'SOS' | 'Refugios'>('Todos');
  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    const unsubMaltrato = onSnapshot(query(collection(db, 'reportes'), orderBy('fecha_reporte', 'desc')), (snap) => {
      const maltrato = snap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(), 
        tipo_reporte: 'Maltrato' as const,
        fecha: doc.data().fecha_reporte 
      } as ReporteMaltrato));
      
      setReports(prev => {
        const others = prev.filter(r => r.tipo_reporte !== 'Maltrato');
        return [...others, ...maltrato].sort((a, b) => (b.fecha?.seconds || 0) - (a.fecha?.seconds || 0));
      });
      setLoading(false);
    });

    const unsubSOS = onSnapshot(query(collection(db, 'perdidos'), orderBy('fecha', 'desc')), (snap) => {
      const sos = snap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(), 
        tipo_reporte: 'SOS' as const,
        fecha: doc.data().fecha 
      } as ReporteSOS));

      setReports(prev => {
        const others = prev.filter(r => r.tipo_reporte !== 'SOS');
        return [...others, ...sos].sort((a, b) => (b.fecha?.seconds || 0) - (a.fecha?.seconds || 0));
      });
    });

    const unsubRefugios = onSnapshot(collection(db, 'refugios'), (snap) => {
      setRefugios(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Refugio)));
    });

    return () => {
      unsubMaltrato();
      unsubSOS();
      unsubRefugios();
    };
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'reportes', id), { estatus: newStatus });
      toast.success("Estatus actualizado");
    } catch (error) {
      toast.error("Error al actualizar");
    }
  };

  const deleteDocument = async (id: string, collectionName: 'reportes' | 'perdidos' | 'refugios') => {
    try {
      await deleteDoc(doc(db, collectionName, id));
      toast.success(collectionName === 'refugios' ? "Refugio eliminado" : "Reporte eliminado");
    } catch (error) {
      toast.error("Error al eliminar");
    }
  };

  const addComment = async (reportId: string) => {
    if (!commentText.trim()) return;
    try {
      await addDoc(collection(db, 'comentarios'), {
        reporte_id: reportId,
        usuario_id: user?.uid,
        nombre_admin: user?.displayName || 'Administrador',
        texto: commentText,
        fecha: serverTimestamp()
      });
      toast.success("Comentario añadido");
      setCommentText('');
      setCommentingId(null);
    } catch (error) {
      toast.error("Error al añadir comentario");
    }
  };

  const filteredReports = reports.filter(r => filter === 'Todos' || r.tipo_reporte === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <h2 className="text-4xl font-black tracking-tight flex items-center gap-3 dark:text-white">
          <Shield className="text-red-600" size={32} />
          Panel de Control
        </h2>
        
        <div className="flex gap-2 bg-white dark:bg-gray-900 p-1 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-x-auto">
          {['Todos', 'Maltrato', 'SOS', 'Refugios'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap",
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
          {filter === 'Refugios' ? (
            refugios.map((refugio) => (
              <motion.div
                key={refugio.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group"
              >
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-100 text-blue-700">
                      Refugio
                    </span>
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-gray-900 dark:text-white tracking-tight">
                      {refugio.nombre}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {refugio.direccion}
                    </p>
                    {refugio.telefono && (
                      <p className="text-xs font-bold text-gray-400 mt-1">
                        Tel: {refugio.telefono}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteDocument(refugio.id, 'refugios')}
                  className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-2xl transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </motion.div>
            ))
          ) : (
            filteredReports.map((report) => (
            <motion.div
              key={report.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group"
            >
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    report.tipo_reporte === 'Maltrato' ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                  )}>
                    {report.tipo_reporte}
                  </span>
                  {report.tipo_reporte === 'Maltrato' && (
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      (report as ReporteMaltrato).estatus === 'Pendiente' ? "bg-yellow-100 text-yellow-700" :
                      (report as ReporteMaltrato).estatus === 'En Revisión' ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                    )}>
                      {(report as ReporteMaltrato).estatus}
                    </span>
                  )}
                  <span className="text-xs text-gray-400 font-bold">
                    {report.fecha?.toDate().toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-xl text-gray-900 dark:text-white tracking-tight">
                    {report.tipo_reporte === 'Maltrato' 
                      ? `${(report as ReporteMaltrato).tipo_incidente} - ${(report as ReporteMaltrato).colonia}`
                      : `${(report as ReporteSOS).tipo}: ${(report as ReporteSOS).nombre || 'Sin nombre'} (${(report as ReporteSOS).ubicacion})`}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {report.tipo_reporte === 'Maltrato' 
                      ? `${(report as ReporteMaltrato).calle}, ${(report as ReporteMaltrato).colonia}` 
                      : (report as ReporteSOS).ubicacion}
                  </p>
                </div>

                {report.tipo_reporte === 'Maltrato' ? (
                  <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{(report as ReporteMaltrato).estado_animal}"</p>
                ) : (
                  <p className="text-sm font-bold text-red-600">Contacto: {(report as ReporteSOS).contacto}</p>
                )}
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                {report.tipo_reporte === 'Maltrato' && (
                  <select
                    value={(report as ReporteMaltrato).estatus}
                    onChange={(e) => updateStatus(report.id, e.target.value)}
                    className="flex-1 md:flex-none bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En Revisión">En Revisión</option>
                    <option value="Atendido">Atendido</option>
                  </select>
                )}
                
                <button
                  onClick={() => setCommentingId(commentingId === report.id ? null : report.id)}
                  className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-2xl transition-all"
                >
                  <MessageSquare size={20} />
                </button>
                
                <button
                  onClick={() => deleteDocument(report.id, report.tipo_reporte === 'Maltrato' ? 'reportes' : 'perdidos')}
                  className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-2xl transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              {commentingId === report.id && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="w-full mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2"
                >
                  <input 
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Escribe una actualización oficial..."
                    className="flex-1 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                    onKeyPress={(e) => e.key === 'Enter' && addComment(report.id)}
                  />
                  <button 
                    onClick={() => addComment(report.id)}
                    className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )))}
        </AnimatePresence>
      </div>
    </div>
  );
}

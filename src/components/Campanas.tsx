import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Building, Tag, Info, Clock } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface Campana {
  id: string;
  titulo: string;
  tipo: 'Vacunación' | 'Esterilización' | 'Adopción' | 'Otro';
  descripcion: string;
  fecha: any;
  ubicacion: string;
  organizador: string;
  costo: string;
}

export default function Campanas() {
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [filter, setFilter] = useState<'Todas' | 'Vacunación' | 'Esterilización' | 'Adopción'>('Todas');

  useEffect(() => {
    const q = query(collection(db, 'campanas'), orderBy('fecha', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setCampanas(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Campana)));
    });
    return unsub;
  }, []);

  const filtered = campanas.filter(c => filter === 'Todas' || c.tipo === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 justify-center">
        {['Todas', 'Vacunación', 'Esterilización', 'Adopción'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all",
              filter === f ? "bg-red-600 text-white shadow-lg" : "bg-white dark:bg-gray-900 text-gray-500 border border-gray-100 dark:border-gray-800"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <AnimatePresence mode='popLayout'>
          {filtered.map((c) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 shadow-xl border border-gray-100 dark:border-gray-800 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 dark:bg-red-900/10 rounded-bl-[5rem] -mr-8 -mt-8 transition-transform group-hover:scale-110" />
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className={cn(
                    "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    c.tipo === 'Vacunación' ? "bg-blue-100 text-blue-700" :
                    c.tipo === 'Esterilización' ? "bg-purple-100 text-purple-700" :
                    "bg-green-100 text-green-700"
                  )}>
                    {c.tipo}
                  </div>
                  <div className="text-red-600 font-black text-lg">
                    {c.costo}
                  </div>
                </div>

                <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 tracking-tight leading-tight">
                  {c.titulo}
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 text-sm">
                    <Calendar size={18} className="text-red-500" />
                    <span className="font-bold">{c.fecha?.toDate().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 text-sm">
                    <MapPin size={18} className="text-red-500" />
                    {c.ubicacion}
                  </div>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 text-sm">
                    <Building size={18} className="text-red-500" />
                    {c.organizador}
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {c.descripcion}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/50 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-gray-800">
          <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-bold">No hay campañas programadas en este momento.</p>
        </div>
      )}
    </div>
  );
}

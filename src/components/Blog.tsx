import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Tag, User, Calendar, ChevronRight, ArrowLeft } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface Articulo {
  id: string;
  titulo: string;
  categoria: 'Cuidado' | 'Legal' | 'Salud' | 'Rescate';
  contenido: string;
  imagen: string;
  autor: string;
  fecha: any;
}

export default function Blog() {
  const [articulos, setArticulos] = useState<Articulo[]>([]);
  const [selectedArticulo, setSelectedArticulo] = useState<Articulo | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'articulos'), orderBy('fecha', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setArticulos(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Articulo)));
    });
    return unsub;
  }, []);

  if (selectedArticulo) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="max-w-4xl mx-auto space-y-8"
      >
        <button 
          onClick={() => setSelectedArticulo(null)}
          className="flex items-center gap-2 text-red-600 font-bold hover:gap-3 transition-all"
        >
          <ArrowLeft size={20} />
          Volver al blog
        </button>

        <img 
          src={selectedArticulo.imagen} 
          alt={selectedArticulo.titulo}
          className="w-full h-[400px] object-cover rounded-[3rem] shadow-2xl"
          referrerPolicy="no-referrer"
        />

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="px-4 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full text-xs font-black uppercase tracking-widest">
              {selectedArticulo.categoria}
            </span>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Calendar size={16} />
              {selectedArticulo.fecha?.toDate().toLocaleDateString()}
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter leading-tight">
            {selectedArticulo.titulo}
          </h1>

          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl w-fit">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
              {selectedArticulo.autor[0]}
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Autor</p>
              <p className="font-bold text-gray-900 dark:text-white">{selectedArticulo.autor}</p>
            </div>
          </div>

          <div className="prose prose-red dark:prose-invert max-w-none">
            {selectedArticulo.contenido.split('\n').map((para, i) => (
              <p key={i} className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed mb-4">
                {para}
              </p>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {articulos.map((art) => (
        <motion.div
          key={art.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-gray-900 rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800 group cursor-pointer"
          onClick={() => setSelectedArticulo(art)}
        >
          <div className="relative h-64 overflow-hidden">
            <img 
              src={art.imagen} 
              alt={art.titulo}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-6 left-6 px-4 py-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-red-600">
              {art.categoria}
            </div>
          </div>

          <div className="p-8">
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 tracking-tight leading-tight group-hover:text-red-600 transition-colors">
              {art.titulo}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-6 leading-relaxed">
              {art.contenido}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest">
                <User size={14} className="text-red-500" />
                {art.autor}
              </div>
              <div className="text-red-600 font-bold flex items-center gap-1 text-sm">
                Leer más <ChevronRight size={16} />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

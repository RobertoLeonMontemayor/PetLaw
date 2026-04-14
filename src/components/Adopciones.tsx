import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Info, Filter, Search, PawPrint, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import AdoptionForm from './AdoptionForm';

interface Adopcion {
  id: string;
  nombre: string;
  especie: 'Perro' | 'Gato' | 'Otro';
  raza: string;
  edad: string;
  descripcion: string;
  foto: string;
  estatus: 'Disponible' | 'Adoptado';
}

export default function Adopciones() {
  const [pets, setPets] = useState<Adopcion[]>([]);
  const [filter, setFilter] = useState<'Todos' | 'Perro' | 'Gato'>('Todos');
  const [search, setSearch] = useState('');
  const [selectedPet, setSelectedPet] = useState<{id: string, nombre: string} | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'adopciones'), orderBy('fecha_publicacion', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setPets(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Adopcion)));
    });
    return unsub;
  }, []);

  const filteredPets = pets.filter(pet => {
    const matchesFilter = filter === 'Todos' || pet.especie === filter;
    const matchesSearch = pet.nombre.toLowerCase().includes(search.toLowerCase()) || 
                          pet.raza.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <AdoptionForm 
        isOpen={!!selectedPet} 
        onClose={() => setSelectedPet(null)} 
        petId={selectedPet?.id || ''} 
        petName={selectedPet?.nombre || ''} 
      />
      
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 px-4 py-2 rounded-2xl w-full md:w-auto">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Buscar por nombre o raza..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm w-full dark:text-white"
          />
        </div>
        
        <div className="flex gap-2">
          {['Todos', 'Perro', 'Gato'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                filter === f ? "bg-red-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode='popLayout'>
          {filteredPets.map((pet) => (
            <motion.div
              key={pet.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800 group"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={pet.foto || 'https://picsum.photos/seed/pet/400/400'} 
                  alt={pet.nombre}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className={cn(
                  "absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold shadow-sm",
                  pet.estatus === 'Disponible' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                )}>
                  {pet.estatus}
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{pet.nombre}</h3>
                  <div className="bg-red-50 dark:bg-red-900/30 p-2 rounded-lg">
                    <PawPrint size={16} className="text-red-600" />
                  </div>
                </div>
                
                <div className="flex gap-2 mb-4">
                  <span className="text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-md">{pet.raza}</span>
                  <span className="text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-md">{pet.edad}</span>
                </div>
                
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-6 italic">{pet.descripcion}</p>
                
                <button 
                  onClick={() => setSelectedPet({ id: pet.id, nombre: pet.nombre })}
                  disabled={pet.estatus === 'Adoptado'}
                  className="w-full bg-gray-900 dark:bg-red-600 text-white py-3 rounded-2xl font-bold hover:bg-red-600 dark:hover:bg-red-700 transition-all flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Heart size={18} />
                  {pet.estatus === 'Disponible' ? 'Me interesa adoptar' : 'Ya adoptado'}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredPets.length === 0 && (
        <div className="text-center py-20">
          <PawPrint size={48} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-400 font-medium">No se encontraron mascotas que coincidan con tu búsqueda.</p>
        </div>
      )}
    </div>
  );
}

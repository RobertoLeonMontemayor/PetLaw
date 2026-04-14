import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Heart, ExternalLink, Phone, MapPin, DollarSign, Users, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import VolunteerForm from './VolunteerForm';

interface Refugio {
  id: string;
  nombre: string;
  direccion: string;
  telefono: string;
  paypal_link?: string;
  acepta_voluntarios?: boolean;
  acepta_donaciones?: boolean;
}

interface RefugiosProps {
  isAdmin?: boolean;
}

export default function Refugios({ isAdmin }: RefugiosProps) {
  const [refugios, setRefugios] = useState<Refugio[]>([]);
  const [donationAmount, setDonationAmount] = useState<{ [key: string]: string }>({});
  const [selectedRefugio, setSelectedRefugio] = useState<{id: string, nombre: string} | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newShelter, setNewShelter] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    acepta_voluntarios: false,
    acepta_donaciones: false,
    paypal_link: ''
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'refugios'), (snap) => {
      setRefugios(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Refugio)));
    });
    return unsub;
  }, []);

  const handleAddShelter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newShelter.acepta_donaciones && !newShelter.paypal_link) {
      toast.error("El link de PayPal es obligatorio si se aceptan donaciones.");
      return;
    }

    try {
      await addDoc(collection(db, 'refugios'), {
        ...newShelter,
        created_at: serverTimestamp()
      });
      toast.success("Refugio añadido correctamente");
      setShowAddForm(false);
      setNewShelter({
        nombre: '',
        direccion: '',
        telefono: '',
        acepta_voluntarios: false,
        acepta_donaciones: false,
        paypal_link: ''
      });
    } catch (error) {
      toast.error("Error al añadir el refugio");
    }
  };

  const handleDonate = async (refugio: Refugio) => {
    const amount = donationAmount[refugio.id];
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Por favor ingresa un monto válido.");
      return;
    }

    if (!refugio.paypal_link) {
      toast.error("Este refugio no tiene configurado un link de PayPal.");
      return;
    }

    try {
      await addDoc(collection(db, 'donaciones'), {
        refugio_id: refugio.id,
        monto: parseFloat(amount),
        donante_nombre: auth.currentUser?.displayName || 'Anónimo',
        fecha: serverTimestamp(),
      });

      toast.success("¡Gracias por tu intención de donar! Te redirigimos a PayPal.");
      window.open(refugio.paypal_link, '_blank');
    } catch (error) {
      console.error("Error donación:", error);
      toast.error("Error al registrar la donación.");
    }
  };

  return (
    <div className="space-y-8">
      {isAdmin && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-2xl font-black hover:bg-red-700 transition-all shadow-xl shadow-red-100 dark:shadow-none"
          >
            <Plus size={20} />
            Añadir Refugio
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <VolunteerForm 
          isOpen={!!selectedRefugio} 
          onClose={() => setSelectedRefugio(null)} 
          refugioId={selectedRefugio?.id || ''} 
          refugioName={selectedRefugio?.nombre || ''} 
        />

        {refugios.map((ref, i) => (
          <motion.div
            key={ref.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800 flex flex-col"
          >
            <div className="h-40 bg-gradient-to-br from-red-500 to-red-700 p-6 flex items-end">
              <h3 className="text-2xl font-bold text-white leading-tight">{ref.nombre}</h3>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin size={18} className="text-red-500 shrink-0" />
                  <span>{ref.direccion}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <Phone size={18} className="text-red-500 shrink-0" />
                  <span>{ref.telefono}</span>
                </div>
              </div>

              {ref.acepta_voluntarios !== false && (
                <button
                  onClick={() => setSelectedRefugio({ id: ref.id, nombre: ref.nombre })}
                  className="w-full mb-6 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all text-sm shadow-lg shadow-blue-100 dark:shadow-none"
                >
                  <Users size={18} />
                  Ser Voluntario
                </button>
              )}

              {ref.acepta_donaciones !== false && (
                <div className="mt-auto pt-4 border-t border-gray-50 dark:border-gray-800">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Apoyar con Donación</p>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Monto"
                        value={donationAmount[ref.id] || ''}
                        onChange={(e) => setDonationAmount({ ...donationAmount, [ref.id]: e.target.value })}
                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl pl-8 pr-4 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                      />
                    </div>
                    <button
                      onClick={() => handleDonate(ref)}
                      className="bg-red-600 text-white p-2 rounded-xl hover:bg-red-700 transition-colors shadow-md shadow-red-100 dark:shadow-none"
                    >
                      <Heart size={20} fill="currentColor" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Shelter Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddForm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white dark:bg-gray-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black tracking-tight dark:text-white">Añadir Nuevo Refugio</h2>
                  <button onClick={() => setShowAddForm(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                    <X size={24} className="dark:text-white" />
                  </button>
                </div>

                <form onSubmit={handleAddShelter} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Nombre</label>
                    <input
                      type="text"
                      required
                      value={newShelter.nombre}
                      onChange={(e) => setNewShelter({...newShelter, nombre: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="Nombre del refugio"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Dirección</label>
                    <input
                      type="text"
                      required
                      value={newShelter.direccion}
                      onChange={(e) => setNewShelter({...newShelter, direccion: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="Calle, Número, Colonia"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Teléfono</label>
                    <input
                      type="text"
                      required
                      value={newShelter.telefono}
                      onChange={(e) => setNewShelter({...newShelter, telefono: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                      placeholder="867-XXX-XXXX"
                    />
                  </div>

                  <div className="flex flex-col gap-4 py-2">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div 
                        onClick={() => setNewShelter({...newShelter, acepta_voluntarios: !newShelter.acepta_voluntarios})}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          newShelter.acepta_voluntarios ? "bg-blue-600" : "bg-gray-300"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                          newShelter.acepta_voluntarios ? "left-7" : "left-1"
                        )} />
                      </div>
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">¿Acepta voluntarios?</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div 
                        onClick={() => setNewShelter({...newShelter, acepta_donaciones: !newShelter.acepta_donaciones})}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          newShelter.acepta_donaciones ? "bg-red-600" : "bg-gray-300"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                          newShelter.acepta_donaciones ? "left-7" : "left-1"
                        )} />
                      </div>
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">¿Acepta donaciones?</span>
                    </label>
                  </div>

                  {newShelter.acepta_donaciones && (
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Link de PayPal (Requerido)</label>
                      <input
                        type="url"
                        required
                        value={newShelter.paypal_link}
                        onChange={(e) => setNewShelter({...newShelter, paypal_link: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500 dark:text-white"
                        placeholder="https://paypal.me/..."
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-red-600 text-white font-black py-4 rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-100 dark:shadow-none mt-4"
                  >
                    Guardar Refugio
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

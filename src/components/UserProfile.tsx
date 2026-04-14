import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { User, Camera, Save, Loader2, Target } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function UserProfile() {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    nombre: '',
    foto_perfil: '',
    proposito: '',
    role: 'user'
  });

  useEffect(() => {
    async function fetchProfile() {
      if (user) {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            nombre: data.nombre || user.displayName || '',
            foto_perfil: data.foto_perfil || user.photoURL || '',
            proposito: data.proposito || '',
            role: data.role || 'user'
          });
        } else {
          // Create initial profile if doesn't exist
          const initialData = {
            nombre: user.displayName || '',
            email: user.email || '',
            foto_perfil: user.photoURL || '',
            role: 'user',
            proposito: '',
            created_at: serverTimestamp(),
          };
          await setDoc(docRef, initialData);
          setProfile({
            nombre: initialData.nombre,
            foto_perfil: initialData.foto_perfil,
            proposito: '',
            role: 'user'
          });
        }
        setLoading(false);
      }
    }
    fetchProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    
    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        nombre: profile.nombre,
        foto_perfil: profile.foto_perfil,
        proposito: profile.proposito,
      });
      toast.success("Perfil actualizado correctamente");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Error al actualizar el perfil");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-red-600" size={32} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
    >
      <div className="bg-gray-900 p-8 text-white flex items-center gap-4">
        <div className="bg-red-600 p-3 rounded-2xl">
          <User size={24} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">Mi Perfil</h2>
            {(profile as any).role === 'admin' && (
              <span className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-tighter">
                Administrador
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm">Personaliza tu presencia en PetLaw</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="p-8 space-y-6">
        <div className="flex flex-col items-center mb-6">
          <div className="relative group">
            <img
              src={profile.foto_perfil || 'https://via.placeholder.com/150'}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-red-50 shadow-lg"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="text-white" size={24} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2 italic">Sincronizado con tu cuenta de Google</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Nombre Completo</label>
            <input
              type="text"
              value={profile.nombre}
              onChange={(e) => setProfile({ ...profile, nombre: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">URL de Foto de Perfil</label>
            <input
              type="url"
              value={profile.foto_perfil}
              onChange={(e) => setProfile({ ...profile, foto_perfil: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all"
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Target size={16} className="text-red-500" />
              Mi Propósito en PetLaw
            </label>
            <textarea
              value={profile.proposito}
              onChange={(e) => setProfile({ ...profile, proposito: e.target.value })}
              placeholder="¿Por qué estás aquí? (ej. Ayudar a rescatar animales, ser voluntario...)"
              rows={4}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none transition-all resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200 disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          Guardar Cambios
        </button>

        {(profile as any).role === 'admin' && (
          <button
            type="button"
            onClick={async () => {
              if (!user) return;
              try {
                await updateDoc(doc(db, 'users', user.uid), { role: 'user' });
                setProfile({ ...profile, role: 'user' } as any);
                toast.success("Permisos de administrador revocados");
              } catch (error) {
                toast.error("Error al revocar permisos");
              }
            }}
            className="w-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold py-4 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 mt-4"
          >
            Revocar Rol de Administrador
          </button>
        )}
      </form>
    </motion.div>
  );
}
